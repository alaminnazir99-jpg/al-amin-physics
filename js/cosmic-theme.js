/**
 * Cosmic Galaxy & Solar System Interactive Experience
 * Al amin Physics Platform
 * 
 * Features:
 * - 60fps Interactive HTML5 Canvas (Hardware accelerated)
 * - 3 Switchable Cosmic Modes: Solar System, Galaxy Spiral, Quantum Atom
 * - Real-time Newton Gravitation on Cursor/Touch
 * - Supernova Shockwave Particle Bursts on Click
 * - Orbiting Earth + Moon & Saturn with Ring System
 * - Shooting Meteors with trailing ion glow
 * - WCAG 2.2.2 Reduced Motion & Accessible Pause/Play controls
 */

(function() {
    'use strict';

    const canvas = document.getElementById('cosmic-hero-canvas');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Configuration & State
    let width = 0;
    let height = 0;
    let animId = null;
    let isPaused = false;
    let currentMode = 'solar'; // 'solar', 'galaxy', 'atom'
    let gravityEnabled = true;

    // Check user's OS prefers-reduced-motion
    const mediaReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (mediaReducedMotion.matches) isPaused = true;

    // Mouse & Touch Tracking
    const pointer = {
        x: -9999,
        y: -9999,
        active: false,
        radius: 140,
        pullStrength: 0.18
    };

    // Cosmic Objects
    let stars = [];
    let planets = [];
    let meteors = [];
    let shockwaves = [];
    let supernovaParticles = [];

    // Resize Handler
    function resize() {
        const parent = canvas.parentElement;
        width = canvas.width = parent ? parent.offsetWidth : window.innerWidth;
        height = canvas.height = parent ? parent.offsetHeight : 650;
        initStars();
        initPlanets();
    }
    window.addEventListener('resize', resize);

    // Stars Initialization
    function initStars() {
        stars = [];
        const count = Math.min(180, Math.floor((width * height) / 4500));
        for (let i = 0; i < count; i++) {
            stars.push({
                x: Math.random() * width,
                y: Math.random() * height,
                baseX: 0,
                baseY: 0,
                vx: (Math.random() - 0.5) * 0.15,
                vy: (Math.random() - 0.5) * 0.15,
                radius: Math.random() * 1.6 + 0.4,
                alpha: Math.random() * 0.7 + 0.3,
                twinkleSpeed: 0.015 + Math.random() * 0.03,
                color: ['#60a5fa', '#38bdf8', '#fef08a', '#ffffff', '#c084fc'][Math.floor(Math.random() * 5)]
            });
            stars[i].baseX = stars[i].x;
            stars[i].baseY = stars[i].y;
        }
    }

    // Planets Configuration (Relative Orbits around Central Focus)
    function initPlanets() {
        const cx = width > 1024 ? width * 0.72 : width * 0.5;
        const cy = height * 0.48;

        planets = [
            // Mercury
            { name: 'বুধ', r: 42, size: 3.2, color: '#f59e0b', speed: 0.032, angle: 0.2 },
            // Venus
            { name: 'শুক্র', r: 70, size: 4.8, color: '#fbbf24', speed: 0.022, angle: 1.8 },
            // Earth + Moon
            { name: 'পৃথিবী', r: 105, size: 5.6, color: '#38bdf8', speed: 0.016, angle: 3.5, hasMoon: true, moonAngle: 0 },
            // Mars
            { name: 'মঙ্গল', r: 145, size: 4.2, color: '#ef4444', speed: 0.012, angle: 4.9 },
            // Jupiter
            { name: 'বৃহস্পতি', r: 195, size: 9.5, color: '#fb923c', speed: 0.008, angle: 0.9, bands: true },
            // Saturn with Rings
            { name: 'শনি', r: 250, size: 8.2, color: '#fde047', speed: 0.0055, angle: 2.4, hasRing: true }
        ];
    }

    // Pointer Event Listeners
    canvas.addEventListener('mousemove', (e) => {
        const rect = canvas.getBoundingClientRect();
        pointer.x = e.clientX - rect.left;
        pointer.y = e.clientY - rect.top;
        pointer.active = true;
    });

    canvas.addEventListener('mouseleave', () => {
        pointer.active = false;
        pointer.x = -9999;
        pointer.y = -9999;
    });

    canvas.addEventListener('touchstart', (e) => {
        if (e.touches.length > 0) {
            const rect = canvas.getBoundingClientRect();
            pointer.x = e.touches[0].clientX - rect.left;
            pointer.y = e.touches[0].clientY - rect.top;
            pointer.active = true;
        }
    }, { passive: true });

    canvas.addEventListener('touchmove', (e) => {
        if (e.touches.length > 0) {
            const rect = canvas.getBoundingClientRect();
            pointer.x = e.touches[0].clientX - rect.left;
            pointer.y = e.touches[0].clientY - rect.top;
        }
    }, { passive: true });

    canvas.addEventListener('touchend', () => {
        pointer.active = false;
    });

    // Click / Tap creates Supernova Burst
    canvas.addEventListener('click', (e) => {
        const rect = canvas.getBoundingClientRect();
        const clickX = e.clientX - rect.left;
        const clickY = e.clientY - rect.top;
        spawnSupernova(clickX, clickY);
    });

    function spawnSupernova(x, y) {
        // Shockwave ring
        shockwaves.push({ x, y, r: 2, maxR: 90, opacity: 0.9 });

        // Radiant Particles
        const colors = ['#38bdf8', '#818cf8', '#fde047', '#34d399', '#ffffff'];
        for (let i = 0; i < 32; i++) {
            const angle = (Math.PI * 2 / 32) * i + (Math.random() - 0.5) * 0.4;
            const speed = 1.5 + Math.random() * 4.2;
            supernovaParticles.push({
                x, y,
                vx: Math.cos(angle) * speed,
                vy: Math.sin(angle) * speed,
                r: Math.random() * 2.5 + 1.2,
                alpha: 1,
                color: colors[Math.floor(Math.random() * colors.length)],
                life: 1
            });
        }
    }

    // Shooting Meteors
    function spawnMeteor() {
        if (meteors.length >= 3) return;
        meteors.push({
            x: Math.random() * width * 0.8,
            y: Math.random() * height * 0.3,
            len: 80 + Math.random() * 60,
            speed: 9 + Math.random() * 6,
            angle: Math.PI / 4 + (Math.random() - 0.5) * 0.2,
            alpha: 1,
            color: '#38bdf8'
        });
    }
    setInterval(() => {
        if (!isPaused && Math.random() > 0.35) spawnMeteor();
    }, 4500);

    // Main Animation Loop
    function render() {
        if (isPaused) {
            animId = requestAnimationFrame(render);
            return;
        }

        ctx.clearRect(0, 0, width, height);

        const cx = width > 1024 ? width * 0.72 : width * 0.5;
        const cy = height * 0.48;

        // 1. Draw Starfield with Gravitational Lensing
        renderStars();

        // 2. Draw Meteors
        renderMeteors();

        // 3. Draw Celestial Mode
        if (currentMode === 'solar') {
            renderSolarSystem(cx, cy);
        } else if (currentMode === 'galaxy') {
            renderGalaxySpiral(cx, cy);
        } else if (currentMode === 'atom') {
            renderBohrAtom(cx, cy);
        }

        // 4. Render Supernova Bursts & Shockwaves
        renderSupernovas();

        // 5. Draw Cursor Gravity Field Indicator
        if (pointer.active && gravityEnabled) {
            ctx.save();
            ctx.beginPath();
            ctx.arc(pointer.x, pointer.y, pointer.radius * 0.6, 0, Math.PI * 2);
            ctx.strokeStyle = 'rgba(56, 189, 248, 0.15)';
            ctx.setLineDash([4, 4]);
            ctx.stroke();
            ctx.restore();
        }

        animId = requestAnimationFrame(render);
    }

    function renderStars() {
        for (let i = 0; i < stars.length; i++) {
            const s = stars[i];

            // Gravitational Pull from Cursor
            if (pointer.active && gravityEnabled) {
                const dx = pointer.x - s.x;
                const dy = pointer.y - s.y;
                const dist = Math.hypot(dx, dy);
                if (dist < pointer.radius && dist > 5) {
                    const force = (1 - dist / pointer.radius) * pointer.pullStrength;
                    s.vx += (dx / dist) * force;
                    s.vy += (dy / dist) * force;
                }
            }

            // Apply velocity with damping
            s.x += s.vx;
            s.y += s.vy;
            s.vx *= 0.94;
            s.vy *= 0.94;

            // Wrap around edges
            if (s.x < 0) s.x = width;
            if (s.x > width) s.x = 0;
            if (s.y < 0) s.y = height;
            if (s.y > height) s.y = 0;

            // Twinkle
            s.alpha += s.twinkleSpeed;
            if (s.alpha > 0.95 || s.alpha < 0.25) s.twinkleSpeed = -s.twinkleSpeed;

            ctx.beginPath();
            ctx.arc(s.x, s.y, s.radius, 0, Math.PI * 2);
            ctx.fillStyle = s.color;
            ctx.globalAlpha = Math.max(0, Math.min(1, s.alpha));
            ctx.fill();
        }
        ctx.globalAlpha = 1;
    }

    function renderMeteors() {
        for (let i = meteors.length - 1; i >= 0; i--) {
            const m = meteors[i];
            m.x += Math.cos(m.angle) * m.speed;
            m.y += Math.sin(m.angle) * m.speed;
            m.alpha -= 0.015;

            const tailX = m.x - Math.cos(m.angle) * m.len;
            const tailY = m.y - Math.sin(m.angle) * m.len;

            const grad = ctx.createLinearGradient(m.x, m.y, tailX, tailY);
            grad.addColorStop(0, 'rgba(255, 255, 255, ' + m.alpha + ')');
            grad.addColorStop(0.3, 'rgba(56, 189, 248, ' + (m.alpha * 0.8) + ')');
            grad.addColorStop(1, 'rgba(56, 189, 248, 0)');

            ctx.save();
            ctx.beginPath();
            ctx.moveTo(m.x, m.y);
            ctx.lineTo(tailX, tailY);
            ctx.strokeStyle = grad;
            ctx.lineWidth = 2.2;
            ctx.stroke();
            ctx.restore();

            if (m.alpha <= 0 || m.x > width || m.y > height) {
                meteors.splice(i, 1);
            }
        }
    }

    function renderSolarSystem(cx, cy) {
        // Central Sun
        ctx.save();
        const sunGlow = ctx.createRadialGradient(cx, cy, 5, cx, cy, 45);
        sunGlow.addColorStop(0, '#fef08a');
        sunGlow.addColorStop(0.3, '#f59e0b');
        sunGlow.addColorStop(0.7, 'rgba(245, 158, 11, 0.25)');
        sunGlow.addColorStop(1, 'rgba(245, 158, 11, 0)');
        ctx.fillStyle = sunGlow;
        ctx.beginPath();
        ctx.arc(cx, cy, 45, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(cx, cy, 14, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();

        // Orbit Rings & Planets
        for (let i = 0; i < planets.length; i++) {
            const p = planets[i];

            // Orbit Path
            ctx.save();
            ctx.beginPath();
            ctx.arc(cx, cy, p.r, 0, Math.PI * 2);
            ctx.strokeStyle = 'rgba(56, 189, 248, 0.12)';
            ctx.lineWidth = 1;
            ctx.setLineDash([2, 5]);
            ctx.stroke();
            ctx.restore();

            // Planet Position
            p.angle += p.speed;
            const px = cx + Math.cos(p.angle) * p.r;
            const py = cy + Math.sin(p.angle) * p.r;

            // Saturn Rings
            if (p.hasRing) {
                ctx.save();
                ctx.beginPath();
                ctx.ellipse(px, py, p.size * 2.2, p.size * 0.8, Math.PI / 6, 0, Math.PI * 2);
                ctx.strokeStyle = 'rgba(253, 224, 71, 0.65)';
                ctx.lineWidth = 2;
                ctx.stroke();
                ctx.restore();
            }

            // Planet Sphere
            ctx.save();
            ctx.beginPath();
            ctx.arc(px, py, p.size, 0, Math.PI * 2);
            ctx.fillStyle = p.color;
            ctx.shadowColor = p.color;
            ctx.shadowBlur = 8;
            ctx.fill();
            ctx.restore();

            // Orbiting Moon (Earth)
            if (p.hasMoon) {
                p.moonAngle += 0.08;
                const mx = px + Math.cos(p.moonAngle) * 11;
                const my = py + Math.sin(p.moonAngle) * 11;
                ctx.beginPath();
                ctx.arc(mx, my, 1.6, 0, Math.PI * 2);
                ctx.fillStyle = '#ffffff';
                ctx.fill();
            }
        }
    }

    function renderGalaxySpiral(cx, cy) {
        ctx.save();
        const time = Date.now() * 0.0004;
        const arms = 3;
        const particlesPerArm = 55;

        for (let a = 0; a < arms; a++) {
            const armOffset = (Math.PI * 2 / arms) * a;
            for (let i = 1; i < particlesPerArm; i++) {
                const dist = i * 4.2;
                const angle = armOffset + (i * 0.12) + time;
                const px = cx + Math.cos(angle) * dist;
                const py = cy + Math.sin(angle) * dist * 0.65; // tilted perspective

                const alpha = (1 - i / particlesPerArm) * 0.85;
                ctx.beginPath();
                ctx.arc(px, py, (i % 3 === 0 ? 2 : 1.2), 0, Math.PI * 2);
                ctx.fillStyle = (i % 2 === 0) ? '#38bdf8' : '#a855f7';
                ctx.globalAlpha = alpha;
                ctx.fill();
            }
        }

        // Galactic Core Glow
        const coreGlow = ctx.createRadialGradient(cx, cy, 2, cx, cy, 38);
        coreGlow.addColorStop(0, '#ffffff');
        coreGlow.addColorStop(0.3, '#38bdf8');
        coreGlow.addColorStop(0.7, '#6366f1');
        coreGlow.addColorStop(1, 'transparent');
        ctx.fillStyle = coreGlow;
        ctx.beginPath();
        ctx.arc(cx, cy, 38, 0, Math.PI * 2);
        ctx.globalAlpha = 0.8;
        ctx.fill();
        ctx.restore();
    }

    function renderBohrAtom(cx, cy) {
        ctx.save();
        const time = Date.now() * 0.0015;

        // Atomic Nucleus (Protons & Neutrons)
        ctx.beginPath();
        ctx.arc(cx, cy, 12, 0, Math.PI * 2);
        ctx.fillStyle = '#ef4444';
        ctx.shadowColor = '#ef4444';
        ctx.shadowBlur = 12;
        ctx.fill();

        // 3 Elliptical Electron Orbitals
        const orbitalRadii = [60, 110, 160];
        const tilts = [0, Math.PI / 3, -Math.PI / 3];

        for (let i = 0; i < orbitalRadii.length; i++) {
            const r = orbitalRadii[i];
            const tilt = tilts[i];

            ctx.save();
            ctx.translate(cx, cy);
            ctx.rotate(tilt);
            ctx.beginPath();
            ctx.ellipse(0, 0, r, r * 0.42, 0, 0, Math.PI * 2);
            ctx.strokeStyle = 'rgba(56, 189, 248, 0.35)';
            ctx.lineWidth = 1.2;
            ctx.stroke();

            // Orbiting Electron
            const eAngle = time * (1.8 / (i + 1));
            const ex = Math.cos(eAngle) * r;
            const ey = Math.sin(eAngle) * r * 0.42;

            ctx.beginPath();
            ctx.arc(ex, ey, 3.5, 0, Math.PI * 2);
            ctx.fillStyle = '#38bdf8';
            ctx.shadowColor = '#38bdf8';
            ctx.shadowBlur = 10;
            ctx.fill();
            ctx.restore();
        }
        ctx.restore();
    }

    function renderSupernovas() {
        // Shockwaves
        for (let i = shockwaves.length - 1; i >= 0; i--) {
            const sw = shockwaves[i];
            sw.r += 3.5;
            sw.opacity -= 0.035;

            ctx.save();
            ctx.beginPath();
            ctx.arc(sw.x, sw.y, sw.r, 0, Math.PI * 2);
            ctx.strokeStyle = 'rgba(56, 189, 248, ' + Math.max(0, sw.opacity) + ')';
            ctx.lineWidth = 2.5;
            ctx.stroke();
            ctx.restore();

            if (sw.opacity <= 0 || sw.r >= sw.maxR) {
                shockwaves.splice(i, 1);
            }
        }

        // Particles
        for (let i = supernovaParticles.length - 1; i >= 0; i--) {
            const p = supernovaParticles[i];
            p.x += p.vx;
            p.y += p.vy;
            p.vx *= 0.96;
            p.vy *= 0.96;
            p.alpha -= 0.022;

            ctx.save();
            ctx.beginPath();
            ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
            ctx.fillStyle = p.color;
            ctx.globalAlpha = Math.max(0, p.alpha);
            ctx.shadowColor = p.color;
            ctx.shadowBlur = 6;
            ctx.fill();
            ctx.restore();

            if (p.alpha <= 0) supernovaParticles.splice(i, 1);
        }
        ctx.globalAlpha = 1;
    }

    // Public API for Controls
    window.cosmicHero = {
        setMode: function(mode) {
            currentMode = mode;
        },
        toggleGravity: function() {
            gravityEnabled = !gravityEnabled;
            return gravityEnabled;
        },
        togglePause: function() {
            isPaused = !isPaused;
            return isPaused;
        },
        spawnBurst: function(x, y) {
            spawnSupernova(x || width / 2, y || height / 2);
        }
    };

    // Initialize
    resize();
    render();

})();
