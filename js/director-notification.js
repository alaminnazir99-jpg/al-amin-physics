/**
 * Al-Amin Physics - Director Real-Time Notification & Live Enrollment Hub Engine
 * STRICT PRIVACY & ROLE PROTECTION:
 * - General students/visitors NEVER see Director notifications, alerts, or crown icons.
 * - Only the verified Director (Phone: 01796431795) receives push notifications and alerts.
 */

(function(window) {
    'use strict';

    const CHANNEL_NAME = 'alamin_director_channel';
    const STORAGE_KEY_ALERT = 'alamin_last_enrollment_alert';
    const DIRECTOR_PHONE = '01796431795';

    let broadcastChannel = null;
    try {
        if (typeof window.BroadcastChannel !== 'undefined') {
            broadcastChannel = new BroadcastChannel(CHANNEL_NAME);
        }
    } catch (e) {}

    /**
     * Strict check: Is the active user on THIS device the Director?
     */
    function isCurrentDeviceDirector() {
        const isLogged = localStorage.getItem('is_director_logged_in') === 'true' || 
                         sessionStorage.getItem('is_director_logged_in') === 'true';
        if (!isLogged) return false;

        // Also check if current page is director.html
        if (window.location.pathname.endsWith('director.html')) {
            return true;
        }

        try {
            const sess = JSON.parse(localStorage.getItem('alamin_director_session') || '{}');
            return sess.phone === DIRECTOR_PHONE || sess.role === 'director';
        } catch(e) {
            return false;
        }
    }

    /**
     * Synthesized Dual-Tone Notification Chime (Web Audio API)
     * ONLY plays on Director's device
     */
    function playNotificationChime() {
        if (!isCurrentDeviceDirector()) return; // Never play on student phone

        try {
            const AudioContext = window.AudioContext || window.webkitAudioContext;
            if (!AudioContext) return;
            const ctx = new AudioContext();
            if (ctx.state === 'suspended') ctx.resume();

            const now = ctx.currentTime;
            const osc1 = ctx.createOscillator();
            const gain1 = ctx.createGain();
            osc1.type = 'sine';
            osc1.frequency.setValueAtTime(587.33, now); // D5
            gain1.gain.setValueAtTime(0.25, now);
            gain1.gain.exponentialRampToValueAtTime(0.001, now + 0.4);
            osc1.connect(gain1);
            gain1.connect(ctx.destination);
            osc1.start(now);
            osc1.stop(now + 0.4);

            const osc2 = ctx.createOscillator();
            const gain2 = ctx.createGain();
            osc2.type = 'sine';
            osc2.frequency.setValueAtTime(880.00, now + 0.12); // A5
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

            const notes = [523.25, 659.25, 783.99]; // C5, E5, G5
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
        if (!isCurrentDeviceDirector()) return null; // STRICT: only for director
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
        if (!isCurrentDeviceDirector()) return; // STRICT: only for director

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
                        <div>ফোন: <strong class="text-white font-mono">${payload.phone}</strong></div>
                        <div>TrxID: <strong class="text-amber-300 font-mono">${payload.trxId}</strong> (৳ ${payload.amount})</div>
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

    /**
     * Broadcast New Enrollment
     * Called when a student submits enrollment
     */
    function broadcastNewEnrollment(data) {
        const payload = {
            type: 'NEW_ENROLLMENT',
            courseTitle: data.courseTitle || 'MCQ Master Course',
            courseType: data.courseType || 'ssc_mcq',
            phone: data.senderPhone || data.phone || '',
            trxId: data.transactionId || data.trxId || '',
            amount: data.amount || 199,
            submittedAt: data.submittedAt || new Date().toISOString(),
            id: data.id || ('REQ_' + Date.now())
        };

        // 1. Cross-tab storage & broadcast channel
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

        // 2. Send SMS Alert to Director's real phone (01796431795) via BulkSMSBD
        if (typeof window.sendSmsNotification === 'function') {
            const smsText = `Al-Amin Physics: New enrollment! Course: ${payload.courseTitle.split(' ')[0]}, Phone: ${payload.phone}, TrxID: ${payload.trxId}, Fee: ${payload.amount}tk. Please approve.`;
            window.sendSmsNotification({
                to: DIRECTOR_PHONE,
                message: smsText,
                purpose: 'Director Enrollment Notification',
                recipientName: 'Director Al-Amin Sir'
            }).catch(e => console.log('SMS notify error:', e));
        }

        // 3. IF AND ONLY IF current device is director's device, trigger chime & push
        if (isCurrentDeviceDirector()) {
            playNotificationChime();
            sendPushNotification('🔔 নতুন কোর্স এনরোলমেন্ট রিকোয়েস্ট!', {
                body: `কোর্স: ${payload.courseTitle}\nমোবাইল: ${payload.phone}\nTrxID: ${payload.trxId} (৳ ${payload.amount})`,
                url: 'director.html'
            });
            showInAppToast(payload);
        }
    }

    function getAllPendingEnrollments() {
        const results = [];
        try {
            const raw = localStorage.getItem('alamin_mcq_enroll_requests');
            if (raw) {
                JSON.parse(raw).filter(r => r.status === 'pending').forEach(r => {
                    results.push({
                        ...r,
                        courseType: 'ssc_mcq',
                        courseTitle: 'SSC Physics MCQ Master Course',
                        badgeColor: 'bg-amber-500/20 text-amber-300 border-amber-500/30',
                        badgeText: 'SSC Physics',
                        amount: r.amount || 199
                    });
                });
            }
        } catch (e) {}

        try {
            const raw = localStorage.getItem('alamin_c8_mcq_enroll_requests');
            if (raw) {
                JSON.parse(raw).filter(r => r.status === 'pending').forEach(r => {
                    results.push({
                        ...r,
                        courseType: 'c8_mcq',
                        courseTitle: '৮ম শ্রেণি বিজ্ঞান MCQ Course',
                        badgeColor: 'bg-teal-500/20 text-teal-300 border-teal-500/30',
                        badgeText: 'Class 8 Science',
                        amount: r.amount || 149
                    });
                });
            }
        } catch (e) {}

        results.sort((a, b) => new Date(b.submittedAt).getTime() - new Date(a.submittedAt).getTime());
        return results;
    }

    function approveUnifiedEnrollment(courseType, requestId) {
        if (courseType === 'c8_mcq') {
            if (window.C8_MCQ_MASTER && typeof window.C8_MCQ_MASTER.approveEnrollment === 'function') {
                return window.C8_MCQ_MASTER.approveEnrollment(requestId);
            }
        } else if (courseType === 'ssc_mcq') {
            if (window.MCQ_MASTER && typeof window.MCQ_MASTER.approveEnrollment === 'function') {
                return window.MCQ_MASTER.approveEnrollment(requestId);
            }
        }
        return { success: false, message: 'মাস্টার মডিউল লোড হয়নি।' };
    }

    function rejectUnifiedEnrollment(courseType, requestId, reason) {
        if (courseType === 'c8_mcq') {
            try {
                const raw = localStorage.getItem('alamin_c8_mcq_enroll_requests') || '[]';
                const list = JSON.parse(raw);
                const req = list.find(r => r.id === requestId);
                if (req) {
                    req.status = 'rejected';
                    req.rejectionReason = reason;
                    localStorage.setItem('alamin_c8_mcq_enroll_requests', JSON.stringify(list));
                    return { success: true, message: 'রিকোয়েস্ট বাতিল করা হয়েছে।' };
                }
            } catch (e) {}
        } else if (courseType === 'ssc_mcq') {
            if (window.MCQ_MASTER && typeof window.MCQ_MASTER.rejectEnrollment === 'function') {
                return window.MCQ_MASTER.rejectEnrollment(requestId, reason);
            }
        }
        return { success: false, message: 'মডিউল পাওয়া যায়নি।' };
    }

    window.DIRECTOR_NOTIFIER = {
        isCurrentDeviceDirector,
        playNotificationChime,
        playSuccessChime,
        requestNotificationPermission,
        sendPushNotification,
        broadcastNewEnrollment,
        getAllPendingEnrollments,
        approveUnifiedEnrollment,
        rejectUnifiedEnrollment,
        showInAppToast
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

})(window);
