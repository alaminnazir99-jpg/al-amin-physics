/**
 * Al-Amin Physics - Director Real-Time Notification & Live Enrollment Hub Engine
 * Handles:
 *  1. Cross-tab synchronization via BroadcastChannel & LocalStorage events
 *  2. Native Web Push / Mobile / Desktop Push Notifications via Notification API
 *  3. Audible synthesized chime via Web Audio API (Zero external audio file dependency)
 *  4. Unified pending enrollment tracking across all courses
 */

(function(window) {
    'use strict';

    const CHANNEL_NAME = 'alamin_director_channel';
    const STORAGE_KEY_ALERT = 'alamin_last_enrollment_alert';

    let broadcastChannel = null;
    try {
        if (typeof window.BroadcastChannel !== 'undefined') {
            broadcastChannel = new BroadcastChannel(CHANNEL_NAME);
        }
    } catch (e) {
        console.warn('BroadcastChannel not supported:', e);
    }

    /**
     * Synthesized Dual-Tone Notification Chime (Web Audio API)
     * Plays a high-clarity pleasant bell chime: D5 (587.33Hz) -> A5 (880.00Hz)
     */
    function playNotificationChime() {
        try {
            const AudioContext = window.AudioContext || window.webkitAudioContext;
            if (!AudioContext) return;
            const ctx = new AudioContext();

            if (ctx.state === 'suspended') {
                ctx.resume();
            }

            const now = ctx.currentTime;

            // Tone 1: D5 (587.33 Hz)
            const osc1 = ctx.createOscillator();
            const gain1 = ctx.createGain();
            osc1.type = 'sine';
            osc1.frequency.setValueAtTime(587.33, now);
            gain1.gain.setValueAtTime(0.25, now);
            gain1.gain.exponentialRampToValueAtTime(0.001, now + 0.5);
            osc1.connect(gain1);
            gain1.connect(ctx.destination);
            osc1.start(now);
            osc1.stop(now + 0.5);

            // Tone 2: A5 (880.00 Hz) - delayed by 140ms
            const osc2 = ctx.createOscillator();
            const gain2 = ctx.createGain();
            osc2.type = 'sine';
            osc2.frequency.setValueAtTime(880.00, now + 0.14);
            gain2.gain.setValueAtTime(0.35, now + 0.14);
            gain2.gain.exponentialRampToValueAtTime(0.001, now + 0.85);
            osc2.connect(gain2);
            gain2.connect(ctx.destination);
            osc2.start(now + 0.14);
            osc2.stop(now + 0.85);
        } catch (e) {
            console.log('Audio playback note:', e);
        }
    }

    /**
     * Success Chime (Major Triad Chord: C5 -> E5 -> G5)
     */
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
                const startTime = now + (idx * 0.1);
                osc.type = 'triangle';
                osc.frequency.setValueAtTime(freq, startTime);
                gain.gain.setValueAtTime(0.2, startTime);
                gain.gain.exponentialRampToValueAtTime(0.001, startTime + 0.6);
                osc.connect(gain);
                gain.connect(ctx.destination);
                osc.start(startTime);
                osc.stop(startTime + 0.6);
            });
        } catch (e) {}
    }

    /**
     * Request Push Notification Permission
     */
    async function requestNotificationPermission() {
        if (typeof Notification === 'undefined') {
            return 'unsupported';
        }
        if (Notification.permission === 'granted') {
            return 'granted';
        }
        try {
            const perm = await Notification.requestPermission();
            return perm;
        } catch (e) {
            console.error('Permission request error:', e);
            return Notification.permission;
        }
    }

    /**
     * Trigger System / OS Push Notification
     */
    function sendPushNotification(title, options) {
        if (typeof Notification === 'undefined' || Notification.permission !== 'granted') {
            return null;
        }
        try {
            const notif = new Notification(title, {
                icon: options.icon || 'logo.jpg',
                badge: options.badge || 'logo.jpg',
                body: options.body || '',
                tag: options.tag || ('alamin-enroll-' + Date.now()),
                vibrate: [250, 100, 250, 100, 250],
                requireInteraction: true,
                ...options
            });

            notif.onclick = function() {
                window.focus();
                if (options.url) {
                    window.location.href = options.url;
                } else {
                    window.location.href = 'director.html#pending-enrollments';
                }
                notif.close();
            };
            return notif;
        } catch (e) {
            console.warn('Native notification failed:', e);
            return null;
        }
    }

    /**
     * Dispatch New Enrollment Notification Event to Director
     * Called when ANY student submits an enrollment request
     */
    function broadcastNewEnrollment(data) {
        const payload = {
            type: 'NEW_ENROLLMENT',
            courseTitle: data.courseTitle || 'MCQ Master Course',
            courseType: data.courseType || 'ssc_mcq', // 'ssc_mcq' | 'c8_mcq' | 'sim_lab'
            phone: data.senderPhone || data.phone || '',
            trxId: data.transactionId || data.trxId || '',
            amount: data.amount || 199,
            submittedAt: data.submittedAt || new Date().toISOString(),
            id: data.id || ('REQ_' + Date.now())
        };

        // 1. LocalStorage event (cross-tab broadcast)
        try {
            localStorage.setItem(STORAGE_KEY_ALERT, JSON.stringify({
                ...payload,
                _timestamp: Date.now()
            }));
        } catch (e) {}

        // 2. BroadcastChannel
        if (broadcastChannel) {
            try {
                broadcastChannel.postMessage(payload);
            } catch (e) {}
        }

        // 3. Audio Chime
        playNotificationChime();

        // 4. Web Push Notification
        const isDirector = localStorage.getItem('is_director_logged_in') === 'true' || 
                           sessionStorage.getItem('is_director_logged_in') === 'true';

        sendPushNotification('🔔 নতুন কোর্স এনরোলমেন্ট রিকোয়েস্ট!', {
            body: `কোর্স: ${payload.courseTitle}\nমোবাইল: ${payload.phone}\nTrxID: ${payload.trxId} (৳ ${payload.amount})\nডিরেক্টর প্যানেল থেকে অ্যাক্টিভ করতে ট্যাপ করুন।`,
            url: 'director.html#pending-enrollments'
        });

        // 5. In-App Floating Toast (if on page)
        showInAppToast(payload);
    }

    /**
     * In-App Visual Alert Toast
     */
    function showInAppToast(payload) {
        const existingToast = document.getElementById('alamin-director-floating-toast');
        if (existingToast) existingToast.remove();

        const toast = document.createElement('div');
        toast.id = 'alamin-director-floating-toast';
        toast.className = 'fixed top-4 right-4 z-[9999] max-w-sm w-full bg-slate-900 border-2 border-amber-500 rounded-2xl p-4 shadow-2xl text-white transform transition duration-300 ease-out translate-y-0 animate-bounce-once';
        toast.innerHTML = `
            <div class="flex items-start gap-3">
                <div class="w-10 h-10 rounded-xl bg-amber-500/20 text-amber-400 flex items-center justify-center text-xl shrink-0 border border-amber-500/40">
                    <i class="fa-solid fa-bell animate-pulse"></i>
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
                        <a href="director.html#pending-enrollments" class="flex-1 py-1.5 px-2.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs text-center transition flex items-center justify-center gap-1">
                            <i class="fa-solid fa-check"></i> <span>ডিরেক্টর প্যানেলে অনুমোদন</span>
                        </a>
                    </div>
                </div>
            </div>
        `;

        document.body.appendChild(toast);
        setTimeout(() => {
            if (toast && toast.parentNode) {
                toast.classList.add('opacity-0', 'translate-y-2');
                setTimeout(() => toast.remove(), 300);
            }
        }, 12000);
    }

    /**
     * Get Combined Pending Enrollments across all courses
     */
    function getAllPendingEnrollments() {
        const results = [];

        // 1. SSC Physics MCQ Master Course
        try {
            const raw = localStorage.getItem('alamin_mcq_enroll_requests');
            if (raw) {
                const list = JSON.parse(raw);
                list.filter(r => r.status === 'pending').forEach(r => {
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

        // 2. Class 8 Science MCQ Master Course
        try {
            const raw = localStorage.getItem('alamin_c8_mcq_enroll_requests');
            if (raw) {
                const list = JSON.parse(raw);
                list.filter(r => r.status === 'pending').forEach(r => {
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

        // 3. Sim Lab course (if standalone)
        try {
            const raw = localStorage.getItem('alamin_simlab_enroll_requests');
            if (raw) {
                const list = JSON.parse(raw);
                list.filter(r => r.status === 'pending').forEach(r => {
                    results.push({
                        ...r,
                        courseType: 'sim_lab',
                        courseTitle: 'ভার্চুয়াল ল্যাব কোর্স (২৬+ ল্যাব)',
                        badgeColor: 'bg-cyan-500/20 text-cyan-300 border-cyan-500/30',
                        badgeText: 'Virtual Lab',
                        amount: r.amount || 199
                    });
                });
            }
        } catch (e) {}

        // Sort by submittedAt descending (newest first)
        results.sort((a, b) => new Date(b.submittedAt).getTime() - new Date(a.submittedAt).getTime());
        return results;
    }

    /**
     * Approve Enrollment from Unified Hub
     */
    function approveUnifiedEnrollment(courseType, requestId) {
        if (courseType === 'c8_mcq') {
            if (window.C8_MCQ_MASTER && typeof window.C8_MCQ_MASTER.approveEnrollment === 'function') {
                return window.C8_MCQ_MASTER.approveEnrollment(requestId);
            }
        } else if (courseType === 'ssc_mcq') {
            if (window.MCQ_MASTER && typeof window.MCQ_MASTER.approveEnrollment === 'function') {
                return window.MCQ_MASTER.approveEnrollment(requestId);
            }
        } else if (courseType === 'sim_lab') {
            try {
                const raw = localStorage.getItem('alamin_simlab_enroll_requests') || '[]';
                const list = JSON.parse(raw);
                const req = list.find(r => r.id === requestId);
                if (req) {
                    req.status = 'approved';
                    req.approvedAt = new Date().toISOString();
                    localStorage.setItem('alamin_simlab_enroll_requests', JSON.stringify(list));
                    return { success: true, message: 'ভার্চুয়াল ল্যাব কোর্স সক্রিয় করা হয়েছে।' };
                }
            } catch (e) {}
        }
        return { success: false, message: 'মাস্টার মডিউল লোড হয়নি।' };
    }

    /**
     * Reject Enrollment
     */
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

    // Export module
    window.DIRECTOR_NOTIFIER = {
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

    // Auto-listen to cross-tab broadcasts
    if (broadcastChannel) {
        broadcastChannel.onmessage = function(event) {
            if (event.data && event.data.type === 'NEW_ENROLLMENT') {
                playNotificationChime();
                showInAppToast(event.data);
                if (typeof window.renderUnifiedPendingEnrollments === 'function') {
                    window.renderUnifiedPendingEnrollments();
                }
            }
        };
    }

    window.addEventListener('storage', function(e) {
        if (e.key === STORAGE_KEY_ALERT && e.newValue) {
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
