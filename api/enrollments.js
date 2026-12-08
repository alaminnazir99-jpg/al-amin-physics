const { get, put } = require('@vercel/blob');

const DB_PATH = 'alamin-enrollments-db.json';
const DEFAULT_DIRECTOR_HASH = '322a67461709ddd475696cb2b6de240c886560709a2b1abdd908f4fade61822d';

function setCorsHeaders(res) {
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type, X-Director-Auth');
    res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate, proxy-revalidate');
    res.setHeader('Pragma', 'no-cache');
}

function emptyDb() {
    return {
        requests: [],
        enrolled: {
            ssc_mcq: [],
            c8_mcq: [],
            sim_lab: []
        },
        students: [],
        sessions: [],
        directorPassHash: null,
        updatedAt: new Date().toISOString()
    };
}

async function readDb() {
    try {
        const result = await get(DB_PATH, { access: 'private', useCache: false });
        if (!result || result.statusCode !== 200 || !result.stream) {
            return emptyDb();
        }
        const rawText = await new Response(result.stream).text();
        const parsed = JSON.parse(rawText);
        return {
            requests: Array.isArray(parsed.requests) ? parsed.requests : [],
            enrolled: {
                ssc_mcq: Array.isArray(parsed.enrolled?.ssc_mcq) ? parsed.enrolled.ssc_mcq : [],
                c8_mcq: Array.isArray(parsed.enrolled?.c8_mcq) ? parsed.enrolled.c8_mcq : [],
                sim_lab: Array.isArray(parsed.enrolled?.sim_lab) ? parsed.enrolled.sim_lab : []
            },
            students: Array.isArray(parsed.students) ? parsed.students : [],
            sessions: Array.isArray(parsed.sessions) ? parsed.sessions : [],
            directorPassHash: parsed.directorPassHash || null,
            updatedAt: parsed.updatedAt || new Date().toISOString()
        };
    } catch (err) {
        if (err && (err.name === 'BlobNotFoundError' || String(err.message || '').includes('not found'))) {
            return emptyDb();
        }
        console.error('readDb error:', err);
        return emptyDb();
    }
}

async function writeDb(db) {
    db.updatedAt = new Date().toISOString();
    await put(DB_PATH, JSON.stringify(db), {
        access: 'private',
        addRandomSuffix: false,
        allowOverwrite: true,
        contentType: 'application/json'
    });
}

function normalizePhone(p) {
    if (!p) return '';
    let clean = String(p).trim().replace(/[^0-9]/g, '');
    if (clean.startsWith('880')) clean = clean.substring(2);
    if (clean.length === 10 && clean.startsWith('1')) clean = '0' + clean;
    return clean;
}

function isAuthorizedDirector(req, db) {
    const token = String(req.headers['x-director-auth'] || '').trim().toLowerCase();
    if (!token) return false;
    if (token === DEFAULT_DIRECTOR_HASH) return true;
    if (db.directorPassHash && token === String(db.directorPassHash).trim().toLowerCase()) return true;
    return false;
}

function matchesStudent(entry, phone, studentId) {
    const cleanP = normalizePhone(phone);
    const cleanId = String(studentId || '').trim().toLowerCase();

    if (cleanP) {
        if (normalizePhone(entry.phone) === cleanP) return true;
        if (normalizePhone(entry.studentPhone) === cleanP) return true;
        if (normalizePhone(entry.senderPhone) === cleanP) return true;
    }
    if (cleanId) {
        if (String(entry.studentId || '').trim().toLowerCase() === cleanId) return true;
    }
    return false;
}

