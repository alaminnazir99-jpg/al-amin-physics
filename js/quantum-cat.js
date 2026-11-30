/**
 * Quantum Cat (প্রফেসর কোয়ান্টাম ক্যাট) — Interactive Scientist Cat Companion
 * Al amin Physics Platform
 * Features:
 * - Dynamic SVG vector animation (blinking, ear twitch, tail swish, glasses adjust)
 * - Proactive LMS Assistant (course completion, exam review reminders, suggestions)
 * - Celebration Star Shower when scoring well or finishing tests
 * - Interactive sound effects via Web Audio API (zero external assets)
 * - Settings popover to toggle suggestions, sound, and sleep mode
 */

(function() {
    'use strict';

    // Prevent duplicate injection
    if (document.getElementById('quantum-cat-root')) return;

    // Default Preferences
    const STORAGE_KEY = 'quantum_cat_settings';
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

    // Audio Synthesizer via Web Audio API (Purr, Meow, Victory Fanfare)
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
                // Soft dual frequency purr
                const osc = ctx.createOscillator();
                const gain = ctx.createGain();
                osc.type = 'triangle';
                osc.frequency.setValueAtTime(450, now);
                osc.frequency.exponentialRampToValueAtTime(750, now + 0.12);
                osc.frequency.exponentialRampToValueAtTime(520, now + 0.25);
                gain.gain.setValueAtTime(0.08, now);
                gain.gain.exponentialRampToValueAtTime(0.001, now + 0.25);
                osc.connect(gain);
                gain.connect(ctx.destination);
                osc.start(now);
                osc.stop(now + 0.26);
            } else if (type === 'celebrate') {
                // Happy bright victory chime notes (C5, E5, G5, C6)
                const notes = [523.25, 659.25, 783.99, 1046.50];
                notes.forEach((freq, idx) => {
                    const osc = ctx.createOscillator();
                    const gain = ctx.createGain();
                    osc.type = 'sine';
                    osc.frequency.setValueAtTime(freq, now + idx * 0.08);
                    gain.gain.setValueAtTime(0.12, now + idx * 0.08);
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
                osc.frequency.setValueAtTime(800, now);
                osc.frequency.exponentialRampToValueAtTime(1200, now + 0.08);
                gain.gain.setValueAtTime(0.07, now);
                gain.gain.exponentialRampToValueAtTime(0.001, now + 0.09);
                osc.connect(gain);
                gain.connect(ctx.destination);
                osc.start(now);
                osc.stop(now + 0.1);
            }
        } catch (e) {
            console.warn('Audio play error:', e);
        }
    }

    // Smart Suggestion Logic based on User Learning Context
    function getContextualSuggestions() {
        const studentRaw = localStorage.getItem('alamin_active_student_session');
        let student = null;
        try { if (studentRaw) student = JSON.parse(studentRaw); } catch {}

        const suggestions = [];

        if (!student) {
            suggestions.push("হ্যালো সায়েন্টিস্ট! ক্লাসরুমে প্রবেশ করতে উপরের 'লগইন' বাটনে ক্লিক করো। 🚀");
            suggestions.push("বিজ্ঞানকে মুখস্থ নয়, ফিল করতে আল আমিন স্যারের ক্লাসে যুক্ত হও! 💡");
            suggestions.push("সৌরজগত ও কসমিক ফিজিক্সের চমৎকার সিমুলেশনগুলো এক্সপ্লোর করে দেখো! 🪐");
        } else {
            suggestions.push(`স্বাগতম ${student.name}! আজ কি পদার্থবিজ্ঞানের নতুন কোনো টপিক রিভিশন দিয়েছো? 📚`);
            
            // Check chapter exams
            let examResults = {};
            try {
                const rawExam = localStorage.getItem('alamin_student_exam_history') || localStorage.getItem('alamin_chapter_exam_progress');
                if (rawExam) examResults = JSON.parse(rawExam);
            } catch {}

            suggestions.push("তোমার কোর্সের ফ্রি ট্রায়াল পরীক্ষাগুলো কিন্তু একদম উন্মুক্ত! ঝটপট দিয়ে নিজেকে যাচাই করো। ✨");
            suggestions.push("যে অধ্যায়ে দুর্বলতা আছে, তার কনসেপ্ট ক্লাস ও নোটস আবার দেখে নাও। 🎯");
            suggestions.push("মনে রেখো: নিউটনের ২য় সূত্র $F = ma$ থেকেই বল ও ত্বরণের আসল সম্পর্ক শুরু! ⚛️");
            suggestions.push("কোনো প্রশ্নে আটকে গেলে স্যারের ক্লাস লেকচার ও ডাউট সলভিং সাহায্য করবে! 🌟");
        }

        // General physics curiosity tips
        suggestions.push("জানতে কি? আইনস্টাইনের $E = mc^2$ সূত্রে বলা হয়েছে সামান্য ভরকেও বিপুল শক্তিতে রূপান্তর সম্ভব! ⚡");
        suggestions.push("মহাকর্ষ সূত্রের কারণে আমাদের চাঁদ কিন্তু পৃথিবীকে কেন্দ্র করে নিখুঁত কক্ষপথে ঘুরছে! 🌕");

        return suggestions;
    }

    // Create Container Elements
    const root = document.createElement('div');
    root.id = 'quantum-cat-root';
    root.className = 'fixed bottom-4 right-4 z-50 flex flex-col items-end select-none pointer-events-auto font-sans';
    root.style.transformOrigin = 'bottom right';

    // HTML / SVG Template
    root.innerHTML = `
        <style>
            #quantum-cat-container {
                transition: transform 0.25s cubic-bezier(0.34, 1.56, 0.64, 1);
            }
            #quantum-cat-container:hover {
                transform: scale(1.05);
            }
            .cat-ear-left, .cat-ear-right {
                transform-origin: bottom center;
                transition: transform 0.3s ease;
            }
            .cat-tail {
                transform-origin: 30px 85px;
                animation: catTailWiggle 3.5s infinite ease-in-out;
            }
            .cat-pupil {
                transition: transform 0.15s ease, opacity 0.1s ease;
            }
            .cat-beaker-bubbles {
                animation: catBubbleRise 1.8s infinite linear;
            }
            @keyframes catTailWiggle {
                0%, 100% { transform: rotate(0deg); }
                30% { transform: rotate(18deg); }
                70% { transform: rotate(-12deg); }
            }
            @keyframes catBubbleRise {
                0% { transform: translateY(0); opacity: 0; }
                50% { opacity: 0.9; }
                100% { transform: translateY(-16px); opacity: 0; }
            }
            @keyframes catStarPop {
                0% { transform: scale(0) rotate(0deg); opacity: 1; }
                50% { transform: scale(1.3) rotate(90deg); opacity: 0.9; }
                100% { transform: scale(0) translateY(-60px) rotate(180deg); opacity: 0; }
            }
            @keyframes speechFadeIn {
                from { opacity: 0; transform: translateY(8px) scale(0.95); }
                to { opacity: 1; transform: translateY(0) scale(1); }
            }
            .speech-bubble-enter {
                animation: speechFadeIn 0.22s ease-out forwards;
            }
            .celebration-star {
                position: absolute;
                pointer-events: none;
                animation: catStarPop 1.2s forwards ease-out;
            }
        </style>

        <!-- Speech / Suggestion Bubble -->
        <div id="quantum-cat-bubble" class="hidden speech-bubble-enter mb-2 max-w-[240px] sm:max-w-[270px] bg-slate-900/95 text-slate-100 text-xs p-3.5 rounded-2xl rounded-br-xs border border-blue-500/40 shadow-2xl backdrop-blur-md relative">
            <button id="cat-bubble-close" class="absolute -top-1.5 -left-1.5 w-5 h-5 bg-slate-800 text-slate-400 hover:text-white rounded-full flex items-center justify-center text-[10px] border border-slate-700 shadow-sm" title="বন্ধ করুন">✕</button>
            <div class="flex items-start gap-2">
                <span class="text-amber-400 text-sm">💡</span>
                <p id="quantum-cat-message" class="leading-relaxed font-medium">...</p>
            </div>
            <div class="absolute right-6 -bottom-2 w-3.5 h-3.5 bg-slate-900 border-r border-b border-blue-500/40 transform rotate-45"></div>
        </div>

        <!-- Settings Popover -->
        <div id="quantum-cat-settings-popover" class="hidden mb-2 p-3 bg-slate-900/95 border border-slate-700 rounded-2xl shadow-2xl backdrop-blur-md w-56 text-xs text-slate-200">
            <div class="flex items-center justify-between pb-2 mb-2 border-b border-slate-800 font-bold text-amber-400">
                <span class="flex items-center gap-1.5">
                    <i class="fa-solid fa-flask"></i> প্রফেসর ক্যাট সেটিংস
                </span>
                <button id="cat-settings-close" class="text-slate-400 hover:text-white">✕</button>
            </div>
            <div class="space-y-2">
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
            </div>
        </div>

        <!-- Celebration Stars FX Layer -->
        <div id="quantum-cat-stars-fx" class="relative w-0 h-0 pointer-events-none"></div>

        <!-- Cat Button / Body Container -->
        <div class="relative flex items-center gap-1.5">
            <!-- Settings Mini Gear -->
            <button id="cat-gear-btn" class="w-7 h-7 rounded-full bg-slate-900/90 hover:bg-slate-800 text-slate-400 hover:text-amber-400 border border-slate-700/80 shadow-md flex items-center justify-center text-xs transition cursor-pointer" title="প্রফেসর ক্যাট সেটিংস">
                <i class="fa-solid fa-gear"></i>
            </button>

            <!-- Interactive Scientist Cat SVG Character -->
            <div id="quantum-cat-container" class="cursor-pointer relative group" title="প্রফেসর কোয়ান্টাম ক্যাট (ক্লিক করো!)">
                <div class="relative w-20 h-20 sm:w-22 sm:h-22 filter drop-shadow-[0_8px_16px_rgba(37,99,235,0.35)]">
                    <svg viewBox="0 0 100 100" class="w-full h-full">
                        <!-- Tail -->
                        <g class="cat-tail">
                            <path d="M 28 85 Q 12 75 14 62 Q 16 54 22 60 Q 20 70 30 80 Z" fill="#3b82f6" stroke="#1d4ed8" stroke-width="1.5" />
                        </g>

                        <!-- White Scientist Lab Coat Body -->
                        <ellipse cx="50" cy="82" rx="26" ry="17" fill="#ffffff" stroke="#cbd5e1" stroke-width="1.8" />
                        <!-- Lab Coat Lapels and Tie -->
                        <path d="M 44 68 L 47 85 L 50 78 L 53 85 L 56 68 Z" fill="#0284c7" />
                        <!-- Lab Pocket with Mini Pen & Formula E=mc² -->
                        <rect x="58" y="74" width="10" height="7" rx="1.5" fill="#f1f5f9" stroke="#94a3b8" stroke-width="0.8" />
                        <line x1="61" y1="72" x2="61" y2="76" stroke="#ef4444" stroke-width="1.2" />

                        <!-- Cute Paws -->
                        <ellipse cx="34" cy="92" rx="7" ry="5" fill="#60a5fa" stroke="#2563eb" stroke-width="1.2" />
                        <ellipse cx="66" cy="92" rx="7" ry="5" fill="#60a5fa" stroke="#2563eb" stroke-width="1.2" />

                        <!-- Cat Head -->
                        <ellipse cx="50" cy="46" rx="28" ry="24" fill="#3b82f6" stroke="#1d4ed8" stroke-width="2" />
                        
                        <!-- Left Ear with Pink Inner Ear -->
                        <g id="cat-ear-l" class="cat-ear-left">
                            <polygon points="26,30 20,8 40,24" fill="#2563eb" stroke="#1d4ed8" stroke-width="1.8" />
                            <polygon points="27,27 23,13 36,24" fill="#f472b6" />
                        </g>
                        <!-- Right Ear with Pink Inner Ear -->
                        <g id="cat-ear-r" class="cat-ear-right">
                            <polygon points="74,30 80,8 60,24" fill="#2563eb" stroke="#1d4ed8" stroke-width="1.8" />
                            <polygon points="73,27 77,13 64,24" fill="#f472b6" />
                        </g>

                        <!-- Normal Cat Eyes (Left and Right) -->
                        <g id="cat-eyes-normal">
                            <!-- Left Eye -->
                            <ellipse cx="38" cy="44" rx="6.5" ry="7.5" fill="#ffffff" />
                            <circle id="cat-pupil-l" class="cat-pupil" cx="39" cy="44" r="3.8" fill="#0f172a" />
                            <circle cx="41" cy="42" r="1.5" fill="#ffffff" /> <!-- highlight -->

                            <!-- Right Eye -->
                            <ellipse cx="62" cy="44" rx="6.5" ry="7.5" fill="#ffffff" />
                            <circle id="cat-pupil-r" class="cat-pupil" cx="61" cy="44" r="3.8" fill="#0f172a" />
                            <circle cx="63" cy="42" r="1.5" fill="#ffffff" /> <!-- highlight -->
                        </g>

                        <!-- Cheerful / Celebrate Eyes (Hidden by default, shown during happy/celebrate) -->
                        <g id="cat-eyes-happy" class="hidden">
                            <path d="M 32 46 Q 38 38 44 46" fill="none" stroke="#ffffff" stroke-width="3" stroke-linecap="round" />
                            <path d="M 56 46 Q 62 38 68 46" fill="none" stroke="#ffffff" stroke-width="3" stroke-linecap="round" />
                        </g>

                        <!-- Sleeping Eyes (Shown when isSleeping is true) -->
                        <g id="cat-eyes-sleeping" class="hidden">
                            <path d="M 33 45 Q 38 49 43 45" fill="none" stroke="#ffffff" stroke-width="2.5" stroke-linecap="round" />
                            <path d="M 57 45 Q 62 49 67 45" fill="none" stroke="#ffffff" stroke-width="2.5" stroke-linecap="round" />
                        </g>

                        <!-- Scientist Glasses (Iconic Round Goggles with Bridge) -->
                        <g id="cat-glasses">
                            <!-- Left Lens Frame -->
                            <circle cx="38" cy="44" r="9" fill="none" stroke="#fbbf24" stroke-width="2.2" />
                            <line x1="33" y1="40" x2="39" y2="37" stroke="rgba(255,255,255,0.7)" stroke-width="1.2" stroke-linecap="round" />
                            <!-- Right Lens Frame -->
                            <circle cx="62" cy="44" r="9" fill="none" stroke="#fbbf24" stroke-width="2.2" />
                            <line x1="57" y1="40" x2="63" y2="37" stroke="rgba(255,255,255,0.7)" stroke-width="1.2" stroke-linecap="round" />
                            <!-- Bridge -->
                            <path d="M 47 44 Q 50 41 53 44" fill="none" stroke="#fbbf24" stroke-width="2.2" />
                        </g>

                        <!-- Pink Nose & Cute Whiskers -->
                        <polygon points="50,52 47,49 53,49" fill="#f43f5e" />
                        <!-- Whiskers -->
                        <line x1="30" y1="52" x2="16" y2="50" stroke="#93c5fd" stroke-width="1.2" />
                        <line x1="30" y1="55" x2="18" y2="58" stroke="#93c5fd" stroke-width="1.2" />
                        <line x1="70" y1="52" x2="84" y2="50" stroke="#93c5fd" stroke-width="1.2" />
                        <line x1="70" y1="55" x2="82" y2="58" stroke="#93c5fd" stroke-width="1.2" />

                        <!-- Mouth: Normal vs Celebrate -->
                        <path id="cat-mouth-normal" d="M 47 54 Q 50 57 53 54" fill="none" stroke="#0f172a" stroke-width="1.5" stroke-linecap="round" />
                        <path id="cat-mouth-happy" class="hidden" d="M 45 53 Q 50 62 55 53 Z" fill="#ef4444" stroke="#0f172a" stroke-width="1.2" />

                        <!-- Scientist Lab Beaker in Right Hand with Glowing Liquid -->
                        <g transform="translate(68, 62) scale(0.7)">
                            <path d="M 8 0 L 12 0 L 12 6 L 18 18 Q 19 22 15 22 L 5 22 Q 1 22 2 18 L 8 6 Z" fill="none" stroke="#38bdf8" stroke-width="2" />
                            <!-- Glowing Chemical Liquid -->
                            <path d="M 4 16 L 16 16 L 17 19 Q 18 21 15 21 L 5 21 Q 2 21 3 19 Z" fill="#06b6d4" />
                            <!-- Bubbles -->
                            <circle class="cat-beaker-bubbles" cx="10" cy="18" r="1.5" fill="#fef08a" />
                            <circle class="cat-beaker-bubbles" style="animation-delay: 0.6s" cx="13" cy="16" r="1" fill="#fef08a" />
                        </g>

                        <!-- Sleep Zzz badge (when asleep) -->
                        <g id="cat-sleep-indicator" class="hidden">
                            <text x="72" y="24" fill="#38bdf8" font-size="12" font-weight="bold">Z</text>
                            <text x="82" y="16" fill="#38bdf8" font-size="9" font-weight="bold">z</text>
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

    // Close settings on outside click
    document.addEventListener('click', (e) => {
        if (!settingsPopover.contains(e.target) && e.target !== gearBtn) {
            settingsPopover.classList.add('hidden');
        }
    });

    // Interactive Hover & Click Physics
    container.addEventListener('mouseenter', () => {
        if (settings.isSleeping) return;
        earL.style.transform = 'rotate(-12deg)';
        earR.style.transform = 'rotate(12deg)';
        playCatSound('purr');
    });

    container.addEventListener('mouseleave', () => {
        if (settings.isSleeping) return;
        earL.style.transform = 'rotate(0deg)';
        earR.style.transform = 'rotate(0deg)';
    });

    // Eye Tracking on Mouse Move
    document.addEventListener('mousemove', (e) => {
        if (settings.isSleeping) return;
        const rect = container.getBoundingClientRect();
        const catX = rect.left + rect.width / 2;
        const catY = rect.top + rect.height / 2;
        const angle = Math.atan2(e.clientY - catY, e.clientX - catX);
        const dist = Math.min(2.5, Math.hypot(e.clientX - catX, e.clientY - catY) / 100);
        const offsetX = Math.cos(angle) * dist;
        const offsetY = Math.sin(angle) * dist;

        pupilL.setAttribute('cx', 39 + offsetX);
        pupilL.setAttribute('cy', 44 + offsetY);
        pupilR.setAttribute('cx', 61 + offsetX);
        pupilR.setAttribute('cy', 44 + offsetY);
    });

    // Click on Cat: React & Show Suggestion
    container.addEventListener('click', () => {
        if (settings.isSleeping) {
            // Wake up
            settings.isSleeping = false;
            toggleSleep.checked = false;
            saveSettings();
            updateSleepVisuals();
            showSpeech("মিয়াও! ঘুম ভাঙিয়ে দিলে! চলো ফিজিক্স প্র্যাকটিস করি! 🐾");
            return;
        }

        // Jump animation
        container.style.transform = 'translateY(-12px) scale(1.12)';
        setTimeout(() => { container.style.transform = ''; }, 260);

        playCatSound('purr');

        const suggestions = getContextualSuggestions();
        const randomTip = suggestions[Math.floor(Math.random() * suggestions.length)];
        showSpeech(randomTip, 7000);
    });

    // Random Idle Blinking & Ear Twitches
    setInterval(() => {
        if (settings.isSleeping) return;
        // Blink
        eyesNormal.style.opacity = '0';
        setTimeout(() => { eyesNormal.style.opacity = '1'; }, 150);

        // Occasional ear twitch
        if (Math.random() > 0.6) {
            const ear = Math.random() > 0.5 ? earL : earR;
            ear.style.transform = 'rotate(15deg)';
            setTimeout(() => { ear.style.transform = 'rotate(0deg)'; }, 200);
        }
    }, 4000);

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

        // Switch to Happy Eyes & Mouth
        eyesNormal.classList.add('hidden');
        eyesHappy.classList.remove('hidden');
        mouthNormal.classList.add('hidden');
        mouthHappy.classList.remove('hidden');

        // Bouncing victory jump
        let jumps = 0;
        const jumpInterval = setInterval(() => {
            container.style.transform = (jumps % 2 === 0) ? 'translateY(-18px) rotate(-6deg) scale(1.15)' : 'translateY(-18px) rotate(6deg) scale(1.15)';
            jumps++;
            if (jumps > 4) {
                clearInterval(jumpInterval);
                container.style.transform = '';
            }
        }, 180);

        // Spawn colorful star shower
        for (let i = 0; i < 16; i++) {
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
            setTimeout(() => star.remove(), 1400);
        }

        showSpeech(message, 8000);

        // Reset to normal expression after 6 seconds
        setTimeout(() => {
            eyesNormal.classList.remove('hidden');
            eyesHappy.classList.add('hidden');
            mouthNormal.classList.remove('hidden');
            mouthHappy.classList.add('hidden');
        }, 6000);
    }

    // Expose Global API
    window.quantumCat = {
        celebrate: celebrate,
        showSpeech: showSpeech,
        getSettings: () => ({ ...settings }),
        setSettings: (newS) => { Object.assign(settings, newS); saveSettings(); updateSleepVisuals(); }
    };

    // Welcome greeting on first load after 3 seconds
    setTimeout(() => {
        if (!settings.isSleeping && settings.suggestionsEnabled) {
            showSpeech("মিয়াও! আমি প্রফেসর কোয়ান্টাম ক্যাট 🐾 পদার্থবিজ্ঞানের যেকোনো পরামর্শের জন্য আমি প্রস্তুত!", 6000);
        }
    }, 3200);

})();
