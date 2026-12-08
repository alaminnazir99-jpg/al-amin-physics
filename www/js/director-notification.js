/**
 * Al-Amin Physics - Director Real-Time Notification & Cloud Enrollment Sync Engine
 * STRICT PRIVACY & ROLE PROTECTION:
 * - General students/visitors NEVER see Director notifications, alerts, or crown icons.
 * - Only the verified Director (Phone: 01796431795) receives push notifications and alerts.
 * - Cross-device sync via Vercel Serverless API (/api/enrollments) + Vercel Blob Storage.
 */

(function(window) {
    'use strict';

    const CHANNEL_NAME = 'alamin_director_channel';
    const STORAGE_KEY_ALERT = 'alamin_last_enrollment_alert';
    const SEEN_ALERT_IDS_KEY = 'alamin_seen_director_req_ids';
    const DIRECTOR_PHONE = '01796431795';
    const PROD_API_URL = 'https://al-amin-physics.vercel.app/api/enrollments';

    let broadcastChannel = null;
    try {
        if (typeof window.BroadcastChannel !== 'undefined') {
            broadcastChannel = new BroadcastChannel(CHANNEL_NAME);
        }
    } catch (e) {}

    function getEnrollApiUrl() {
        try {
            if (window.Capacitor || window.location.protocol === 'file:') {
                return PROD_API_URL;
            }
            return '/api/enrollments';
        } catch (e) {
            return PROD_API_URL;
        }
    }

    function getDirectorAuthToken() {
        return sessionStorage.getItem('alamin_director_auth_token') ||
               localStorage.getItem('alamin_director_auth_token') ||
               '';
    }

    /**
     * Strict check: Is the active user on THIS device the Director?
     */
    function isCurrentDeviceDirector() {
        const isLogged = localStorage.getItem('is_director_logged_in') === 'true' ||
                         sessionStorage.getItem('is_director_logged_in') === 'true';
        if (!isLogged) return false;

        if (window.location.pathname.endsWith('director.html')) {
            return true;
        }

        try {
            const sess = JSON.parse(localStorage.getItem('alamin_director_session') || '{}');
            return sess.phone === DIRECTOR_PHONE || sess.role === 'director';
        } catch (e) {
            return false;
        }
    }

    function safeTimestampMs(req) {
        if (!req) return 0;
        if (typeof req.timestamp === 'number' && !isNaN(req.timestamp)) return req.timestamp;
        const candidate = req.submittedAt || req.createdAt;
        if (candidate) {
            const ms = new Date(candidate).getTime();
            if (!isNaN(ms)) return ms;
        }
        return 0;
    }

    /**
     * Synthesized Dual-Tone Notification Chime (Web Audio API)
     * ONLY plays on Director's device
     */
    function playNotificationChime() {
        if (!isCurrentDeviceDirector()) return;

        try {
            const AudioContext = window.AudioContext || window.webkitAudioContext;
            if (!AudioContext) return;
            const ctx = new AudioContext();
            if (ctx.state === 'suspended') ctx.resume();

            const now = ctx.currentTime;
            const osc1 = ctx.createOscillator();
            const gain1 = ctx.createGain();
            osc1.type = 'sine';
            osc1.frequency.setValueAtTime(587.33, now);
            gain1.gain.setValueAtTime(0.25, now);
            gain1.gain.exponentialRampToValueAtTime(0.001, now + 0.4);
            osc1.connect(gain1);
            gain1.connect(ctx.destination);
            osc1.start(now);
            osc1.stop(now + 0.4);

            const osc2 = ctx.createOscillator();
            const gain2 = ctx.createGain();
            osc2.type = 'sine';
            osc2.frequency.setValueAtTime(880.00, now + 0.12);
            gain2.gain.setValueAtTime(0.3, now + 0.12);
            gain2.gain.exponentialRampToValueAtTime(0.001, now + 0.7);
            osc2.connect(gain2);
            gain2.connect(ctx.destination);
            osc2.start(now + 0.12);
            osc2.stop(now + 0.7);
        } catch (e) {}
    }

    function playSuccessChime() {
        try {
            const AudioContext = window.AudioContext || window.webkitAudioContext;
            if (!AudioContext) return;
            const ctx = new AudioContext();
            if (ctx.state === 'suspended') ctx.resume();

            const notes = [523.25, 659.25, 783.99];
            const now = ctx.currentTime;
            notes.forEach((freq, idx) => {
                const osc = ctx.createOscillator();
                const gain = ctx.createGain();
                const st = now + (idx * 0.1);
                osc.type = 'triangle';
                osc.frequency.setValueAtTime(freq, st);
                gain.gain.setValueAtTime(0.2, st);
                gain.gain.exponentialRampToValueAtTime(0.001, st + 0.5);
                osc.connect(gain);
                gain.connect(ctx.destination);
                osc.start(st);
                osc.stop(st + 0.5);
            });
        } catch (e) {}
    }

    async function requestNotificationPermission() {
        if (!isCurrentDeviceDirector()) return 'denied';
        if (typeof Notification === 'undefined') return 'unsupported';
        if (Notification.permission === 'granted') return 'granted';
        try {
            return await Notification.requestPermission();
        } catch (e) {
            return Notification.permission;
        }
    }

    function sendPushNotification(title, options) {
        if (!isCurrentDeviceDirector()) return null;
        if (typeof Notification === 'undefined' || Notification.permission !== 'granted') return null;

        try {
            const notif = new Notification(title, {
                icon: 'logo.jpg',
                badge: 'logo.jpg',
                body: options.body || '',
                tag: options.tag || ('dir-alert-' + Date.now()),
                requireInteraction: true,
                ...options
            });
            notif.onclick = function() {
                window.focus();
                window.location.href = options.url || 'director.html';
                notif.close();
            };
            return notif;
        } catch (e) {
            return null;
        }
    }

    function showInAppToast(payload) {
        if (!isCurrentDeviceDirector()) return;

        const existingToast = document.getElementById('alamin-director-floating-toast');
        if (existingToast) existingToast.remove();

        const toast = document.createElement('div');
        toast.id = 'alamin-director-floating-toast';
        toast.className = 'fixed top-4 right-4 z-[9999] max-w-sm w-full bg-slate-900 border-2 border-amber-500 rounded-2xl p-4 shadow-2xl text-white transform transition duration-300 ease-out translate-y-0';
        toast.innerHTML = `
            <div class="flex items-start gap-3">
                <div class="w-10 h-10 rounded-xl bg-amber-500/20 text-amber-400 flex items-center justify-center text-xl shrink-0 border border-amber-500/40">
                    <i class="fa-solid fa-bell"></i>
                </div>
                <div class="flex-1">
                    <div class="flex items-center justify-between">
                        <span class="text-[10px] font-black uppercase tracking-wider text-amber-400 bg-amber-500/15 px-2 py-0.5 rounded-full border border-amber-500/30">নতুন এনরোলমেন্ট!</span>
                        <button onclick="this.closest('#alamin-director-floating-toast').remove()" class="text-slate-400 hover:text-white text-xs p-1">
                            <i class="fa-solid fa-xmark"></i>
                        </button>
                    </div>
                    <h5 class="text-xs font-black text-white mt-1">${payload.courseTitle}</h5>
                    <div class="mt-1 text-[11px] text-slate-300 space-y-0.5">
                        <div>ফোন: <strong class="text-white font-mono">${payload.phone || payload.senderPhone}</strong></div>
                        <div>TrxID: <strong class="text-amber-300 font-mono">${payload.trxId || payload.transactionId}</strong> (৳ ${payload.amount || 250})</div>
                    </div>
                    <div class="mt-2.5 flex items-center gap-2">
                        <a href="director.html" class="flex-1 py-1.5 px-2.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs text-center transition flex items-center justify-center gap-1">
                            <i class="fa-solid fa-check"></i> <span>ডিরেক্টর প্যানেলে অনুমোদন</span>
                        </a>
                    </div>
                </div>
            </div>
        `;

        document.body.appendChild(toast);
        setTimeout(() => {
            if (toast && toast.parentNode) {
                toast.classList.add('opacity-0');
                setTimeout(() => toast.remove(), 300);
            }
        }, 12000);
    }

    async function syncEnrollmentToCloud(payload) {
        // Also mirror to Firebase Firestore if enabled
        try {
            if (window.ALAMIN_FIRESTORE_DB) {
                window.ALAMIN_FIRESTORE_DB.collection('enrollment_requests').doc(payload.id).set({
                    id: payload.id,
                    courseType: payload.courseType,
                    courseTitle: payload.courseTitle,
                    studentId: payload.studentId || '',
                    studentName: payload.studentName || 'শিক্ষার্থী',
                    studentPhone: payload.studentPhone || '',
                    senderPhone: payload.senderPhone || payload.phone || '',
                    transactionId: payload.transactionId || payload.trxId || '',
                    amount: Number(payload.amount) || 250,
                    submittedAt: payload.submittedAt || new Date().toISOString(),
                    status: 'pending'
                }, { merge: true }).catch(() => {});
            }
        } catch (e) {}

        try {
            const resp = await fetch(getEnrollApiUrl(), {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    action: 'submit',
                    id: payload.id,
                    courseType: payload.courseType,
                    courseTitle: payload.courseTitle,
                    studentId: payload.studentId,
                    studentName: payload.studentName,
                    studentPhone: payload.studentPhone,
                    senderPhone: payload.senderPhone || payload.phone,
                    transactionId: payload.transactionId || payload.trxId,
                    amount: payload.amount || 250,
                    submittedAt: payload.submittedAt
                })
            });
            if (!resp.ok) return { synced: false };
            const json = await resp.json();
            return { synced: true, ...json };
        } catch (err) {
            return { synced: false, error: err.message };
        }
    }

    /**
     * Auto-Recovery: Push any pre-existing local pending requests on student devices
     * up to the cloud DB so earlier requests from before the cloud update arrive cleanly.
     */
    async function syncPendingLocalRequestsToCloud() {
        const keyMap = [
            { key: 'alamin_mcq_enroll_requests', type: 'ssc_mcq', title: 'SSC Physics MCQ Master Course' },
            { key: 'alamin_c8_mcq_enroll_requests', type: 'c8_mcq', title: '৮ম শ্রেণি বিজ্ঞান MCQ Course' },
            { key: 'alamin_sim_lab_enroll_requests', type: 'sim_lab', title: 'ইন্টারেক্টিভ সিমুলেশন ল্যাব কোর্স' }
        ];

        for (const item of keyMap) {
            try {
                const raw = localStorage.getItem(item.key);
                if (!raw) continue;
                const list = JSON.parse(raw);
                for (const req of list) {
                    if (req && req.status === 'pending' && !req._cloudSynced) {
                        const res = await syncEnrollmentToCloud({
                            id: req.id,
                            courseType: item.type,
                            courseTitle: req.courseTitle || item.title,
                            studentId: req.studentId || '',
                            studentName: req.studentName || 'শিক্ষার্থী',
                            studentPhone: req.studentPhone || req.senderPhone || req.phone || '',
                            senderPhone: req.senderPhone || req.phone || '',
                            transactionId: req.transactionId || req.trxId || '',
                            amount: req.amount || 250,
                            submittedAt: req.submittedAt || req.createdAt || new Date().toISOString()
                        });
                        if (res && (res.synced || res.duplicate)) {
                            req._cloudSynced = true;
                        }
                    }
                }
                localStorage.setItem(item.key, JSON.stringify(list));
            } catch (e) {}
        }
    }

    function getActiveStudentSessionSafe() {
        try {
            const raw = localStorage.getItem('alamin_active_student_session');
            return raw ? JSON.parse(raw) : null;
        } catch (e) {
            return null;
        }
    }

    /**
     * Broadcast New Enrollment (Cross-tab + Cloud + SMS + Director Alert)
     */
    function broadcastNewEnrollment(data) {
        const student = getActiveStudentSessionSafe();
        const payload = {
            type: 'NEW_ENROLLMENT',
            courseTitle: data.courseTitle || 'MCQ Master Course',
            courseType: data.courseType || 'ssc_mcq',
            studentId: data.studentId || (student ? student.id : ''),
            studentName: data.studentName || (student ? student.name : 'শিক্ষার্থী'),
            studentPhone: data.studentPhone || (student ? student.phone : (data.senderPhone || data.phone || '')),
            phone: data.senderPhone || data.phone || '',
            senderPhone: data.senderPhone || data.phone || '',
            trxId: data.transactionId || data.trxId || '',
            transactionId: data.transactionId || data.trxId || '',
            amount: data.amount || 250,
            submittedAt: data.submittedAt || new Date().toISOString(),
            id: data.id || ('REQ_' + Date.now())
        };

        try {
            localStorage.setItem(STORAGE_KEY_ALERT, JSON.stringify({
                ...payload,
                _timestamp: Date.now()
            }));
        } catch (e) {}

        if (broadcastChannel) {
            try {
                broadcastChannel.postMessage(payload);
            } catch (e) {}
        }

        // Sync to Vercel Cloud DB so Director sees it on ANY device
        syncEnrollmentToCloud(payload);

        // Send SMS Alert to Director's real phone (01796431795) via BulkSMSBD
        if (typeof window.sendSmsNotification === 'function') {
            const smsText = `Al-Amin Physics: New enrollment! Course: ${payload.courseTitle.split(' ')[0]}, Phone: ${payload.phone}, TrxID: ${payload.trxId}, Fee: ${payload.amount}tk. Please approve.`;
            window.sendSmsNotification({
                to: DIRECTOR_PHONE,
                message: smsText,
                purpose: 'Director Enrollment Notification',
                recipientName: 'Director Al-Amin Sir'
            }).catch(e => console.log('SMS notify error:', e));
        }

        // IF AND ONLY IF current device is director's device, trigger chime & push
        if (isCurrentDeviceDirector()) {
            playNotificationChime();
            sendPushNotification('🔔 নতুন কোর্স এনরোলমেন্ট রিকোয়েস্ট!', {
                body: `কোর্স: ${payload.courseTitle}\nমোবাইল: ${payload.phone}\nTrxID: ${payload.trxId} (৳ ${payload.amount})`,
                url: 'director.html'
            });
            showInAppToast(payload);
        }
    }

    /**
     * Unified enrollment submission helper usable on any page (index, study, sim, etc.)
     */
    function submitUnifiedEnrollment(courseType, senderPhone, transactionId) {
        const cleanPhone = String(senderPhone || '').trim();
        const cleanTrx = String(transactionId || '').trim().toUpperCase();
        if (!cleanPhone || !cleanTrx) {
            return { success: false, message: 'অনুগ্রহ করে সেন্ডার নম্বর ও ট্রানজেকশন আইডি দিন।' };
        }

        if (courseType === 'ssc_mcq' && window.MCQ_MASTER && typeof window.MCQ_MASTER.submitEnrollmentRequest === 'function') {
            return window.MCQ_MASTER.submitEnrollmentRequest(cleanPhone, cleanTrx);
        }
        if (courseType === 'c8_mcq' && window.C8_MCQ_MASTER && typeof window.C8_MCQ_MASTER.submitEnrollmentRequest === 'function') {
            return window.C8_MCQ_MASTER.submitEnrollmentRequest(cleanPhone, cleanTrx);
        }

        const keyMap = {
            ssc_mcq: { key: 'alamin_mcq_enroll_requests', title: 'SSC Physics MCQ Master Course', prefix: 'REQ_' },
            c8_mcq: { key: 'alamin_c8_mcq_enroll_requests', title: '৮ম শ্রেণি বিজ্ঞান MCQ Course', prefix: 'c8_req_' },
            sim_lab: { key: 'alamin_sim_lab_enroll_requests', title: 'ইন্টারেক্টিভ সিমুলেশন ল্যাব কোর্স', prefix: 'SIM_' }
        };
        const meta = keyMap[courseType] || keyMap.ssc_mcq;
        const student = getActiveStudentSessionSafe();

        let requests = [];
        try {
            requests = JSON.parse(localStorage.getItem(meta.key) || '[]');
        } catch (e) {}

        const dup = requests.find(r => String(r.transactionId || r.trxId || '').trim().toUpperCase() === cleanTrx);
        if (dup) {
            return { success: false, message: 'এই ট্রানজেকশন আইডিটি ইতোমধ্যে জমা দেওয়া হয়েছে।' };
        }

        const newReq = {
            id: meta.prefix + Date.now(),
            courseType,
            courseTitle: meta.title,
            studentId: student ? student.id : ('GUEST_' + Date.now()),
            studentName: student ? student.name : 'অপেক্ষমাণ শিক্ষার্থী',
            studentPhone: student ? (student.phone || cleanPhone) : cleanPhone,
            senderPhone: cleanPhone,
            transactionId: cleanTrx,
            amount: 250,
            submittedAt: new Date().toISOString(),
            timestamp: Date.now(),
            status: 'pending'
        };

        requests.unshift(newReq);
        try {
            localStorage.setItem(meta.key, JSON.stringify(requests));
        } catch (e) {}

        broadcastNewEnrollment(newReq);

        return {
            success: true,
            request: newReq,
            message: 'আপনার এনরোলমেন্ট তথ্য জমা হয়েছে! ডিরেক্টর যাচাইপূর্বক শীঘ্রই কোর্স সক্রিয় করবেন।'
        };
    }

    function getAllPendingEnrollments() {
        const results = [];
        const sources = [
            {
                key: 'alamin_mcq_enroll_requests',
                courseType: 'ssc_mcq',
                courseTitle: 'SSC Physics MCQ Master Course',
                badgeColor: 'bg-amber-500/20 text-amber-300 border-amber-500/30',
                badgeText: 'SSC Physics',
                amount: 250
            },
            {
                key: 'alamin_c8_mcq_enroll_requests',
                courseType: 'c8_mcq',
                courseTitle: '৮ম শ্রেণি বিজ্ঞান MCQ Course',
                badgeColor: 'bg-teal-500/20 text-teal-300 border-teal-500/30',
                badgeText: 'Class 8 Science',
                amount: 250
            },
            {
                key: 'alamin_sim_lab_enroll_requests',
                courseType: 'sim_lab',
                courseTitle: 'ইন্টারেক্টিভ সিমুলেশন ল্যাব কোর্স',
                badgeColor: 'bg-cyan-500/20 text-cyan-300 border-cyan-500/30',
                badgeText: 'Simulation Lab',
                amount: 250
            }
        ];

        sources.forEach(src => {
            try {
                const raw = localStorage.getItem(src.key);
                if (!raw) return;
                JSON.parse(raw).filter(r => r.status === 'pending').forEach(r => {
                    results.push({
                        ...r,
                        senderPhone: r.senderPhone || r.phone || '',
                        transactionId: r.transactionId || r.trxId || '',
                        submittedAt: r.submittedAt || r.createdAt || new Date().toISOString(),
                        courseType: src.courseType,
                        courseTitle: r.courseTitle || src.courseTitle,
                        badgeColor: src.badgeColor,
                        badgeText: src.badgeText,
                        amount: r.amount || src.amount
                    });
                });
            } catch (e) {}
        });

        results.sort((a, b) => safeTimestampMs(b) - safeTimestampMs(a));
        return results;
    }

    function mergeRequestLists(localList, cloudList, targetCourseType) {
        const byId = new Map();
        (localList || []).forEach(item => {
            if (item && item.id) byId.set(item.id, item);
        });
        (cloudList || []).filter(item => item && item.courseType === targetCourseType).forEach(cloudItem => {
            const existing = byId.get(cloudItem.id);
            if (!existing || cloudItem.status !== 'pending') {
                byId.set(cloudItem.id, cloudItem);
            }
        });
        return Array.from(byId.values()).sort((a, b) => safeTimestampMs(b) - safeTimestampMs(a));
    }

    function mergeEnrolledLists(localList, cloudList) {
        const merged = [...(cloudList || [])];
        (localList || []).forEach(localItem => {
            const exists = merged.some(c =>
                (localItem.id && c.id === localItem.id) ||
                (localItem.phone && c.phone === localItem.phone) ||
                (localItem.studentId && c.studentId === localItem.studentId)
            );
            if (!exists) merged.push(localItem);
        });
        return merged;
    }

    async function syncDirectorFromCloud() {
        if (!isCurrentDeviceDirector()) return null;
        const token = getDirectorAuthToken();
        if (!token) return null;

        try {
            const resp = await fetch(`${getEnrollApiUrl()}?mode=director`, {
                method: 'GET',
                headers: { 'X-Director-Auth': token },
                cache: 'no-store'
            });

            if (resp.status === 401) {
                if (typeof window.handleDirectorCloudUnauthorized === 'function') {
                    window.handleDirectorCloudUnauthorized();
                }
                return null;
            }
            if (!resp.ok) return null;

            const data = await resp.json();
            if (!data || !data.success) return null;

            const cloudReqs = data.requests || [];
            const cloudEnrolled = data.enrolled || {};

            const keyCourseMap = [
                { key: 'alamin_mcq_enroll_requests', type: 'ssc_mcq' },
                { key: 'alamin_c8_mcq_enroll_requests', type: 'c8_mcq' },
                { key: 'alamin_sim_lab_enroll_requests', type: 'sim_lab' }
            ];
            keyCourseMap.forEach(({ key, type }) => {
                let localReqs = [];
                try { localReqs = JSON.parse(localStorage.getItem(key) || '[]'); } catch {}
                const merged = mergeRequestLists(localReqs, cloudReqs, type);
                try { localStorage.setItem(key, JSON.stringify(merged)); } catch {}
            });

            const enrollMap = [
                { key: 'alamin_mcq_enrolled_students', type: 'ssc_mcq' },
                { key: 'alamin_c8_mcq_enrolled_students', type: 'c8_mcq' },
                { key: 'alamin_sim_lab_enrolled_students', type: 'sim_lab' }
            ];
            enrollMap.forEach(({ key, type }) => {
                let localEnr = [];
                try { localEnr = JSON.parse(localStorage.getItem(key) || '[]'); } catch {}
                const merged = mergeEnrolledLists(localEnr, cloudEnrolled[type] || []);
                try { localStorage.setItem(key, JSON.stringify(merged)); } catch {}
            });

            const allPending = getAllPendingEnrollments();
            let seenIds = [];
            try {
                seenIds = JSON.parse(sessionStorage.getItem(SEEN_ALERT_IDS_KEY) || '[]');
            } catch {}
            const seenSet = new Set(seenIds);

            const newlyArrived = allPending.filter(r => !seenSet.has(r.id));
            if (newlyArrived.length > 0) {
                allPending.forEach(r => seenSet.add(r.id));
                try {
                    sessionStorage.setItem(SEEN_ALERT_IDS_KEY, JSON.stringify(Array.from(seenSet).slice(-300)));
                } catch {}

                const newest = newlyArrived[0];
                playNotificationChime();
                sendPushNotification('🔔 নতুন কোর্স এনরোলমেন্ট রিকোয়েস্ট!', {
                    body: `কোর্স: ${newest.courseTitle}\nমোবাইল: ${newest.senderPhone}\nTrxID: ${newest.transactionId} (৳ ${newest.amount})`,
                    url: 'director.html'
                });
                showInAppToast(newest);
            }

            if (typeof window.renderUnifiedPendingEnrollments === 'function') {
                window.renderUnifiedPendingEnrollments();
            }
            if (typeof window.renderMcqDirectorDashboard === 'function') {
                window.renderMcqDirectorDashboard();
            }
            if (typeof window.renderClass8DirectorDashboard === 'function') {
                window.renderClass8DirectorDashboard();
            }

            // Sync registered students & login session logs for Director Panel
            if (Array.isArray(data.students)) {
                try {
                    const cloudStudents = data.students;
                    let localStudents = [];
                    try { localStudents = JSON.parse(localStorage.getItem('alamin_registered_students') || '[]'); } catch {}

                    const byKey = new Map();
                    localStudents.forEach(s => {
                        if (!s) return;
                        const k = (s.phone || s.id || '').trim();
                        if (k) byKey.set(k, { ...s });
                    });
                    cloudStudents.forEach(cs => {
                        if (!cs) return;
                        const k = (cs.phone || cs.id || '').trim();
                        const prev = byKey.get(k) || {};
                        byKey.set(k, {
                            ...prev,
                            ...cs,
                            passwordHash: prev.passwordHash || undefined,
                            password: prev.password || undefined
                        });
                    });
                    const mergedStudents = Array.from(byKey.values()).sort((a, b) => {
                        const ta = Date.parse(a.lastLoginAt || a.createdAt || '') || 0;
                        const tb = Date.parse(b.lastLoginAt || b.createdAt || '') || 0;
                        return tb - ta;
                    });
                    localStorage.setItem('alamin_cloud_students_directory', JSON.stringify(mergedStudents));
                } catch (e) {}
            }

            if (Array.isArray(data.sessions)) {
                try {
                    localStorage.setItem('alamin_cloud_student_sessions', JSON.stringify(data.sessions));
                } catch (e) {}
            }

            if (typeof window.loadStudentList === 'function') {
                window.loadStudentList();
            }
            if (typeof window.renderStudentActivityDashboard === 'function') {
                window.renderStudentActivityDashboard();
            }

            return data;
        } catch (err) {
            return null;
        }
    }

    async function syncStudentEnrollmentFromCloud() {
        const student = getActiveStudentSessionSafe();
        if (!student) return null;

        try {
            const qs = new URLSearchParams({
                mode: 'student',
                phone: student.phone || '',
                studentId: student.id || ''
            });
            const resp = await fetch(`${getEnrollApiUrl()}?${qs.toString()}`, {
                method: 'GET',
                cache: 'no-store'
            });
            if (!resp.ok) return null;

            const data = await resp.json();
            if (!data || !data.success || !data.enrolled) return null;

            const ensureLocalEnrolled = (storageKey, courseId) => {
                let list = [];
                try { list = JSON.parse(localStorage.getItem(storageKey) || '[]'); } catch {}
                const exists = list.some(e =>
                    (student.phone && e.phone === student.phone) ||
                    (student.id && (e.studentId === student.id || e.id === student.id))
                );
                if (!exists) {
                    list.unshift({
                        id: 'CLOUD_' + Date.now(),
                        studentId: student.id,
                        name: student.name,
                        phone: student.phone,
                        courseId,
                        approvedAt: new Date().toISOString()
                    });
                    try { localStorage.setItem(storageKey, JSON.stringify(list)); } catch {}
                }
            };

            if (data.enrolled.ssc_mcq) {
                ensureLocalEnrolled('alamin_mcq_enrolled_students', 'ssc-physics-mcq-master');
            }
            if (data.enrolled.c8_mcq) {
                ensureLocalEnrolled('alamin_c8_mcq_enrolled_students', 'class8-science-mcq-master');
            }
            if (data.enrolled.sim_lab || data.enrolled.ssc_mcq || data.enrolled.c8_mcq) {
                ensureLocalEnrolled('alamin_sim_lab_enrolled_students', 'sim-lab-course');
                try { localStorage.setItem('alamin_pro_sim_unlocked', 'true'); } catch {}
            }

            if (typeof window.updateStatusUI === 'function') window.updateStatusUI();
            if (typeof window.renderExams === 'function') window.renderExams();
            if (typeof window.initMasterCourseHub === 'function') window.initMasterCourseHub();
            if (typeof window.renderChapterExamSets === 'function') window.renderChapterExamSets();

            return data;
        } catch (err) {
            return null;
        }
    }

    async function postDirectorDecisionToCloud(action, courseType, requestId, reason, fallbackRequest) {
        const token = getDirectorAuthToken();
        if (!token) return null;

        try {
            const resp = await fetch(getEnrollApiUrl(), {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'X-Director-Auth': token
                },
                body: JSON.stringify({
                    action,
                    courseType,
                    requestId,
                    reason,
                    fallbackRequest
                })
            });
            if (!resp.ok) return null;
            return await resp.json();
        } catch (e) {
            return null;
        }
    }

    async function approveUnifiedEnrollment(courseType, requestId) {
        let localRes = { success: false, message: 'রিকোয়েস্ট পাওয়া যায়নি।' };
        let fallbackReq = null;

        const keyMap = {
            ssc_mcq: 'alamin_mcq_enroll_requests',
            c8_mcq: 'alamin_c8_mcq_enroll_requests',
            sim_lab: 'alamin_sim_lab_enroll_requests'
        };
        try {
            const list = JSON.parse(localStorage.getItem(keyMap[courseType] || keyMap.ssc_mcq) || '[]');
            fallbackReq = list.find(r => r.id === requestId) || null;
        } catch {}

        if (courseType === 'c8_mcq') {
            if (window.C8_MCQ_MASTER && typeof window.C8_MCQ_MASTER.approveEnrollment === 'function') {
                localRes = window.C8_MCQ_MASTER.approveEnrollment(requestId);
            }
        } else if (courseType === 'ssc_mcq') {
            if (window.MCQ_MASTER && typeof window.MCQ_MASTER.approveEnrollment === 'function') {
                localRes = window.MCQ_MASTER.approveEnrollment(requestId);
            }
        } else if (courseType === 'sim_lab') {
            try {
                const reqs = JSON.parse(localStorage.getItem('alamin_sim_lab_enroll_requests') || '[]');
                const enr = JSON.parse(localStorage.getItem('alamin_sim_lab_enrolled_students') || '[]');
                const req = reqs.find(r => r.id === requestId);
                if (req) {
                    req.status = 'approved';
                    req.approvedAt = new Date().toISOString();
                    localStorage.setItem('alamin_sim_lab_enroll_requests', JSON.stringify(reqs));
                    const phoneVal = req.senderPhone || req.phone || '';
                    if (!enr.some(e => e.phone === phoneVal)) {
                        enr.unshift({
                            id: req.id,
                            studentId: req.studentId || '',
                            name: req.studentName || 'শিক্ষার্থী',
                            phone: phoneVal,
                            trxId: req.transactionId || req.trxId || '',
                            courseId: 'sim-lab-course',
                            approvedAt: req.approvedAt
                        });
                        localStorage.setItem('alamin_sim_lab_enrolled_students', JSON.stringify(enr));
                    }
                    localRes = { success: true, message: 'সিমুলেশন ল্যাব কোর্স সফলভাবে সক্রিয় করা হয়েছে।' };
                }
            } catch (e) {}
        }

        if (localRes.success && (courseType === 'ssc_mcq' || courseType === 'c8_mcq') && fallbackReq) {
            try {
                const enr = JSON.parse(localStorage.getItem('alamin_sim_lab_enrolled_students') || '[]');
                const phoneVal = fallbackReq.senderPhone || fallbackReq.phone || '';
                if (!enr.some(e => e.phone === phoneVal)) {
                    enr.unshift({
                        id: fallbackReq.id + '_sim',
                        studentId: fallbackReq.studentId || '',
                        name: fallbackReq.studentName || 'শিক্ষার্থী',
                        phone: phoneVal,
                        courseId: 'sim-lab-course',
                        approvedAt: new Date().toISOString()
                    });
                    localStorage.setItem('alamin_sim_lab_enrolled_students', JSON.stringify(enr));
                }
            } catch {}
        }

        const cloudRes = await postDirectorDecisionToCloud('approve', courseType, requestId, null, fallbackReq);
        if (cloudRes && cloudRes.success) {
            return cloudRes;
        }
        return localRes;
    }

    async function rejectUnifiedEnrollment(courseType, requestId, reason) {
        let localRes = { success: false, message: 'মডিউল পাওয়া যায়নি।' };
        let fallbackReq = null;
        const keyMap = {
            ssc_mcq: 'alamin_mcq_enroll_requests',
            c8_mcq: 'alamin_c8_mcq_enroll_requests',
            sim_lab: 'alamin_sim_lab_enroll_requests'
        };

        try {
            const list = JSON.parse(localStorage.getItem(keyMap[courseType] || keyMap.ssc_mcq) || '[]');
            fallbackReq = list.find(r => r.id === requestId) || null;
        } catch {}

        if (courseType === 'c8_mcq' || courseType === 'sim_lab') {
            try {
                const raw = localStorage.getItem(keyMap[courseType]) || '[]';
                const list = JSON.parse(raw);
                const req = list.find(r => r.id === requestId);
                if (req) {
                    req.status = 'rejected';
                    req.rejectionReason = reason;
                    localStorage.setItem(keyMap[courseType], JSON.stringify(list));
                    localRes = { success: true, message: 'রিকোয়েস্ট বাতিল করা হয়েছে।' };
                }
            } catch (e) {}
        } else if (courseType === 'ssc_mcq') {
            if (window.MCQ_MASTER && typeof window.MCQ_MASTER.rejectEnrollment === 'function') {
                localRes = window.MCQ_MASTER.rejectEnrollment(requestId, reason);
            }
        }

        const cloudRes = await postDirectorDecisionToCloud('reject', courseType, requestId, reason, fallbackReq);
        if (cloudRes && cloudRes.success) {
            return cloudRes;
        }
        return localRes;
    }

    // =========================================================================
    // STUDENT SIGN-UP, LOGIN & ACTIVE SESSION DURATION TRACKER
    // =========================================================================
    const TAB_SESSION_KEY = 'alamin_active_tab_session_v1';
    let sessionTrackerTimer = null;
    let visibleStartMs = (typeof document !== 'undefined' && document.visibilityState === 'visible') ? Date.now() : null;

    function readTabSessionState() {
        try {
            const raw = sessionStorage.getItem(TAB_SESSION_KEY);
            return raw ? JSON.parse(raw) : null;
        } catch { return null; }
    }

    function writeTabSessionState(st) {
        try {
            if (st) sessionStorage.setItem(TAB_SESSION_KEY, JSON.stringify(st));
            else sessionStorage.removeItem(TAB_SESSION_KEY);
        } catch {}
    }

    function accumulateVisibleSeconds() {
        const state = readTabSessionState();
        if (!state) return 0;
        const now = Date.now();
        if (visibleStartMs !== null) {
            const diffSec = Math.max(0, Math.round((now - visibleStartMs) / 1000));
            state.elapsedSec = (Number(state.elapsedSec) || 0) + diffSec;
            visibleStartMs = (document.visibilityState === 'visible') ? now : null;
            writeTabSessionState(state);
        }
        return Number(state.elapsedSec) || 0;
    }

    async function postStudentTelemetry(action, student, extra = {}, useBeacon = false) {
        if (!student || (!student.phone && !student.id)) return null;
        const payload = {
            action,
            studentId: student.id || '',
            name: student.name || '',
            phone: student.phone || '',
            classKey: student.classKey || '',
            institution: student.institution || '',
            createdAt: student.createdAt || '',
            ...extra
        };
        const url = getEnrollApiUrl();
        const bodyStr = JSON.stringify(payload);

        if (useBeacon && typeof navigator !== 'undefined' && typeof navigator.sendBeacon === 'function') {
            try {
                const blob = new Blob([bodyStr], { type: 'application/json' });
                if (navigator.sendBeacon(url, blob)) return { success: true };
            } catch {}
        }

        try {
            const resp = await fetch(url, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: bodyStr,
                keepalive: !!useBeacon
            });
            if (!resp.ok) return null;
            return await resp.json();
        } catch {
            return null;
        }
    }

    function ensureTabSession(student) {
        if (!student) return null;
        let state = readTabSessionState();
        if (!state || (state.studentId !== student.id && state.phone !== student.phone)) {
            state = {
                sessionId: 'SES_' + Date.now() + '_' + Math.floor(1000 + Math.random() * 9000),
                studentId: student.id || '',
                phone: student.phone || '',
                loginAt: new Date().toISOString(),
                elapsedSec: 0
            };
            writeTabSessionState(state);
        }
        return state;
    }

    async function syncStudentSignupToCloud(student) {
        if (!student) return null;
        const ses = {
            sessionId: 'SES_' + Date.now() + '_' + Math.floor(1000 + Math.random() * 9000),
            studentId: student.id || '',
            phone: student.phone || '',
            loginAt: new Date().toISOString(),
            elapsedSec: 0
        };
        writeTabSessionState(ses);
        visibleStartMs = Date.now();
        startStudentSessionTracker();
        return postStudentTelemetry('student_signup', student, { sessionId: ses.sessionId });
    }

    async function syncStudentLoginToCloud(student) {
        if (!student) return null;
        const ses = {
            sessionId: 'SES_' + Date.now() + '_' + Math.floor(1000 + Math.random() * 9000),
            studentId: student.id || '',
            phone: student.phone || '',
            loginAt: new Date().toISOString(),
            elapsedSec: 0
        };
        writeTabSessionState(ses);
        visibleStartMs = Date.now();
        startStudentSessionTracker();
        return postStudentTelemetry('student_login', student, { sessionId: ses.sessionId });
    }

    function sendSessionHeartbeat(ended = false, useBeacon = false) {
        if (isCurrentDeviceDirector()) return;
        const student = getActiveStudentSessionSafe();
        if (!student) return;
        const state = ensureTabSession(student);
        const elapsedSec = accumulateVisibleSeconds();
        return postStudentTelemetry('session_heartbeat', student, {
            sessionId: state.sessionId,
            loginAt: state.loginAt,
            elapsedSec,
            ended: !!ended
        }, useBeacon);
    }

    function endStudentSessionInCloud() {
        sendSessionHeartbeat(true, true);
        writeTabSessionState(null);
        if (sessionTrackerTimer) {
            clearInterval(sessionTrackerTimer);
            sessionTrackerTimer = null;
        }
    }

    function startStudentSessionTracker() {
        if (isCurrentDeviceDirector()) return;
        const student = getActiveStudentSessionSafe();
        if (!student) return;

        const existing = readTabSessionState();
        if (!existing || (existing.studentId !== student.id && existing.phone !== student.phone)) {
            const fresh = ensureTabSession(student);
            postStudentTelemetry('student_login', student, { sessionId: fresh.sessionId });
        }

        if (!sessionTrackerTimer) {
            sessionTrackerTimer = setInterval(() => {
                if (document.visibilityState === 'visible') {
                    sendSessionHeartbeat(false, false);
                }
            }, 30000);

            document.addEventListener('visibilitychange', () => {
                if (document.visibilityState === 'hidden') {
                    sendSessionHeartbeat(false, true);
                    visibleStartMs = null;
                } else {
                    visibleStartMs = Date.now();
                }
            });

            window.addEventListener('pagehide', () => {
                sendSessionHeartbeat(false, true);
            });
        }
    }

    window.DIRECTOR_NOTIFIER = {
        isCurrentDeviceDirector,
        playNotificationChime,
        playSuccessChime,
        requestNotificationPermission,
        sendPushNotification,
        broadcastNewEnrollment,
        submitUnifiedEnrollment,
        syncEnrollmentToCloud,
        syncDirectorFromCloud,
        syncStudentEnrollmentFromCloud,
        getAllPendingEnrollments,
        approveUnifiedEnrollment,
        rejectUnifiedEnrollment,
        showInAppToast,
        syncStudentSignupToCloud,
        syncStudentLoginToCloud,
        endStudentSessionInCloud
    };

    if (broadcastChannel) {
        broadcastChannel.onmessage = function(event) {
            if (event.data && event.data.type === 'NEW_ENROLLMENT' && isCurrentDeviceDirector()) {
                playNotificationChime();
                showInAppToast(event.data);
                if (typeof window.renderUnifiedPendingEnrollments === 'function') {
                    window.renderUnifiedPendingEnrollments();
                }
            }
        };
    }

    window.addEventListener('storage', function(e) {
        if (e.key === STORAGE_KEY_ALERT && e.newValue && isCurrentDeviceDirector()) {
            try {
                const data = JSON.parse(e.newValue);
                playNotificationChime();
                showInAppToast(data);
                if (typeof window.renderUnifiedPendingEnrollments === 'function') {
                    window.renderUnifiedPendingEnrollments();
                }
            } catch (err) {}
        }
    });

    document.addEventListener('DOMContentLoaded', () => {
        if (isCurrentDeviceDirector()) {
            syncDirectorFromCloud();
        } else {
            syncPendingLocalRequestsToCloud().then(() => syncStudentEnrollmentFromCloud());
            startStudentSessionTracker();
        }
    });

})(window);
