/**
 * Cute Realistic Grey Cat (কিউট ধূসর বিড়াল বন্ধু) — Smart Physics Study Assistant
 * Al amin Physics Platform
 * Features:
 * - Realistic cute grey tabby cat SVG (NO clothes, NO glasses, NO beaker — natural fluffy sitting cat!)
 * - Freely draggable anywhere on screen (mouse + touch), saved in localStorage, never overlaps WhatsApp
 * - Smart LMS Brain: reads student's exam history (dates, scores, percentages), chapter progress & enrollments
 * - Gives personalized study & navigation suggestions (which exam to retake/try next, when to watch Video Class, Formulas, Labs)
 * - Shares random fascinating Science Facts & Physics Formulas
 * - Expressive animations: blinking, ear twitch, gentle tail curl, eye-tracking, purring jump, Zzz sleep, star celebration!
 */

(function() {
    'use strict';

    if (document.getElementById('quantum-cat-root')) return;

    const STORAGE_KEY = 'quantum_cat_settings';
    const POS_KEY = 'quantum_cat_position';

    let settings = {
        suggestionsEnabled: true,
        soundEnabled: true,
        isSleeping: false
    };

    try {
        const saved = localStorage.getItem(STORAGE_KEY);
        if (saved) settings = Object.assign(settings, JSON.parse(saved));
    } catch {}

    function saveSettings() {
        try {
            localStorage.setItem(STORAGE_KEY, JSON.stringify(settings));
        } catch {}
    }

    // Audio Synthesizer via Web Audio API
    let audioCtx = null;
    function getAudioContext() {
        if (!audioCtx) {
            const AudioContext = window.AudioContext || window.webkitAudioContext;
            if (AudioContext) audioCtx = new AudioContext();
        }
        if (audioCtx && audioCtx.state === 'suspended') {
            audioCtx.resume();
        }
        return audioCtx;
    }

    function playCatSound(type) {
        if (!settings.soundEnabled) return;
        try {
            const ctx = getAudioContext();
            if (!ctx) return;
            const now = ctx.currentTime;

            if (type === 'purr') {
                // Gentle cat meow-purr chirp
                const osc = ctx.createOscillator();
                const gain = ctx.createGain();
                osc.type = 'triangle';
                osc.frequency.setValueAtTime(480, now);
                osc.frequency.exponentialRampToValueAtTime(760, now + 0.09);
                osc.frequency.exponentialRampToValueAtTime(540, now + 0.22);
                gain.gain.setValueAtTime(0.07, now);
                gain.gain.exponentialRampToValueAtTime(0.001, now + 0.24);
                osc.connect(gain);
                gain.connect(ctx.destination);
                osc.start(now);
                osc.stop(now + 0.25);
            } else if (type === 'celebrate') {
                const notes = [523.25, 659.25, 783.99, 1046.50];
                notes.forEach((freq, idx) => {
                    const osc = ctx.createOscillator();
                    const gain = ctx.createGain();
                    osc.type = 'sine';
                    osc.frequency.setValueAtTime(freq, now + idx * 0.08);
                    gain.gain.setValueAtTime(0.11, now + idx * 0.08);
                    gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.08 + 0.35);
                    osc.connect(gain);
                    gain.connect(ctx.destination);
                    osc.start(now + idx * 0.08);
                    osc.stop(now + idx * 0.08 + 0.36);
                });
            } else if (type === 'pop') {
                const osc = ctx.createOscillator();
                const gain = ctx.createGain();
                osc.type = 'sine';
                osc.frequency.setValueAtTime(780, now);
                osc.frequency.exponentialRampToValueAtTime(1180, now + 0.08);
                gain.gain.setValueAtTime(0.055, now);
                gain.gain.exponentialRampToValueAtTime(0.001, now + 0.09);
                osc.connect(gain);
                gain.connect(ctx.destination);
                osc.start(now);
                osc.stop(now + 0.1);
            }
        } catch (e) {}
    }

    // Science Facts & Physics Formulas Bank
    const SCIENCE_FACTS_AND_FORMULAS = [
        "⚡ সূত্র মনে রেখো: নিউটনের ২য় সূত্র F = ma — কোনো বস্তুর ওপর প্রযুক্ত বল তার ভর ও ত্বরণের গুণফলের সমান!",
        "🚀 গতির ৪টি প্রধান সূত্র: v = u + at, s = ut + ½at², v² = u² + 2as এবং s = ½(u+v)t। অঙ্ক করার আগে কোন মান দেওয়া আছে তা লিখে নিও!",
        "💡 শক্তির নিত্যতা: গতিশক্তি Eₖ = ½mv² এবং বিভব শক্তি Eₚ = mgh। মুক্তভাবে পড়ন্ত বস্তুর মোট শক্তি সর্বদা ধ্রুব থাকে!",
        "🌊 তরঙ্গ ও শব্দ: শব্দের বেগ v = fλ। বায়ুতে ০°C তাপমাত্রায় শব্দের বেগ ৩৩২ m/s এবং প্রতি ১°C বাড়লে প্রায় ০.৬ m/s করে বাড়ে!",
        "🔋 চল বিদ্যুৎ সূত্র: ওহমের সূত্র V = IR এবং তড়িৎ ক্ষমতা P = VI = I²R = V²/R। বোর্ড পরীক্ষায় এগুলো থেকে প্রচুর অঙ্ক আসে!",
        "🧲 কুলম্বের সূত্র: দুটি চার্জের মধ্যবর্তী বল F = C·(q₁q₂/r²)। দূরত্ব দ্বিগুণ করলে বল চার ভাগের এক ভাগ হয়ে যায়!",
        "🔭 আলোর প্রতিসরণ: স্নেলের সূত্র n₁ sin(θ₁) = n₂ sin(θ₂)। শূন্য মাধ্যমে আলোর বেগ প্রায় ৩×১০⁸ m/s!",
        "🌕 মজার তথ্য: মহাকর্ষ বলের সূত্র F = G(m₁m₂/r²) অনুযায়ী চাঁদে তোমার ওজন পৃথিবীর ওজনের ছয় ভাগের এক ভাগ হবে, কিন্তু ভর একই থাকবে!",
        "☀️ বিজ্ঞানের তথ্য: সূর্য থেকে পৃথিবীতে আলো পৌঁছাতে প্রায় ৮ মিনিট ১৯ সেকেন্ড সময় লাগে!",
        "💧 আর্কিমিডিসের সূত্র: তরলে নিমজ্জিত বস্তু যে পরিমাণ তরল অপসারণ করে, তার সমান ওজন হারায় বলে মনে হয় — এটাই প্লবতা (Vρg)!",
        "🔥 তাপের সূত্র: Q = msΔθ (আপেক্ষিক তাপ) এবং অবস্থা পরিবর্তনের সময় Q = mL (সুপ্ততাপ)। বরফের গলনের আপেক্ষিক সুপ্ততাপ 336,000 J/kg!",
        "⚛️ আইনস্টাইনের বিখ্যাত সমীকরণ E = mc² অনুযায়ী ১ গ্রাম ভর সম্পূর্ণ শক্তিতে রূপান্তরিত হলে ৯×১০¹³ জুল শক্তি পাওয়া যায়!",
        "⚡ ক্ষমতা P = W/t। ১ অশ্বক্ষমতা (1 HP) সমান ৭৪৬ ওয়াট — এটি MCQ-তে প্রায়ই আসে!",
        "🔬 জানো কি? শূন্য মাধ্যমে শব্দ চলাচল করতে পারে না, কিন্তু তড়িৎচৌম্বক তরঙ্গ (যেমন আলো) অনায়াসে চলতে পারে!"
    ];

    function formatRelativeBanglaDate(iso) {
        if (!iso) return 'সম্প্রতি';
        try {
            const d = new Date(iso);
            if (isNaN(d.getTime())) return 'সম্প্রতি';
            const now = new Date();
            const diffDays = Math.floor((now.setHours(0,0,0,0) - new Date(d).setHours(0,0,0,0)) / 86400000);
            if (diffDays === 0) return 'আজ';
            if (diffDays === 1) return 'গতকাল';
            return `${diffDays} দিন আগে (${new Date(iso).toLocaleDateString('bn-BD', { day: 'numeric', month: 'short' })})`;
        } catch {
            return 'সম্প্রতি';
        }
    }

    function readUserAnalytics() {
        let student = null;
        try { student = JSON.parse(localStorage.getItem('alamin_active_student_session') || 'null'); } catch {}

        let history = [];
        try { history = JSON.parse(localStorage.getItem('alamin_detailed_exam_history') || '[]'); } catch {}

        let examScores = {};
        try { examScores = JSON.parse(localStorage.getItem('alamin_exam_scores') || '{}'); } catch {}

        let progress = {};
        try { progress = JSON.parse(localStorage.getItem('alamin_chapter_progress') || '{}'); } catch {}

        // Also scan legacy set scores if detailed history is empty
        const setScores = [];
        try {
            for (let i = 0; i < localStorage.length; i++) {
                const k = localStorage.key(i);
                if (!k) continue;
                if (k.startsWith('ssc_exam_score_ch') || k.startsWith('c8_score_ch') || k.startsWith('mcq_master_score_') || k.startsWith('c8_mcq_score_')) {
                    setScores.push({ key: k, score: Number(localStorage.getItem(k)) });
                }
            }
        } catch {}

        return { student, history, examScores, progress, setScores };
    }

    // Smart Context + Data-Aware Suggestion Engine
    function getContextualSuggestions() {
        const { student, history, examScores, progress, setScores } = readUserAnalytics();
        const path = window.location.pathname.toLowerCase();
        const tips = [];
        const namePrefix = student && student.name ? `${student.name.split(' ')[0]}, ` : '';

        // 1. Detailed Exam History Analysis (Dates, Scores, Recommendations)
        if (history.length > 0) {
            const latest = history[0];
            const when = formatRelativeBanglaDate(latest.dateISO);
            if (latest.percent >= 80) {
                tips.push(`🌟 ${namePrefix}${when} তুমি "${latest.title}" পরীক্ষায় ${latest.score}/${latest.total} (${latest.percent}%) পেয়ে দারুণ করেছো! এখন পরের অধ্যায় বা পরের সেটের পরীক্ষা দাও।`);
            } else if (latest.percent >= 55) {
                tips.push(`🐾 ${namePrefix}${when} তুমি "${latest.title}" পরীক্ষায় ${latest.score}/${latest.total} (${latest.percent}%) পেয়ে মোটামুটি ভালো করেছো। আরেকবার পরীক্ষা দিয়ে ৮৫%+ করতে পারো অথবা পরের সেটে এগোতে পারো!`);
            } else {
                tips.push(`📚 ${namePrefix}${when} তুমি "${latest.title}"-এ ${latest.score}/${latest.total} (${latest.percent}%) পেয়েছিলে। আগে ওই অধ্যায়ের "ভিডিও ক্লাস" ও "সূত্রসমূহ" দেখে নিয়ে পরীক্ষাটি আবার দাও!`);
            }

            // Find lowest score exam to review
            const weakExam = history.find(h => h.percent < 65);
            if (weakExam && weakExam !== latest) {
                tips.push(`🎯 লক্ষ্য করেছো? "${weakExam.title}" পরীক্ষায় ${weakExam.percent}% এসেছিল। ওই অধ্যায়ের গাণিতিক উদাহরণ ও হ্যান্ডনোট আরেকবার ঝালাই করে পরীক্ষাটি পুনরায় দাও!`);
            }
        } else if (setScores.length > 0 || Object.keys(examScores).length > 0) {
            tips.push(`📝 ${namePrefix}তুমি এর আগে কিছু পরীক্ষা দিয়েছো! স্টাডি ড্যাশবোর্ডের "ফ্রি পরীক্ষা" অথবা "MCQ Master Course" থেকে আরও সেট প্র্যাকটিস করো।`);
        } else {
            tips.push(`🚀 ${namePrefix}তুমি এখনো কোনো মডেল টেস্ট দাওনি! ক্লাসরুমের "ফ্রি পরীক্ষা" ট্যাবে গিয়ে সেট ০১ দিয়ে নিজের প্রস্তুতি যাচাই শুরু করো।`);
        }

        // 2. Chapter Progress & Video / Formula Suggestions
        const startedChapters = Object.keys(progress);
        if (startedChapters.length > 0) {
            const chWithNoVideo = startedChapters.find(cid => progress[cid] && !progress[cid].video);
            if (chWithNoVideo) {
                tips.push(`🎬 তুমি সম্প্রতি একটি অধ্যায় পড়া শুরু করেছো কিন্তু এখনো "ভিডিও ক্লাস" ট্যাবটি দেখোনি! আল আমিন স্যারের ভিডিও লেকচার দেখলে কনসেপ্ট একদম পানির মতো সহজ হবে।`);
            }
            const chWithNoExam = startedChapters.find(cid => progress[cid] && !progress[cid].exam);
            if (chWithNoExam) {
                tips.push(`✍️ অধ্যায় পড়ার পর নিজেকে যাচাই করা খুব জরুরি! "ফ্রি পরীক্ষা" ট্যাবে গিয়ে ওই অধ্যায়ের ওএমআর টেস্টটি দিয়ে ফেলো।`);
            }
        }

        // 3. Software Feature Awareness & Navigation Guidance
        if (path.includes('index.html') || path === '/' || path === '') {
            tips.push("🪐 হোমপেজের কসমিক ব্যাকগ্রাউন্ডে ক্লিক করে দেখো সুপারনোভা বিস্ফোরণ হয়! আর 'ক্লাসরুমে প্রবেশ' বাটনে গিয়ে অধ্যায়ভিত্তিক নোট, ভিডিও ও পরীক্ষা পাবে।");
            tips.push("🧪 আমাদের ২৬+ ইন্টারেক্টিভ ফিজিক্স সিমুলেশন ল্যাব আছে! ক্লাসরুমের 'সিমুলেশন' ট্যাব বা উপরে 'ল্যাবস' মেনু থেকে নিজেই প্র্যাকটিক্যাল চালাতে পারবে।");
        } else if (path.includes('study')) {
            tips.push("📖 ক্লাসরুমের 'সূত্রসমূহ' ট্যাবে প্রতি অধ্যায়ের সব সূত্র ও 'পিডিএফ / হ্যান্ডনোট' প্রিন্ট করার সুবিধা আছে! আর 'গাণিতিক' ট্যাবে লাইভ ফিজিক্স ক্যালকুলেটর রয়েছে।");
            tips.push("👑 'MCQ Master Course' ট্যাবে ৯০টি (এবং ৮ম শ্রেণির ৭২টি) বোর্ড স্ট্যান্ডার্ড র‍্যান্ডম পরীক্ষা আছে! সেট ০১ সবার জন্য ফ্রি।");
            tips.push("🧪 প্রতিটি অধ্যায়ের 'সিমুলেশন' ট্যাবে ভার্নিয়ার ক্যালিপার্স, স্ক্রু গজ, দোলক, প্রিজম ও বর্তনীর রিয়েল-টাইম ল্যাব রয়েছে!");
        } else if (path.includes('ssc-mcq') || path.includes('class8-mcq')) {
            tips.push("⏱️ পরীক্ষার সময় অন্য ট্যাবে গেলে উত্তর রিসেট হয়ে যায়! মন দিয়ে পরীক্ষা দাও—৮০%+ পেলে আমি তারার ঝরনায় অভিনন্দন জানাবো! ✨");
        }

        // 4. Add Random Science Facts & Formulas (high probability so user enjoys learning)
        const fact1 = SCIENCE_FACTS_AND_FORMULAS[Math.floor(Math.random() * SCIENCE_FACTS_AND_FORMULAS.length)];
        const fact2 = SCIENCE_FACTS_AND_FORMULAS[Math.floor(Math.random() * SCIENCE_FACTS_AND_FORMULAS.length)];
        tips.push(fact1);
        if (fact2 !== fact1) tips.push(fact2);

        return tips;
    }

    // Create Root Container (Positioned cleanly above WhatsApp floating button)
    const root = document.createElement('div');
    root.id = 'quantum-cat-root';
    root.className = 'fixed z-50 flex flex-col items-end select-none pointer-events-auto font-sans';
    root.style.right = '16px';
    root.style.bottom = '96px';

    root.innerHTML = `
        <style>
            #quantum-cat-container {
                touch-action: none;
                cursor: grab;
                transition: transform 0.25s cubic-bezier(0.34, 1.56, 0.64, 1);
                animation: catBreathBob 3.8s ease-in-out infinite;
            }
            #quantum-cat-container.is-dragging {
                cursor: grabbing !important;
                animation: none !important;
                transform: scale(1.08) rotate(-2deg);
            }
            #quantum-cat-container:not(.is-dragging):hover {
                transform: scale(1.06) translateY(-2px);
            }
            .cat-ear-left, .cat-ear-right {
                transform-origin: bottom center;
                transition: transform 0.25s ease;
            }
            .cat-tail {
                transform-origin: 86px 96px;
                animation: catTailSway 3.2s infinite ease-in-out;
            }
            .cat-pupil {
                transition: transform 0.12s ease, opacity 0.1s ease;
            }
            @keyframes catBreathBob {
                0%, 100% { transform: translateY(0px); }
                50% { transform: translateY(-3px); }
            }
            @keyframes catTailSway {
                0%, 100% { transform: rotate(0deg); }
                30% { transform: rotate(10deg); }
                70% { transform: rotate(-8deg); }
            }
            @keyframes catStarPop {
                0% { transform: scale(0) rotate(0deg); opacity: 1; }
                50% { transform: scale(1.35) rotate(90deg); opacity: 0.95; }
                100% { transform: scale(0) translateY(-65px) rotate(180deg); opacity: 0; }
            }
            @keyframes speechFadeIn {
                from { opacity: 0; transform: translateY(8px) scale(0.94); }
                to { opacity: 1; transform: translateY(0) scale(1); }
            }
            .speech-bubble-enter {
                animation: speechFadeIn 0.22s ease-out forwards;
            }
            .celebration-star {
                position: absolute;
                pointer-events: none;
                animation: catStarPop 1.25s forwards ease-out;
            }
        </style>

        <!-- Smart Speech Bubble -->
        <div id="quantum-cat-bubble" class="hidden speech-bubble-enter mb-2 max-w-[250px] sm:max-w-[285px] bg-slate-900/95 text-slate-100 text-xs p-3.5 rounded-2xl border border-slate-600/80 shadow-2xl backdrop-blur-md relative">
            <button id="cat-bubble-close" class="absolute -top-2 -right-2 w-5 h-5 bg-slate-800 text-slate-300 hover:text-white rounded-full flex items-center justify-center text-[10px] border border-slate-600 shadow-sm cursor-pointer" title="বন্ধ করুন">✕</button>
            <div class="flex items-start gap-2">
                <span class="text-amber-300 text-sm shrink-0">🐾</span>
                <p id="quantum-cat-message" class="leading-relaxed font-medium">...</p>
            </div>
        </div>

        <!-- Settings Popover -->
        <div id="quantum-cat-settings-popover" class="hidden mb-2 p-3.5 bg-slate-900/95 border border-slate-700 rounded-2xl shadow-2xl backdrop-blur-md w-60 text-xs text-slate-200">
            <div class="flex items-center justify-between pb-2 mb-2.5 border-b border-slate-800 font-bold text-slate-100">
                <span class="flex items-center gap-1.5">
                    <span>🐱</span> স্টাডি ক্যাট সেটিংস
                </span>
                <button id="cat-settings-close" class="text-slate-400 hover:text-white cursor-pointer">✕</button>
            </div>
            <div class="space-y-2.5">
                <label class="flex items-center justify-between cursor-pointer">
                    <span>স্মার্ট পরামর্শ ও তথ্য</span>
                    <input type="checkbox" id="cat-toggle-tips" class="accent-emerald-500 cursor-pointer" ${settings.suggestionsEnabled ? 'checked' : ''}>
                </label>
                <label class="flex items-center justify-between cursor-pointer">
                    <span>মিউ সাউন্ড</span>
                    <input type="checkbox" id="cat-toggle-sound" class="accent-emerald-500 cursor-pointer" ${settings.soundEnabled ? 'checked' : ''}>
                </label>
                <label class="flex items-center justify-between cursor-pointer">
                    <span>বিশ্রাম / স্লিপ মোড</span>
                    <input type="checkbox" id="cat-toggle-sleep" class="accent-emerald-500 cursor-pointer" ${settings.isSleeping ? 'checked' : ''}>
                </label>
                <button type="button" id="cat-reset-pos-btn" class="w-full mt-1 py-1.5 px-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 font-semibold text-[11px] border border-slate-700 transition flex items-center justify-center gap-1.5 cursor-pointer">
                    <i class="fa-solid fa-arrows-to-dot"></i> পজিশন রিসেট করুন
                </button>
            </div>
        </div>

        <!-- Celebration Stars FX Layer -->
        <div id="quantum-cat-stars-fx" class="relative w-0 h-0 pointer-events-none"></div>

        <!-- Realistic Cute Grey Cat Row -->
        <div class="relative flex items-end gap-1">
            <!-- Mini Gear Button -->
            <button id="cat-gear-btn" class="w-6 h-6 rounded-full bg-slate-900/90 hover:bg-slate-800 text-slate-300 hover:text-white border border-slate-700 shadow-lg flex items-center justify-center text-[11px] transition cursor-pointer mb-1" title="ক্যাট সেটিংস">
                <i class="fa-solid fa-gear"></i>
            </button>

            <!-- Draggable Realistic Cute Grey Cat SVG (NO clothes, NO glasses, NO beaker) -->
            <div id="quantum-cat-container" class="relative group" title="স্মার্ট স্টাডি ক্যাট (ক্লিক করো পরামর্শ পেতে, বা হাত দিয়ে টেনে সরাও!)">
                <div class="relative w-20 h-20 sm:w-[88px] sm:h-[88px] filter drop-shadow-[0_8px_16px_rgba(15,23,42,0.55)]">
                    <svg viewBox="0 0 120 120" class="w-full h-full overflow-visible">
                        <defs>
                            <!-- Soft Natural Grey Tabby Fur Gradients -->
                            <radialGradient id="greyHeadGrad" cx="48%" cy="40%" r="60%">
                                <stop offset="0%" stop-color="#d1d5db" />
                                <stop offset="55%" stop-color="#9ca3af" />
                                <stop offset="100%" stop-color="#6b7280" />
                            </radialGradient>
                            <linearGradient id="greyBodyGrad" x1="0%" y1="0%" x2="0%" y2="100%">
                                <stop offset="0%" stop-color="#9ca3af" />
                                <stop offset="70%" stop-color="#7c8594" />
                                <stop offset="100%" stop-color="#6b7280" />
                            </linearGradient>
                            <radialGradient id="creamChestGrad" cx="50%" cy="35%" r="65%">
                                <stop offset="0%" stop-color="#f9fafb" />
                                <stop offset="75%" stop-color="#e5e7eb" />
                                <stop offset="100%" stop-color="#d1d5db" />
                            </radialGradient>
                            <radialGradient id="catEyeAmber" cx="45%" cy="45%" r="55%">
                                <stop offset="0%" stop-color="#bef264" />
                                <stop offset="60%" stop-color="#65a30d" />
                                <stop offset="100%" stop-color="#365314" />
                            </radialGradient>
                        </defs>

                        <!-- Ground Soft Shadow -->
                        <ellipse cx="60" cy="111" rx="30" ry="5" fill="rgba(15,23,42,0.28)" />

                        <!-- Curled Fluffy Grey Tail (wrapped around right side naturally) -->
                        <g class="cat-tail">
                            <path d="M 80 96 C 103 95, 112 78, 105 64 C 100 55, 91 59, 94 67 C 98 77, 92 86, 78 88 Z" fill="#828b99" stroke="#4b5563" stroke-width="1.5" stroke-linejoin="round" />
                            <!-- Tail Tabby Stripes & Soft Tip -->
                            <path d="M 103 65 C 101 60, 96 60, 95 63" fill="none" stroke="#4b5563" stroke-width="2" stroke-linecap="round" opacity="0.65" />
                            <path d="M 106 74 L 97 73" stroke="#4b5563" stroke-width="2" stroke-linecap="round" opacity="0.55" />
                            <path d="M 103 83 L 94 80" stroke="#4b5563" stroke-width="2" stroke-linecap="round" opacity="0.55" />
                        </g>

                        <!-- Sitting Realistic Cat Body -->
                        <path d="M 33 78 C 28 96, 33 108, 44 109 L 76 109 C 87 108, 90 95, 85 78 C 80 65, 72 60, 60 60 C 48 60, 38 65, 33 78 Z" fill="url(#greyBodyGrad)" stroke="#4b5563" stroke-width="1.5" />

                        <!-- Fluffy White/Silver Chest Ruff -->
                        <path d="M 46 66 C 45 78, 49 92, 60 95 C 71 92, 75 78, 74 66 C 69 62, 51 62, 46 66 Z" fill="url(#creamChestGrad)" />
                        <!-- Fluffy fur tuft notches on chest -->
                        <path d="M 50 86 L 54 91 L 57 88 L 60 94 L 63 88 L 66 91 L 70 86" fill="none" stroke="#d1d5db" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round" />

                        <!-- Sitting Front Legs & Cute Grey/White Paws -->
                        <path d="M 45 78 L 43 102 C 43 107, 54 107, 55 102 L 56 84" fill="#9ca3af" stroke="#4b5563" stroke-width="1.3" stroke-linecap="round" />
                        <path d="M 75 78 L 77 102 C 77 107, 66 107, 65 102 L 64 84" fill="#9ca3af" stroke="#4b5563" stroke-width="1.3" stroke-linecap="round" />
                        <!-- Cute White Socks / Paws -->
                        <ellipse cx="49" cy="105" rx="6.5" ry="4.5" fill="#f3f4f6" stroke="#6b7280" stroke-width="1.2" />
                        <ellipse cx="71" cy="105" rx="6.5" ry="4.5" fill="#f3f4f6" stroke="#6b7280" stroke-width="1.2" />
                        <!-- Subtle Toe Lines -->
                        <line x1="47" y1="104" x2="47" y2="108" stroke="#9ca3af" stroke-width="1" stroke-linecap="round" />
                        <line x1="51" y1="104" x2="51" y2="108" stroke="#9ca3af" stroke-width="1" stroke-linecap="round" />
                        <line x1="69" y1="104" x2="69" y2="108" stroke="#9ca3af" stroke-width="1" stroke-linecap="round" />
                        <line x1="73" y1="104" x2="73" y2="108" stroke="#9ca3af" stroke-width="1" stroke-linecap="round" />

                        <!-- Realistic Triangular Cat Ears (Left & Right) -->
                        <g id="cat-ear-l" class="cat-ear-left">
                            <path d="M 32 38 L 28 13 Q 29 10 33 12 L 49 25 Z" fill="#7c8594" stroke="#4b5563" stroke-width="1.6" stroke-linejoin="round" />
                            <path d="M 34 34 L 32 18 L 45 26 Z" fill="#fbcfe8" opacity="0.9" />
                            <!-- Fluffy ear fur tuft -->
                            <path d="M 34 29 Q 38 28 40 31" fill="none" stroke="#f9fafb" stroke-width="1.4" stroke-linecap="round" />
                        </g>
                        <g id="cat-ear-r" class="cat-ear-right">
                            <path d="M 88 38 L 92 13 Q 91 10 87 12 L 71 25 Z" fill="#7c8594" stroke="#4b5563" stroke-width="1.6" stroke-linejoin="round" />
                            <path d="M 86 34 L 88 18 L 75 26 Z" fill="#fbcfe8" opacity="0.9" />
                            <path d="M 86 29 Q 82 28 80 31" fill="none" stroke="#f9fafb" stroke-width="1.4" stroke-linecap="round" />
                        </g>

                        <!-- Realistic Cute Kitten Head (Slightly wider plush cheeks, smooth dome) -->
                        <path d="M 60 22 C 79 22, 91 34, 91 49 C 91 63, 78 72, 60 72 C 42 72, 29 63, 29 49 C 29 34, 41 22, 60 22 Z" fill="url(#greyHeadGrad)" stroke="#4b5563" stroke-width="1.6" />

                        <!-- Subtle Grey Tabby 'M' Markings on Forehead & Cheek Stripes -->
                        <path d="M 52 29 L 55 34 L 60 28 L 65 34 L 68 29" fill="none" stroke="#4b5563" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" opacity="0.55" />
                        <path d="M 32 45 Q 37 46 40 48" fill="none" stroke="#4b5563" stroke-width="1.4" stroke-linecap="round" opacity="0.45" />
                        <path d="M 31 51 Q 36 52 39 53" fill="none" stroke="#4b5563" stroke-width="1.4" stroke-linecap="round" opacity="0.45" />
                        <path d="M 88 45 Q 83 46 80 48" fill="none" stroke="#4b5563" stroke-width="1.4" stroke-linecap="round" opacity="0.45" />
                        <path d="M 89 51 Q 84 52 81 53" fill="none" stroke="#4b5563" stroke-width="1.4" stroke-linecap="round" opacity="0.45" />

                        <!-- Soft Cream-White Muzzle Pads (Natural Cat Cheeks) -->
                        <ellipse cx="53" cy="58" rx="8.5" ry="6.5" fill="#f3f4f6" opacity="0.95" />
                        <ellipse cx="67" cy="58" rx="8.5" ry="6.5" fill="#f3f4f6" opacity="0.95" />
                        <ellipse cx="60" cy="63" rx="7" ry="4.5" fill="#f3f4f6" opacity="0.95" />

                        <!-- Subtle Rosy Cute Blush -->
                        <ellipse cx="38" cy="54" rx="4.5" ry="2.4" fill="#f472b6" opacity="0.42" />
                        <ellipse cx="82" cy="54" rx="4.5" ry="2.4" fill="#f472b6" opacity="0.42" />

                        <!-- Expressive Realistic Cute Cat Eyes (Normal) -->
                        <g id="cat-eyes-normal">
                            <!-- Left Eye -->
                            <circle cx="46" cy="45" r="7.2" fill="url(#catEyeAmber)" stroke="#374151" stroke-width="1.1" />
                            <ellipse id="cat-pupil-l" class="cat-pupil" cx="46" cy="45" rx="3.4" ry="4.8" fill="#111827" />
                            <circle cx="48.5" cy="42.5" r="2.2" fill="#ffffff" />
                            <circle cx="43.5" cy="47.5" r="1" fill="#ffffff" opacity="0.9" />

                            <!-- Right Eye -->
                            <circle cx="74" cy="45" r="7.2" fill="url(#catEyeAmber)" stroke="#374151" stroke-width="1.1" />
                            <ellipse id="cat-pupil-r" class="cat-pupil" cx="74" cy="45" rx="3.4" ry="4.8" fill="#111827" />
                            <circle cx="76.5" cy="42.5" r="2.2" fill="#ffffff" />
                            <circle cx="71.5" cy="47.5" r="1" fill="#ffffff" opacity="0.9" />
                        </g>

                        <!-- Happy Celebrate Eyes (^ ω ^) -->
                        <g id="cat-eyes-happy" class="hidden">
                            <path d="M 39 46 Q 46 38 53 46" fill="none" stroke="#1f2937" stroke-width="2.8" stroke-linecap="round" />
                            <path d="M 67 46 Q 74 38 81 46" fill="none" stroke="#1f2937" stroke-width="2.8" stroke-linecap="round" />
                        </g>

                        <!-- Sleeping Eyes -->
                        <g id="cat-eyes-sleeping" class="hidden">
                            <path d="M 40 46 Q 46 50 52 46" fill="none" stroke="#1f2937" stroke-width="2.3" stroke-linecap="round" />
                            <path d="M 68 46 Q 74 50 80 46" fill="none" stroke="#1f2937" stroke-width="2.3" stroke-linecap="round" />
                        </g>

                        <!-- Cute Pink Triangle Cat Nose -->
                        <path d="M 56.5 53.5 L 63.5 53.5 L 60 57.5 Z" fill="#fb7185" stroke="#e11d48" stroke-width="0.6" stroke-linejoin="round" />

                        <!-- Classic Realistic Cat Mouth ':3' -->
                        <g id="cat-mouth-normal">
                            <path d="M 60 57.5 L 60 59.5 M 54 59.5 Q 57 63 60 59.5 Q 63 63 66 59.5" fill="none" stroke="#374151" stroke-width="1.5" stroke-linecap="round" />
                        </g>
                        <g id="cat-mouth-happy" class="hidden">
                            <path d="M 55 59 Q 60 67 65 59 Z" fill="#fb7185" stroke="#374151" stroke-width="1.3" />
                        </g>

                        <!-- Delicate Cat Whiskers -->
                        <line x1="45" y1="56" x2="21" y2="52" stroke="#f9fafb" stroke-width="1.1" stroke-linecap="round" opacity="0.85" />
                        <line x1="45" y1="59" x2="20" y2="59" stroke="#f9fafb" stroke-width="1.1" stroke-linecap="round" opacity="0.85" />
                        <line x1="45" y1="62" x2="23" y2="66" stroke="#f9fafb" stroke-width="1.1" stroke-linecap="round" opacity="0.75" />

                        <line x1="75" y1="56" x2="99" y2="52" stroke="#f9fafb" stroke-width="1.1" stroke-linecap="round" opacity="0.85" />
                        <line x1="75" y1="59" x2="100" y2="59" stroke="#f9fafb" stroke-width="1.1" stroke-linecap="round" opacity="0.85" />
                        <line x1="75" y1="62" x2="97" y2="66" stroke="#f9fafb" stroke-width="1.1" stroke-linecap="round" opacity="0.75" />

                        <!-- Sleep Zzz Indicator -->
                        <g id="cat-sleep-indicator" class="hidden">
                            <text x="90" y="24" fill="#93c5fd" font-size="14" font-weight="bold">Z</text>
                            <text x="101" y="15" fill="#bfdbfe" font-size="10" font-weight="bold">z</text>
                        </g>
                    </svg>
                </div>
            </div>
        </div>
    `;

    document.body.appendChild(root);

    // DOM Elements
    const container = document.getElementById('quantum-cat-container');
    const bubble = document.getElementById('quantum-cat-bubble');
    const bubbleMsg = document.getElementById('quantum-cat-message');
    const bubbleClose = document.getElementById('cat-bubble-close');
    const gearBtn = document.getElementById('cat-gear-btn');
    const settingsPopover = document.getElementById('quantum-cat-settings-popover');
    const settingsClose = document.getElementById('cat-settings-close');
    const toggleTips = document.getElementById('cat-toggle-tips');
    const toggleSound = document.getElementById('cat-toggle-sound');
    const toggleSleep = document.getElementById('cat-toggle-sleep');
    const resetPosBtn = document.getElementById('cat-reset-pos-btn');
    const starsFx = document.getElementById('quantum-cat-stars-fx');

    const eyesNormal = document.getElementById('cat-eyes-normal');
    const eyesHappy = document.getElementById('cat-eyes-happy');
    const eyesSleeping = document.getElementById('cat-eyes-sleeping');
    const mouthNormal = document.getElementById('cat-mouth-normal');
    const mouthHappy = document.getElementById('cat-mouth-happy');
    const sleepIndicator = document.getElementById('cat-sleep-indicator');
    const earL = document.getElementById('cat-ear-l');
    const earR = document.getElementById('cat-ear-r');
    const pupilL = document.getElementById('cat-pupil-l');
    const pupilR = document.getElementById('cat-pupil-r');

    // Drag-and-Drop Position Persistence & Viewport Clamping
    function applySavedPosition() {
        try {
            const raw = localStorage.getItem(POS_KEY);
            if (!raw) {
                resetToDefaultPosition();
                return;
            }
            const pos = JSON.parse(raw);
            if (typeof pos.left === 'number' && typeof pos.top === 'number') {
                setRootPosition(pos.left, pos.top);
            } else {
                resetToDefaultPosition();
            }
        } catch {
            resetToDefaultPosition();
        }
    }

    function resetToDefaultPosition() {
        root.style.left = '';
        root.style.top = '';
        root.style.right = '16px';
        root.style.bottom = '96px';
        root.style.alignItems = 'flex-end';
        try { localStorage.removeItem(POS_KEY); } catch {}
    }

    function setRootPosition(left, top) {
        const w = root.offsetWidth || 120;
        const h = root.offsetHeight || 100;
        const maxLeft = Math.max(8, window.innerWidth - w - 8);
        const maxTop = Math.max(8, window.innerHeight - h - 8);
        const clampedLeft = Math.max(8, Math.min(left, maxLeft));
        const clampedTop = Math.max(8, Math.min(top, maxTop));

        root.style.right = 'auto';
        root.style.bottom = 'auto';
        root.style.left = `${clampedLeft}px`;
        root.style.top = `${clampedTop}px`;

        root.style.alignItems = (clampedLeft < window.innerWidth / 2) ? 'flex-start' : 'flex-end';
        return { left: clampedLeft, top: clampedTop };
    }

    applySavedPosition();
    window.addEventListener('resize', () => {
        if (root.style.left && root.style.top) {
            setRootPosition(parseFloat(root.style.left), parseFloat(root.style.top));
        }
    });

    let isDragging = false;
    let didMoveDuringDrag = false;
    let dragStartX = 0;
    let dragStartY = 0;
    let originLeft = 0;
    let originTop = 0;

    container.addEventListener('pointerdown', (e) => {
        if (e.button && e.button !== 0) return;
        isDragging = true;
        didMoveDuringDrag = false;
        dragStartX = e.clientX;
        dragStartY = e.clientY;
        const rect = root.getBoundingClientRect();
        originLeft = rect.left;
        originTop = rect.top;
        container.classList.add('is-dragging');
        if (container.setPointerCapture) {
            try { container.setPointerCapture(e.pointerId); } catch {}
        }
    });

    window.addEventListener('pointermove', (e) => {
        if (!isDragging) return;
        const dx = e.clientX - dragStartX;
        const dy = e.clientY - dragStartY;
        if (Math.hypot(dx, dy) > 6) {
            didMoveDuringDrag = true;
            setRootPosition(originLeft + dx, originTop + dy);
        }
    });

    window.addEventListener('pointerup', (e) => {
        if (!isDragging) return;
        isDragging = false;
        container.classList.remove('is-dragging');
        if (container.releasePointerCapture) {
            try { container.releasePointerCapture(e.pointerId); } catch {}
        }
        if (didMoveDuringDrag) {
            const rect = root.getBoundingClientRect();
            const saved = setRootPosition(rect.left, rect.top);
            try { localStorage.setItem(POS_KEY, JSON.stringify(saved)); } catch {}
        }
    });

    // Speech Bubble Manager
    let speechTimer = null;
    function showSpeech(text, durationMs = 8000) {
        if (!settings.suggestionsEnabled && !text.includes('অভিনন্দন')) return;
        if (settings.isSleeping) return;

        bubbleMsg.textContent = text;
        bubble.classList.remove('hidden');
        playCatSound('pop');

        clearTimeout(speechTimer);
        speechTimer = setTimeout(() => {
            bubble.classList.add('hidden');
        }, durationMs);
    }

    bubbleClose.addEventListener('click', (e) => {
        e.stopPropagation();
        bubble.classList.add('hidden');
        clearTimeout(speechTimer);
    });

    gearBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        settingsPopover.classList.toggle('hidden');
    });

    settingsClose.addEventListener('click', (e) => {
        e.stopPropagation();
        settingsPopover.classList.add('hidden');
    });

    toggleTips.addEventListener('change', () => {
        settings.suggestionsEnabled = toggleTips.checked;
        saveSettings();
        if (!settings.suggestionsEnabled) bubble.classList.add('hidden');
    });

    toggleSound.addEventListener('change', () => {
        settings.soundEnabled = toggleSound.checked;
        saveSettings();
        if (settings.soundEnabled) playCatSound('purr');
    });

    toggleSleep.addEventListener('change', () => {
        settings.isSleeping = toggleSleep.checked;
        saveSettings();
        updateSleepVisuals();
    });

    resetPosBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        resetToDefaultPosition();
        settingsPopover.classList.add('hidden');
        showSpeech("মিউ! আমি আবার আগের জায়গায় ফিরে এসেছি! 🐾", 4000);
    });

    function updateSleepVisuals() {
        if (settings.isSleeping) {
            eyesNormal.classList.add('hidden');
            eyesHappy.classList.add('hidden');
            eyesSleeping.classList.remove('hidden');
            sleepIndicator.classList.remove('hidden');
            bubble.classList.add('hidden');
        } else {
            eyesSleeping.classList.add('hidden');
            sleepIndicator.classList.add('hidden');
            eyesNormal.classList.remove('hidden');
        }
    }
    updateSleepVisuals();

    document.addEventListener('click', (e) => {
        if (!settingsPopover.contains(e.target) && e.target !== gearBtn) {
            settingsPopover.classList.add('hidden');
        }
    });

    container.addEventListener('mouseenter', () => {
        if (settings.isSleeping || isDragging) return;
        earL.style.transform = 'rotate(-10deg)';
        earR.style.transform = 'rotate(10deg)';
    });

    container.addEventListener('mouseleave', () => {
        if (settings.isSleeping) return;
        earL.style.transform = 'rotate(0deg)';
        earR.style.transform = 'rotate(0deg)';
    });

    // Eye Tracking on Mouse Move
    document.addEventListener('mousemove', (e) => {
        if (settings.isSleeping || isDragging) return;
        const rect = container.getBoundingClientRect();
        const catX = rect.left + rect.width / 2;
        const catY = rect.top + rect.height / 2;
        const angle = Math.atan2(e.clientY - catY, e.clientX - catX);
        const dist = Math.min(2.2, Math.hypot(e.clientX - catX, e.clientY - catY) / 110);
        const offsetX = Math.cos(angle) * dist;
        const offsetY = Math.sin(angle) * dist;

        pupilL.setAttribute('cx', 46 + offsetX);
        pupilL.setAttribute('cy', 45 + offsetY);
        pupilR.setAttribute('cx', 74 + offsetX);
        pupilR.setAttribute('cy', 45 + offsetY);
    });

    // Click on Cat -> Personalized Smart Tip / Fact
    container.addEventListener('click', () => {
        if (didMoveDuringDrag) {
            didMoveDuringDrag = false;
            return;
        }
        if (settings.isSleeping) {
            settings.isSleeping = false;
            toggleSleep.checked = false;
            saveSettings();
            updateSleepVisuals();
            showSpeech("মিউ! ঘুম থেকে উঠলাম! চলো ফিজিক্স পড়া শুরু করি! 🐾");
            return;
        }

        container.style.transform = 'translateY(-10px) scale(1.1)';
        setTimeout(() => { container.style.transform = ''; }, 250);
        playCatSound('purr');

        const suggestions = getContextualSuggestions();
        const randomTip = suggestions[Math.floor(Math.random() * suggestions.length)];
        showSpeech(randomTip, 8500);
    });

    // Idle Blinking & Ear Twitching
    setInterval(() => {
        if (settings.isSleeping) return;
        eyesNormal.style.opacity = '0';
        setTimeout(() => { eyesNormal.style.opacity = '1'; }, 130);

        if (Math.random() > 0.55) {
            const ear = Math.random() > 0.5 ? earL : earR;
            ear.style.transform = 'rotate(14deg)';
            setTimeout(() => { ear.style.transform = 'rotate(0deg)'; }, 220);
        }
    }, 3600);

    // Periodic Smart Tips & Random Science Facts (every 38s)
    setInterval(() => {
        if (settings.isSleeping || !settings.suggestionsEnabled) return;
        if (Math.random() < 0.7) {
            const list = getContextualSuggestions();
            const tip = list[Math.floor(Math.random() * list.length)];
            showSpeech(tip, 8000);
        }
    }, 38000);

    // Celebration Star Shower
    function celebrate(message = "দারুণ সাফল্য! তুমি অসাধারণ ফলাফল করেছো! 🌟🎉") {
        if (settings.isSleeping) {
            settings.isSleeping = false;
            toggleSleep.checked = false;
            saveSettings();
            updateSleepVisuals();
        }

        playCatSound('celebrate');

        eyesNormal.classList.add('hidden');
        eyesHappy.classList.remove('hidden');
        mouthNormal.classList.add('hidden');
        mouthHappy.classList.remove('hidden');

        let jumps = 0;
        const jumpInterval = setInterval(() => {
            container.style.transform = (jumps % 2 === 0) ? 'translateY(-14px) rotate(-5deg) scale(1.12)' : 'translateY(-14px) rotate(5deg) scale(1.12)';
            jumps++;
            if (jumps > 4) {
                clearInterval(jumpInterval);
                container.style.transform = '';
            }
        }, 180);

        for (let i = 0; i < 18; i++) {
            const star = document.createElement('div');
            star.className = 'celebration-star';
            const colors = ['#f59e0b', '#3b82f6', '#10b981', '#ec4899', '#8b5cf6', '#eab308'];
            const color = colors[Math.floor(Math.random() * colors.length)];
            const size = Math.floor(14 + Math.random() * 16);
            star.style.color = color;
            star.style.fontSize = `${size}px`;
            star.style.right = `${Math.floor(Math.random() * 90) - 20}px`;
            star.style.bottom = `${Math.floor(Math.random() * 80) + 10}px`;
            star.style.animationDelay = `${(Math.random() * 0.4).toFixed(2)}s`;
            star.innerHTML = ['★', '✦', '✨', '⭐'][Math.floor(Math.random() * 4)];
            starsFx.appendChild(star);
            setTimeout(() => star.remove(), 1450);
        }

        showSpeech(message, 8500);

        setTimeout(() => {
            eyesNormal.classList.remove('hidden');
            eyesHappy.classList.add('hidden');
            mouthNormal.classList.remove('hidden');
            mouthHappy.classList.add('hidden');
        }, 6000);
    }

    window.quantumCat = {
        celebrate: celebrate,
        showSpeech: showSpeech,
        resetPosition: resetToDefaultPosition,
        getSettings: () => ({ ...settings }),
        setSettings: (newS) => { Object.assign(settings, newS); saveSettings(); updateSleepVisuals(); }
    };

    // Initial Context-Aware Greeting after 2.8s
    setTimeout(() => {
        if (!settings.isSleeping && settings.suggestionsEnabled) {
            const list = getContextualSuggestions();
            showSpeech(list[0], 7500);
        }
    }, 2800);

})();