module.exports = async function handler(req, res) {
    setCorsHeaders(res);

    if (req.method === 'OPTIONS') {
        return res.status(200).end();
    }

    try {
        if (req.method === 'GET') {
            const mode = (req.query && req.query.mode) || 'student';
            const db = await readDb();

            if (mode === 'director') {
                if (!isAuthorizedDirector(req, db)) {
                    return res.status(401).json({ success: false, error: 'Unauthorized director session' });
                }
                return res.status(200).json({
                    success: true,
                    requests: db.requests,
                    enrolled: db.enrolled,
                    students: db.students || [],
                    sessions: db.sessions || [],
                    updatedAt: db.updatedAt
                });
            }

            // Student status lookup (privacy-safe: only returns matching student's status)
            const phone = (req.query && req.query.phone) || '';
            const studentId = (req.query && req.query.studentId) || '';
            if (!phone && !studentId) {
                return res.status(200).json({
                    success: true,
                    enrolled: { ssc_mcq: false, c8_mcq: false, sim_lab: false },
                    pendingRequests: []
                });
            }

            const sscEnrolled = db.enrolled.ssc_mcq.some(e => matchesStudent(e, phone, studentId));
            const c8Enrolled = db.enrolled.c8_mcq.some(e => matchesStudent(e, phone, studentId));
            const simEnrolled = sscEnrolled || c8Enrolled || db.enrolled.sim_lab.some(e => matchesStudent(e, phone, studentId));

            const studentRequests = db.requests
                .filter(r => matchesStudent(r, phone, studentId))
                .map(r => ({
                    id: r.id,
                    courseType: r.courseType,
                    courseTitle: r.courseTitle,
                    transactionId: r.transactionId,
                    status: r.status,
                    submittedAt: r.submittedAt
                }));

            return res.status(200).json({
                success: true,
                enrolled: {
                    ssc_mcq: sscEnrolled,
                    c8_mcq: c8Enrolled,
                    sim_lab: simEnrolled
                },
                requests: studentRequests
            });
        }

        if (req.method === 'POST') {
            let body = req.body;
            if (typeof body === 'string') {
                try { body = JSON.parse(body); } catch { body = {}; }
            }
            body = body || {};
            const action = body.action || 'submit';
            const db = await readDb();

            if (action === 'submit') {
                const senderPhone = normalizePhone(body.senderPhone || body.phone || '') || String(body.senderPhone || body.phone || '').trim();
                const transactionId = String(body.transactionId || body.trxId || '').trim().toUpperCase();
                const courseType = ['ssc_mcq', 'c8_mcq', 'sim_lab'].includes(body.courseType) ? body.courseType : 'ssc_mcq';

                if (!senderPhone || !transactionId) {
                    return res.status(400).json({
                        success: false,
                        message: 'অনুগ্রহ করে সেন্ডার নম্বর ও ট্রানজেকশন আইডি দিন।'
                    });
                }

                const duplicate = db.requests.find(
                    r => String(r.transactionId || '').toUpperCase() === transactionId && r.courseType === courseType
                );
                if (duplicate) {
                    return res.status(200).json({
                        success: false,
                        duplicate: true,
                        message: 'এই ট্রানজেকশন আইডিটি ইতিমধ্যে জমা দেওয়া হয়েছে।'
                    });
                }

                const courseTitles = {
                    ssc_mcq: 'SSC Physics MCQ Master Course',
                    c8_mcq: '৮ম শ্রেণি বিজ্ঞান MCQ Course',
                    sim_lab: 'ইন্টারেক্টিভ সিমুলেশন ল্যাব কোর্স'
                };

                const newReq = {
                    id: body.id || ('REQ_' + Date.now() + '_' + Math.floor(100 + Math.random() * 900)),
                    courseType,
                    courseTitle: body.courseTitle || courseTitles[courseType],
                    studentId: String(body.studentId || ('GUEST_' + Date.now())).slice(0, 60),
                    studentName: String(body.studentName || 'অপেক্ষমাণ শিক্ষার্থী').slice(0, 80),
                    studentPhone: normalizePhone(body.studentPhone || '') || senderPhone,
                    senderPhone,
                    transactionId,
                    amount: Number(body.amount) || 250,
                    submittedAt: body.submittedAt || new Date().toISOString(),
                    status: 'pending',
                    approvedBy: null,
                    approvedAt: null
                };

                db.requests.unshift(newReq);
                await writeDb(db);

                return res.status(200).json({
                    success: true,
                    request: newReq,
                    message: 'আপনার এনরোলমেন্ট তথ্য জমা হয়েছে। ডিরেক্টর যাচাইপূর্বক শীঘ্রই কোর্স সক্রিয় করবেন।'
                });
            }

            if (action === 'approve' || action === 'reject') {
                if (!isAuthorizedDirector(req, db)) {
                    return res.status(401).json({ success: false, message: 'শুধুমাত্র ডিরেক্টর অনুমোদন করতে পারবেন।' });
                }

                const requestId = String(body.requestId || '').trim();
                let targetReq = db.requests.find(r => r.id === requestId);

                // If the request only existed locally before cloud sync, upsert it when approving
                if (!targetReq && body.fallbackRequest) {
                    targetReq = {
                        ...body.fallbackRequest,
                        id: requestId
                    };
                    db.requests.unshift(targetReq);
                }

                if (!targetReq) {
                    return res.status(404).json({ success: false, message: 'রিকোয়েস্ট পাওয়া যায়নি।' });
                }

                if (action === 'approve') {
                    targetReq.status = 'approved';
                    targetReq.approvedBy = 'Director (আল আমিন স্যার)';
                    targetReq.approvedAt = new Date().toISOString();

                    const bucket = db.enrolled[targetReq.courseType] || db.enrolled.ssc_mcq;
                    const alreadyEnrolled = bucket.some(e => matchesStudent(e, targetReq.senderPhone, targetReq.studentId));
                    if (!alreadyEnrolled) {
                        bucket.unshift({
                            id: targetReq.id,
                            studentId: targetReq.studentId,
                            name: targetReq.studentName,
                            phone: targetReq.senderPhone,
                            studentPhone: targetReq.studentPhone,
                            senderPhone: targetReq.senderPhone,
                            courseId: targetReq.courseType,
                            transactionId: targetReq.transactionId,
                            amount: targetReq.amount,
                            approvedAt: targetReq.approvedAt
                        });
                    }

                    // Unlock Simulation Lab automatically when SSC or Class 8 course is approved
                    if (targetReq.courseType === 'ssc_mcq' || targetReq.courseType === 'c8_mcq') {
                        const simEnrolled = db.enrolled.sim_lab.some(e => matchesStudent(e, targetReq.senderPhone, targetReq.studentId));
                        if (!simEnrolled) {
                            db.enrolled.sim_lab.unshift({
                                id: targetReq.id + '_sim',
                                studentId: targetReq.studentId,
                                name: targetReq.studentName,
                                phone: targetReq.senderPhone,
                                studentPhone: targetReq.studentPhone,
                                senderPhone: targetReq.senderPhone,
                                courseId: 'sim_lab',
                                transactionId: targetReq.transactionId,
                                approvedAt: targetReq.approvedAt
                            });
                        }
                    }

                    await writeDb(db);
                    return res.status(200).json({
                        success: true,
                        request: targetReq,
                        message: `কোর্স সফলভাবে সক্রিয় করা হয়েছে (${targetReq.studentName || targetReq.senderPhone})`
                    });
                } else {
                    targetReq.status = 'rejected';
                    targetReq.rejectionReason = String(body.reason || 'তথ্য মেলেনি').slice(0, 200);
                    targetReq.rejectedAt = new Date().toISOString();
                    await writeDb(db);
                    return res.status(200).json({
                        success: true,
                        request: targetReq,
                        message: 'রিকোয়েস্ট বাতিল করা হয়েছে।'
                    });
                }
            }

            if (action === 'student_signup' || action === 'student_login' || action === 'session_heartbeat') {
                const nowIso = new Date().toISOString();
                const cleanPhone = normalizePhone(body.phone || '');
                const cleanId = String(body.studentId || body.id || '').trim().slice(0, 60);

                if (!cleanPhone && !cleanId) {
                    return res.status(400).json({ success: false, message: 'Student phone or ID required.' });
                }

                db.students = Array.isArray(db.students) ? db.students : [];
                db.sessions = Array.isArray(db.sessions) ? db.sessions : [];

                let student = db.students.find(s =>
                    (cleanPhone && normalizePhone(s.phone) === cleanPhone) ||
                    (cleanId && String(s.id || '').trim().toLowerCase() === cleanId.toLowerCase())
                );

                if (!student) {
                    student = {
                        id: cleanId || ('AP-' + (cleanPhone ? cleanPhone.slice(-4) : Date.now())),
                        name: String(body.name || 'শিক্ষার্থী').trim().slice(0, 80),
                        phone: cleanPhone || '',
                        classKey: String(body.classKey || '').trim().slice(0, 12),
                        institution: String(body.institution || '').trim().slice(0, 120),
                        createdAt: body.createdAt || nowIso,
                        lastLoginAt: nowIso,
                        lastSeenAt: nowIso,
                        totalDurationSec: 0,
                        loginCount: 0
                    };
                    db.students.unshift(student);
                } else {
                    if (cleanId && !student.id) student.id = cleanId;
                    if (body.name) student.name = String(body.name).trim().slice(0, 80);
                    if (cleanPhone && !student.phone) student.phone = cleanPhone;
                    if (body.classKey) student.classKey = String(body.classKey).trim().slice(0, 12);
                    if (body.institution) student.institution = String(body.institution).trim().slice(0, 120);
                }

                const sessionId = String(body.sessionId || '').trim().slice(0, 80);

                if (action === 'student_signup' || action === 'student_login') {
                    student.lastLoginAt = nowIso;
                    student.lastSeenAt = nowIso;
                    student.loginCount = (Number(student.loginCount) || 0) + 1;

                    if (sessionId) {
                        let existingSes = db.sessions.find(x => x.sessionId === sessionId);
                        if (!existingSes) {
                            db.sessions.unshift({
                                sessionId,
                                studentId: student.id,
                                name: student.name,
                                phone: student.phone,
                                classKey: student.classKey,
                                loginAt: nowIso,
                                lastSeenAt: nowIso,
                                durationSec: 0,
                                status: 'active'
                            });
                            if (db.sessions.length > 500) db.sessions = db.sessions.slice(0, 500);
                        } else {
                            existingSes.lastSeenAt = nowIso;
                            existingSes.status = 'active';
                        }
                    }
                } else if (action === 'session_heartbeat') {
                    student.lastSeenAt = nowIso;
                    if (!student.lastLoginAt) student.lastLoginAt = nowIso;
                    if (!student.loginCount) student.loginCount = 1;

                    const reportedSec = Math.max(0, Math.min(86400, Math.round(Number(body.elapsedSec) || 0)));
                    if (sessionId) {
                        let ses = db.sessions.find(x => x.sessionId === sessionId);
                        if (!ses) {
                            ses = {
                                sessionId,
                                studentId: student.id,
                                name: student.name,
                                phone: student.phone,
                                classKey: student.classKey,
                                loginAt: body.loginAt || nowIso,
                                lastSeenAt: nowIso,
                                durationSec: reportedSec,
                                status: body.ended ? 'ended' : 'active'
                            };
                            db.sessions.unshift(ses);
                            if (db.sessions.length > 500) db.sessions = db.sessions.slice(0, 500);
                            student.totalDurationSec = (Number(student.totalDurationSec) || 0) + reportedSec;
                        } else {
                            const prevSec = Number(ses.durationSec) || 0;
                            const nextSec = Math.max(prevSec, reportedSec);
                            const delta = Math.max(0, Math.min(600, nextSec - prevSec));
                            ses.durationSec = prevSec + delta;
                            ses.lastSeenAt = nowIso;
                            if (body.ended) ses.status = 'ended';
                            else ses.status = 'active';
                            student.totalDurationSec = (Number(student.totalDurationSec) || 0) + delta;
                        }
                    }
                }

                await writeDb(db);
                return res.status(200).json({ success: true });
            }

            if (action === 'update_director_hash') {
                if (!isAuthorizedDirector(req, db)) {
                    return res.status(401).json({ success: false, message: 'অননুমোদিত অ্যাক্সেস।' });
                }
                const newHash = String(body.newHash || '').trim().toLowerCase();
                if (!/^[a-f0-9]{64}$/.test(newHash)) {
                    return res.status(400).json({ success: false, message: 'অবৈধ হ্যাশ ফরম্যাট।' });
                }
                db.directorPassHash = newHash;
                await writeDb(db);
                return res.status(200).json({ success: true });
            }

            return res.status(400).json({ success: false, message: 'Unknown action' });
        }

        return res.status(405).json({ success: false, error: 'Method not allowed' });
    } catch (err) {
        console.error('Enrollments API Error:', err);
        return res.status(500).json({ success: false, error: 'Server error' });
    }
};
