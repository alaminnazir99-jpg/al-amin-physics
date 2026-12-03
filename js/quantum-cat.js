/**
 * Quantum Cat (প্রফেসর কোয়ান্টাম ক্যাট) — Kawaii Movable Scientist Cat Companion
 * Al amin Physics Platform
 * Features:
 * - Freely movable / draggable via mouse & touch (saved in localStorage, never overlaps WhatsApp button)
 * - Ultra-cute kawaii Scientist Cat SVG with rosy cheeks, sparkling eyes, lab coat, bow-tie, spectacles & bubbling flask
 * - Dynamic vector animations (blinking, ear twitch, tail swish, gentle float, eye-tracking)
 * - Smart LMS Assistant (progress reminders, exam suggestions, celebration star shower)
 * - Web Audio API purr, pop & celebration fanfare (zero external assets)
 * - Settings popover to toggle tips, sound, sleep mode, or reset position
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
                const osc = ctx.createOscillator();
                const gain = ctx.createGain();
                osc.type = 'triangle';
                osc.frequency.setValueAtTime(520, now);
                osc.frequency.exponentialRampToValueAtTime(840, now + 0.1);
                osc.frequency.exponentialRampToValueAtTime(600, now + 0.22);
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
                osc.frequency.setValueAtTime(820, now);
                osc.frequency.exponentialRampToValueAtTime(1250, now + 0.08);
                gain.gain.setValueAtTime(0.06, now);
                gain.gain.exponentialRampToValueAtTime(0.001, now + 0.09);
                osc.connect(gain);
                gain.connect(ctx.destination);
                osc.start(now);
                osc.stop(now + 0.1);
            }
        } catch (e) {}
    }

    function getContextualSuggestions() {
        const studentRaw = localStorage.getItem('alamin_active_student_session');
        let student = null;
        try { if (studentRaw) student = JSON.parse(studentRaw); } catch {}

        const suggestions = [];

        if (!student) {
            suggestions.push("হ্যালো সায়েন্টিস্ট! ক্লাসরুমে প্রবেশ করতে উপরের 'লগইন' বাটনে ক্লিক করো। 🚀");
            suggestions.push("আমাকে হাত দিয়ে টেনে স্ক্রিনের যেকোনো জায়গায় বসাতে পারো! 🐾");
            suggestions.push("বিজ্ঞানকে মুখস্থ নয়, ফিল করতে আল আমিন স্যারের ক্লাসে যুক্ত হও! 💡");
            suggestions.push("সৌরজগত ও কসমিক ফিজিক্সের চমৎকার সিমুলেশনগুলো এক্সপ্লোর করে দেখো! 🪐");
        } else {
            suggestions.push(`স্বাগতম ${student.name}! আজ কি পদার্থবিজ্ঞানের নতুন কোনো টপিক রিভিশন দিয়েছো? 📚`);
            suggestions.push("তোমার কোর্সের ফ্রি ট্রায়াল পরীক্ষাগুলো কিন্তু একদম উন্মুক্ত! ঝটপট দিয়ে নিজেকে যাচাই করো। ✨");
            suggestions.push("যে অধ্যায়ে দুর্বলতা আছে, তার কনসেপ্ট ক্লাস ও নোটস আবার দেখে নাও। 🎯");
            suggestions.push("মনে রেখো: নিউটনের ২য় সূত্র F = ma থেকেই বল ও ত্বরণের আসল সম্পর্ক শুরু! ⚛️");
            suggestions.push("আমাকে ড্র্যাগ করে স্ক্রিনের যেকোনো প্রান্তে সরিয়ে নিতে পারো! 🐾");
        }

        suggestions.push("জানতে কি? আইনস্টাইনের E = mc² সূত্রে বলা হয়েছে সামান্য ভরকেও বিপুল শক্তিতে রূপান্তর সম্ভব! ⚡");
        suggestions.push("মহাকর্ষ সূত্রের কারণে আমাদের চাঁদ কিন্তু পৃথিবীকে কেন্দ্র করে নিখুঁত কক্ষপথে ঘুরছে! 🌕");

        return suggestions;
    }

    // Create Root Element (Default placed cleanly ABOVE WhatsApp button at bottom: 96px, right: 16px)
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
                animation: catGentleFloat 3.6s ease-in-out infinite;
            }
            #quantum-cat-container.is-dragging {
                cursor: grabbing !important;
                animation: none !important;
                transform: scale(1.1) rotate(-3deg);
            }
            #quantum-cat-container:not(.is-dragging):hover {
                transform: scale(1.07) translateY(-2px);
            }
            .cat-ear-left, .cat-ear-right {
                transform-origin: bottom center;
                transition: transform 0.25s ease;
            }
            .cat-tail {
                transform-origin: 26px 84px;
                animation: catTailWiggle 2.8s infinite ease-in-out;
            }
            .cat-pupil {
                transition: transform 0.12s ease, opacity 0.1s ease;
            }
            .cat-beaker-bubbles {
                animation: catBubbleRise 1.6s infinite linear;
            }
            @keyframes catGentleFloat {
                0%, 100% { transform: translateY(0px); }
                50% { transform: translateY(-4px); }
            }
            @keyframes catTailWiggle {
                0%, 100% { transform: rotate(0deg); }
                25% { transform: rotate(16deg); }
                75% { transform: rotate(-14deg); }
            }
            @keyframes catBubbleRise {
                0% { transform: translateY(0); opacity: 0; }
                50% { opacity: 0.95; }
                100% { transform: translateY(-14px); opacity: 0; }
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

        <!-- Speech / Suggestion Bubble -->
        <div id="quantum-cat-bubble" class="hidden speech-bubble-enter mb-2 max-w-[235px] sm:max-w-[265px] bg-slate-900/95 text-slate-100 text-xs p-3.5 rounded-2xl border border-cyan-400/45 shadow-2xl backdrop-blur-md relative">
            <button id="cat-bubble-close" class="absolute -top-2 -right-2 w-5 h-5 bg-slate-800 text-slate-300 hover:text-white rounded-full flex items-center justify-center text-[10px] border border-slate-600 shadow-sm cursor-pointer" title="বন্ধ করুন">✕</button>
            <div class="flex items-start gap-2">
                <span class="text-amber-400 text-sm shrink-0">💡</span>
                <p id="quantum-cat-message" class="leading-relaxed font-medium">...</p>
            </div>
        </div>

        <!-- Settings Popover -->
        <div id="quantum-cat-settings-popover" class="hidden mb-2 p-3.5 bg-slate-900/95 border border-slate-700 rounded-2xl shadow-2xl backdrop-blur-md w-60 text-xs text-slate-200">
            <div class="flex items-center justify-between pb-2 mb-2.5 border-b border-slate-800 font-bold text-amber-400">
                <span class="flex items-center gap-1.5">
                    <i class="fa-solid fa-cat"></i> প্রফেসর ক্যাট সেটিংস
                </span>
                <button id="cat-settings-close" class="text-slate-400 hover:text-white cursor-pointer">✕</button>
            </div>
            <div class="space-y-2.5">
                <label class="flex items-center justify-between cursor-pointer">
                    <span>পরামর্শ ও টিপস</span>
                    <input type="checkbox" id="cat-toggle-tips" class="accent-emerald-500 cursor-pointer" ${settings.suggestionsEnabled ? 'checked' : ''}>
                </label>
                <label class="flex items-center justify-between cursor-pointer">
                    <span>সাউন্ড ইফেক্ট</span>
                    <input type="checkbox" id="cat-toggle-sound" class="accent-emerald-500 cursor-pointer" ${settings.soundEnabled ? 'checked' : ''}>
                </label>
                <label class="flex items-center justify-between cursor-pointer">
                    <span>স্লিপ / বিশ্রাম মোড</span>
                    <input type="checkbox" id="cat-toggle-sleep" class="accent-emerald-500 cursor-pointer" ${settings.isSleeping ? 'checked' : ''}>
                </label>
                <button type="button" id="cat-reset-pos-btn" class="w-full mt-1 py-1.5 px-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-cyan-300 font-semibold text-[11px] border border-slate-700 transition flex items-center justify-center gap-1.5 cursor-pointer">
                    <i class="fa-solid fa-arrows-to-dot"></i> পজিশন রিসেট করুন
                </button>
            </div>
        </div>

        <!-- Celebration Stars FX Layer -->
        <div id="quantum-cat-stars-fx" class="relative w-0 h-0 pointer-events-none"></div>

        <!-- Cat Avatar Row -->
        <div class="relative flex items-end gap-1">
            <!-- Settings Gear Button -->
            <button id="cat-gear-btn" class="w-6 h-6 rounded-full bg-slate-900/90 hover:bg-slate-800 text-slate-300 hover:text-amber-400 border border-slate-700 shadow-lg flex items-center justify-center text-[11px] transition cursor-pointer mb-1" title="প্রফেসর ক্যাট সেটিংস">
                <i class="fa-solid fa-gear"></i>
            </button>

            <!-- Draggable Kawaii Scientist Cat SVG -->
            <div id="quantum-cat-container" class="relative group" title="প্রফেসর কোয়ান্টাম ক্যাট (ক্লিক করো বা টেনে সরাও!)">
                <!-- Soft Cosmic Halo Glow -->
                <div class="absolute inset-1 rounded-full bg-gradient-to-tr from-blue-500/25 via-cyan-400/20 to-amber-300/20 blur-md group-hover:blur-lg transition pointer-events-none"></div>

                <div class="relative w-20 h-20 sm:w-[88px] sm:h-[88px] filter drop-shadow-[0_8px_18px_rgba(37,99,235,0.42)]">
                    <svg viewBox="0 0 120 120" class="w-full h-full overflow-visible">
                        <defs>
                            <linearGradient id="catFurGrad" x1="0%" y1="0%" x2="0%" y2="100%">
                                <stop offset="0%" stop-color="#93c5fd" />
                                <stop offset="55%" stop-color="#60a5fa" />
                                <stop offset="100%" stop-color="#3b82f6" />
                            </linearGradient>
                            <linearGradient id="catEarDark" x1="0%" y1="0%" x2="0%" y2="100%">
                                <stop offset="0%" stop-color="#3b82f6" />
                                <stop offset="100%" stop-color="#2563eb" />
                            </linearGradient>
                            <linearGradient id="catFlaskGlow" x1="0%" y1="0%" x2="100%" y2="100%">
                                <stop offset="0%" stop-color="#22d3ee" />
                                <stop offset="100%" stop-color="#10b981" />
                            </linearGradient>
                        </defs>

                        <!-- Fluffy Animated Tail -->
                        <g class="cat-tail">
                            <path d="M 30 96 Q 8 84 12 65 Q 15 56 23 63 Q 21 76 34 89 Z" fill="url(#catFurGrad)" stroke="#1d4ed8" stroke-width="2" stroke-linejoin="round" />
                            <circle cx="15" cy="61" r="4" fill="#eff6ff" opacity="0.85" />
                        </g>

                        <!-- Crisp White Lab Coat Body -->
                        <path d="M 32 76 Q 30 105 34 110 L 86 110 Q 90 105 88 76 Q 76 68 60 68 Q 44 68 32 76 Z" fill="#ffffff" stroke="#cbd5e1" stroke-width="2" />
                        <!-- Inner Shirt & Cute Blue Bow Tie -->
                        <path d="M 51 70 L 60 92 L 69 70 Z" fill="#e0f2fe" />
                        <path d="M 48 69 L 54 88 L 60 76 L 66 88 L 72 69" fill="none" stroke="#94a3b8" stroke-width="1.6" stroke-linejoin="round" />
                        <!-- Cute Bow-tie -->
                        <polygon points="60,74 51,70 51,78" fill="#f43f5e" />
                        <polygon points="60,74 69,70 69,78" fill="#f43f5e" />
                        <circle cx="60" cy="74" r="2.6" fill="#fbbf24" />
                        <!-- Lab Coat Pocket + Pen + Atom Badge -->
                        <rect x="68" y="83" width="12" height="10" rx="2" fill="#f8fafc" stroke="#94a3b8" stroke-width="1.1" />
                        <line x1="72" y1="80" x2="72" y2="85" stroke="#3b82f6" stroke-width="1.8" stroke-linecap="round" />
                        <line x1="76" y1="81" x2="76" y2="85" stroke="#ef4444" stroke-width="1.8" stroke-linecap="round" />
                        <circle cx="43" cy="87" r="4.5" fill="#dbeafe" stroke="#3b82f6" stroke-width="1" />
                        <text x="43" y="89.5" text-anchor="middle" font-size="6.5" fill="#1d4ed8">⚛</text>

                        <!-- Cute Paws -->
                        <ellipse cx="40" cy="109" rx="8.5" ry="5.5" fill="#dbeafe" stroke="#3b82f6" stroke-width="1.5" />
                        <ellipse cx="80" cy="109" rx="8.5" ry="5.5" fill="#dbeafe" stroke="#3b82f6" stroke-width="1.5" />

                        <!-- Rounded Cute Ears -->
                        <g id="cat-ear-l" class="cat-ear-left">
                            <path d="M 28 38 Q 20 12 36 16 Q 46 22 48 30 Z" fill="url(#catEarDark)" stroke="#1d4ed8" stroke-width="2" stroke-linejoin="round" />
                            <path d="M 31 35 Q 26 19 36 21 Q 42 25 43 30 Z" fill="#fbcfe8" />
                        </g>
                        <g id="cat-ear-r" class="cat-ear-right">
                            <path d="M 92 38 Q 100 12 84 16 Q 74 22 72 30 Z" fill="url(#catEarDark)" stroke="#1d4ed8" stroke-width="2" stroke-linejoin="round" />
                            <path d="M 89 35 Q 94 19 84 21 Q 78 25 77 30 Z" fill="#fbcfe8" />
                        </g>

                        <!-- Fluffy Chibi Cat Head -->
                        <ellipse cx="60" cy="49" rx="33" ry="27" fill="url(#catFurGrad)" stroke="#1d4ed8" stroke-width="2" />
                        <!-- Cute Forehead Kitty Stripes & Einstein Hair Tuft -->
                        <path d="M 55 23 Q 60 15 64 22 Q 67 17 69 24" fill="none" stroke="#eff6ff" stroke-width="2.4" stroke-linecap="round" />
                        <line x1="60" y1="25" x2="60" y2="31" stroke="#1e40af" stroke-width="2.2" stroke-linecap="round" opacity="0.45" />
                        <line x1="54" y1="26" x2="56" y2="31" stroke="#1e40af" stroke-width="2" stroke-linecap="round" opacity="0.45" />
                        <line x1="66" y1="26" x2="64" y2="31" stroke="#1e40af" stroke-width="2" stroke-linecap="round" opacity="0.45" />

                        <!-- Fluffy White Cheek / Muzzle Area -->
                        <ellipse cx="60" cy="59" rx="18" ry="12" fill="#f8fafc" opacity="0.95" />

                        <!-- Rosy Blushing Cheeks -->
                        <ellipse cx="36" cy="56" rx="5.5" ry="3.2" fill="#f472b6" opacity="0.65" />
                        <ellipse cx="84" cy="56" rx="5.5" ry="3.2" fill="#f472b6" opacity="0.65" />

                        <!-- Big Kawaii Eyes (Normal) -->
                        <g id="cat-eyes-normal">
                            <!-- Left Eye -->
                            <circle cx="45" cy="47" r="8.2" fill="#ffffff" stroke="#1e3a8a" stroke-width="1" />
                            <circle id="cat-pupil-l" class="cat-pupil" cx="46" cy="47" r="5.2" fill="#0f172a" />
                            <circle cx="48" cy="44.5" r="2.2" fill="#ffffff" />
                            <circle cx="43.5" cy="49" r="1.1" fill="#ffffff" />

                            <!-- Right Eye -->
                            <circle cx="75" cy="47" r="8.2" fill="#ffffff" stroke="#1e3a8a" stroke-width="1" />
                            <circle id="cat-pupil-r" class="cat-pupil" cx="74" cy="47" r="5.2" fill="#0f172a" />
                            <circle cx="76" cy="44.5" r="2.2" fill="#ffffff" />
                            <circle cx="71.5" cy="49" r="1.1" fill="#ffffff" />
                        </g>

                        <!-- Happy Celebrate Eyes -->
                        <g id="cat-eyes-happy" class="hidden">
                            <path d="M 38 48 Q 45 38 52 48" fill="none" stroke="#0f172a" stroke-width="3.2" stroke-linecap="round" />
                            <path d="M 68 48 Q 75 38 82 48" fill="none" stroke="#0f172a" stroke-width="3.2" stroke-linecap="round" />
                        </g>

                        <!-- Sleeping Eyes -->
                        <g id="cat-eyes-sleeping" class="hidden">
                            <path d="M 39 47 Q 45 52 51 47" fill="none" stroke="#0f172a" stroke-width="2.6" stroke-linecap="round" />
                            <path d="M 69 47 Q 75 52 81 47" fill="none" stroke="#0f172a" stroke-width="2.6" stroke-linecap="round" />
                        </g>

                        <!-- Stylish Round Gold Scientist Glasses -->
                        <g id="cat-glasses">
                            <circle cx="45" cy="47" r="10.8" fill="rgba(255,255,255,0.08)" stroke="#fbbf24" stroke-width="2.5" />
                            <line x1="39" y1="41" x2="43" y2="39" stroke="#ffffff" stroke-width="1.3" stroke-linecap="round" opacity="0.8" />
                            <circle cx="75" cy="47" r="10.8" fill="rgba(255,255,255,0.08)" stroke="#fbbf24" stroke-width="2.5" />
                            <line x1="69" y1="41" x2="73" y2="39" stroke="#ffffff" stroke-width="1.3" stroke-linecap="round" opacity="0.8" />
                            <path d="M 55.8 47 Q 60 44 64.2 47" fill="none" stroke="#fbbf24" stroke-width="2.4" />
                        </g>

                        <!-- Tiny Pink Heart Nose & Cute ':3' Mouth -->
                        <path d="M 60 56 C 57 52, 55 54, 60 58 C 65 54, 63 52, 60 56 Z" fill="#f43f5e" />
                        <g id="cat-mouth-normal">
                            <path d="M 53 60 Q 56.5 64 60 60 Q 63.5 64 67 60" fill="none" stroke="#1e293b" stroke-width="1.8" stroke-linecap="round" />
                        </g>
                        <g id="cat-mouth-happy" class="hidden">
                            <path d="M 53 59 Q 60 69 67 59 Z" fill="#f43f5e" stroke="#1e293b" stroke-width="1.5" />
                        </g>

                        <!-- Cute Whiskers -->
                        <line x1="29" y1="53" x2="14" y2="50" stroke="#e2e8f0" stroke-width="1.4" stroke-linecap="round" />
                        <line x1="29" y1="58" x2="15" y2="60" stroke="#e2e8f0" stroke-width="1.4" stroke-linecap="round" />
                        <line x1="91" y1="53" x2="106" y2="50" stroke="#e2e8f0" stroke-width="1.4" stroke-linecap="round" />
                        <line x1="91" y1="58" x2="105" y2="60" stroke="#e2e8f0" stroke-width="1.4" stroke-linecap="round" />

                        <!-- Glowing Science Beaker Held by Paw -->
                        <g transform="translate(86, 76) scale(0.85)">
                            <path d="M 9 0 L 14 0 L 14 7 L 22 22 Q 23 26 18 26 L 5 26 Q 0 26 1 22 L 9 7 Z" fill="rgba(15,23,42,0.35)" stroke="#38bdf8" stroke-width="2" />
                            <path d="M 3.5 18 L 19.5 18 L 21 22 Q 22 25 18 25 L 5 25 Q 1 25 2 22 Z" fill="url(#catFlaskGlow)" />
                            <circle class="cat-beaker-bubbles" cx="10" cy="20" r="1.8" fill="#fef08a" />
                            <circle class="cat-beaker-bubbles" style="animation-delay: 0.7s" cx="14" cy="18" r="1.3" fill="#ffffff" />
                        </g>

                        <!-- Sleep Zzz Indicator -->
                        <g id="cat-sleep-indicator" class="hidden">
                            <text x="90" y="24" fill="#38bdf8" font-size="14" font-weight="bold">Z</text>
                            <text x="101" y="15" fill="#7dd3fc" font-size="10" font-weight="bold">z</text>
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

    // Position Persistence & Clamping (Drag-and-Drop anywhere)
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

        // Smart align speech bubble left/right depending on screen side
        if (clampedLeft < window.innerWidth / 2) {
            root.style.alignItems = 'flex-start';
        } else {
            root.style.alignItems = 'flex-end';
        }
        return { left: clampedLeft, top: clampedTop };
    }

    applySavedPosition();
    window.addEventListener('resize', () => {
        if (root.style.left && root.style.top) {
            setRootPosition(parseFloat(root.style.left), parseFloat(root.style.top));
        }
    });

    // Drag-and-Drop State (Pointer Events support Mouse + Touch seamlessly)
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
    function showSpeech(text, durationMs = 7000) {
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

    // Settings Toggle Handlers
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
        showSpeech("আমি আবার আমার জায়গায় চলে এসেছি! 🐾", 4000);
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
        const dist = Math.min(2.6, Math.hypot(e.clientX - catX, e.clientY - catY) / 110);
        const offsetX = Math.cos(angle) * dist;
        const offsetY = Math.sin(angle) * dist;

        pupilL.setAttribute('cx', 46 + offsetX);
        pupilL.setAttribute('cy', 47 + offsetY);
        pupilR.setAttribute('cx', 74 + offsetX);
        pupilR.setAttribute('cy', 47 + offsetY);
    });

    // Click on Cat (only if user didn't drag it)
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
            showSpeech("মিয়াও! ঘুম ভাঙিয়ে দিলে! চলো ফিজিক্স প্র্যাকটিস করি! 🐾");
            return;
        }

        container.style.transform = 'translateY(-12px) scale(1.12)';
        setTimeout(() => { container.style.transform = ''; }, 260);
        playCatSound('purr');

        const suggestions = getContextualSuggestions();
        const randomTip = suggestions[Math.floor(Math.random() * suggestions.length)];
        showSpeech(randomTip, 7000);
    });

    // Idle Blinking & Ear Twitches
    setInterval(() => {
        if (settings.isSleeping) return;
        eyesNormal.style.opacity = '0';
        setTimeout(() => { eyesNormal.style.opacity = '1'; }, 140);

        if (Math.random() > 0.6) {
            const ear = Math.random() > 0.5 ? earL : earR;
            ear.style.transform = 'rotate(14deg)';
            setTimeout(() => { ear.style.transform = 'rotate(0deg)'; }, 200);
        }
    }, 3800);

    // Periodic Helpful Suggestions (every 45s)
    setInterval(() => {
        if (settings.isSleeping || !settings.suggestionsEnabled) return;
        if (Math.random() < 0.65) {
            const list = getContextualSuggestions();
            const tip = list[Math.floor(Math.random() * list.length)];
            showSpeech(tip, 6500);
        }
    }, 45000);

    // Celebration Star Shower & Victory Dance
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
            container.style.transform = (jumps % 2 === 0) ? 'translateY(-16px) rotate(-6deg) scale(1.14)' : 'translateY(-16px) rotate(6deg) scale(1.14)';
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

        showSpeech(message, 8000);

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

    // Welcome greeting on first load after 3.2s
    setTimeout(() => {
        if (!settings.isSleeping && settings.suggestionsEnabled) {
            showSpeech("মিয়াও! আমি প্রফেসর কোয়ান্টাম ক্যাট 🐾 আমাকে ধরে যেকোনো জায়গায় সরাতে পারো এবং পরামর্শের জন্য ক্লিক করো!", 6500);
        }
    }, 3200);

})();
