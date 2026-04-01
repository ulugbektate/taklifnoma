/* ============================================
   WEDDING INVITATION — Premium Script
   GSAP ScrollTrigger + Interactive Gift
   ============================================ */

document.addEventListener('DOMContentLoaded', () => {

    let currentLang = 'uz';
    let isPlaying = false;
    let attendance = 'yes';

    // ============================
    // ============================
    // Language Switching (2 langs)
    // ============================
    function switchLang(lang) {
        if (lang === currentLang) return;
        currentLang = lang;
        document.querySelectorAll('.lang-btn').forEach(b =>
            b.classList.toggle('active', b.getAttribute('data-lang') === lang)
        );
        document.querySelectorAll('[data-uz][data-ru]').forEach(el => {
            const txt = el.getAttribute(`data-${lang}`);
            if (!txt) return;
            if (el.tagName === 'INPUT' || el.tagName === 'TEXTAREA') el.placeholder = txt;
            else el.textContent = txt;
        });
        document.documentElement.lang = lang;
    }

    document.querySelectorAll('.lang-btn').forEach(btn =>
        btn.addEventListener('click', () => switchLang(btn.getAttribute('data-lang')))
    );

    // ============================
    // Envelope Intro & Music Prompt
    // ============================
    const introScreen = document.getElementById('introScreen');
    const invitation = document.getElementById('invitation');
    const topBar = document.getElementById('topBar');

    const musicPrompt = document.getElementById('musicPrompt');
    const btnMusicYes = document.getElementById('btnMusicYes');
    const btnMusicNo = document.getElementById('btnMusicNo');

    const envelopeWrapper = document.getElementById('envelopeWrapper');
    const envelopeFlap = document.getElementById('envelopeFlap');
    const envelopeLetter = document.getElementById('envelopeLetter');
    const introHint = document.getElementById('introHint');

    document.body.style.overflow = 'hidden';

    function openEnvelope(playMusic) {
        // Hide prompt
        musicPrompt.style.opacity = '0';
        musicPrompt.style.pointerEvents = 'none';
        if (introHint) introHint.style.opacity = '0';

        // Start music if yes
        if (playMusic) {
            const bgMusic = document.getElementById('bgMusic');
            if (bgMusic) {
                isPlaying = true;
                const mt2 = document.getElementById('musicToggle2');
                if (mt2) mt2.classList.add('playing');
                bgMusic.play().catch(e => console.log('Music blocked:', e));
                bgMusic.volume = 0;
                gsap.to(bgMusic, { volume: 1, duration: 2 });
            }
        }

        // 1. Open Flap
        envelopeFlap.style.transform = 'rotateX(180deg)';
        
        // 2. Slide letter up after flap opens
        setTimeout(() => {
            envelopeFlap.style.zIndex = '1';
            envelopeLetter.style.transform = 'translateY(-140px)';
        }, 500);

        // 3. Zoom into letter and reveal invitation
        setTimeout(() => {
            introScreen.classList.add('unlocked');
            invitation.classList.add('open');
            document.body.style.overflow = '';
            setTimeout(() => {
                topBar.classList.add('visible');
                introScreen.style.display = 'none';
                initGSAP();
            }, 600);
        }, 1500);
    }

    btnMusicYes.addEventListener('click', () => openEnvelope(true));
    btnMusicNo.addEventListener('click', () => openEnvelope(false));

    // ============================
    // GSAP Scroll Animations
    // ============================
    function initGSAP() {
        gsap.registerPlugin(ScrollTrigger);

        // Staggered fade + rise 12px
        const allEls = document.querySelectorAll('.gsap-el');
        allEls.forEach((el, idx) => {
            gsap.to(el, {
                opacity: 1, y: 0, duration: 0.9,
                ease: 'power2.out',
                scrollTrigger: { trigger: el, start: 'top 90%', toggleActions: 'play none none none' }
            });
        });

        // Couple names — special stagger
        document.querySelectorAll('.gsap-name').forEach((el, i) => {
            gsap.to(el, {
                opacity: 1, y: 0, duration: 1.1, delay: i * 0.25,
                ease: 'power3.out',
                scrollTrigger: { trigger: el, start: 'top 88%', toggleActions: 'play none none none' }
            });
        });
    }

    // ============================
    // Canvas Particles (subtle gold)
    // ============================
    const canvas = document.getElementById('particleCanvas');
    const ctx = canvas.getContext('2d');
    let particles = [];

    function resizeCanvas() { canvas.width = window.innerWidth; canvas.height = window.innerHeight; }
    resizeCanvas();
    window.addEventListener('resize', resizeCanvas);

    class Particle {
        constructor() { this.reset(); }
        reset() {
            this.x = Math.random() * canvas.width;
            this.y = canvas.height + 5;
            this.size = Math.random() * 2 + 0.5;
            this.speedY = -(Math.random() * 0.3 + 0.08);
            this.speedX = (Math.random() - 0.5) * 0.15;
            this.opacity = Math.random() * 0.3 + 0.05;
            this.fade = Math.random() * 0.0015 + 0.0004;
            this.wobble = Math.random() * Math.PI * 2;
            this.wobbleSpd = Math.random() * 0.012 + 0.004;
        }
        update() {
            this.y += this.speedY;
            this.wobble += this.wobbleSpd;
            this.x += this.speedX + Math.sin(this.wobble) * 0.15;
            this.opacity -= this.fade;
            if (this.opacity <= 0 || this.y < -10) this.reset();
        }
        draw() {
            ctx.save();
            ctx.globalAlpha = this.opacity;
            ctx.fillStyle = '#B8A07A';
            ctx.beginPath();
            ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
            ctx.fill();
            ctx.restore();
        }
    }

    for (let i = 0; i < 15; i++) {
        const p = new Particle();
        p.y = Math.random() * canvas.height;
        particles.push(p);
    }

    (function loop() {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        particles.forEach(p => { p.update(); p.draw(); });
        requestAnimationFrame(loop);
    })();

    // ============================
    // Countdown
    // ============================
    const weddingDate = new Date('2026-04-16T06:00:00+05:00');

    function updateCD() {
        const diff = weddingDate - new Date();
        if (diff <= 0) return;
        flip('cdD', Math.floor(diff / 86400000));
        flip('cdH', Math.floor((diff % 86400000) / 3600000));
        flip('cdM', Math.floor((diff % 3600000) / 60000));
        flip('cdS', Math.floor((diff % 60000) / 1000));
    }
    function flip(id, val) {
        const el = document.getElementById(id);
        if (!el) return;
        const s = String(val).padStart(2, '0');
        if (el.textContent !== s) {
            el.style.transform = 'translateY(-3px) scale(1.04)';
            el.textContent = s;
            setTimeout(() => { el.style.transform = ''; }, 280);
        }
    }
    updateCD();
    setInterval(updateCD, 1000);

    // ============================
    // Map Deep Links
    // ============================
    const yandexLink = document.getElementById('yandexNav');
    const googleLink = document.getElementById('googleNav');
    if (!/Android|iPhone|iPad/i.test(navigator.userAgent)) {
        yandexLink.href = 'https://yandex.uz/maps/?text=Rohat+ziyofat+saroyi+Tashkent&z=16';
        googleLink.href = 'https://www.google.com/maps/dir/?api=1&destination=41.311081,69.279737';
    }

    // ============================
    // Interactive Gift Card Copy
    // ============================
    const cardZone = document.getElementById('cardCopyZone');
    const cardHint = document.getElementById('cardHint');
    const cardCopied = document.getElementById('cardCopied');
    const cardRipple = document.getElementById('cardRipple');
    const CARD_NUMBER = '8600123456789012';

    cardZone.addEventListener('click', (e) => {
        // Ripple from click position
        const rect = cardZone.getBoundingClientRect();
        cardRipple.style.left = (e.clientX - rect.left - 100) + 'px';
        cardRipple.style.top = (e.clientY - rect.top - 100) + 'px';
        cardRipple.classList.remove('active');
        void cardRipple.offsetWidth; // force reflow
        cardRipple.classList.add('active');

        // Copy
        navigator.clipboard.writeText(CARD_NUMBER).then(onCopied).catch(() => {
            const ta = document.createElement('textarea');
            ta.value = CARD_NUMBER;
            document.body.appendChild(ta);
            ta.select();
            document.execCommand('copy');
            ta.remove();
            onCopied();
        });
    });

    function onCopied() {
        cardCopied.classList.add('show');
        cardHint.style.display = 'none';

        // Haptic-like scale pulse
        cardZone.style.borderColor = '#5BA67C';
        cardZone.style.borderStyle = 'solid';
        cardZone.style.background = 'rgba(91,166,124,0.04)';

        setTimeout(() => {
            cardCopied.classList.remove('show');
            cardHint.style.display = '';
            cardZone.style.borderColor = '';
            cardZone.style.borderStyle = '';
            cardZone.style.background = '';
        }, 2500);
    }

    // ============================
    // RSVP
    // ============================
    const attYes = document.getElementById('attYes');
    const attNo = document.getElementById('attNo');
    attYes.addEventListener('click', () => { attendance = 'yes'; attYes.classList.add('active'); attNo.classList.remove('active'); });
    attNo.addEventListener('click', () => { attendance = 'no'; attNo.classList.add('active'); attYes.classList.remove('active'); });

    const rsvpForm = document.getElementById('rsvpForm');
    const rsvpDone = document.getElementById('rsvpDone');
    const submitBtn = document.getElementById('submitBtn');

    rsvpForm.addEventListener('submit', (e) => {
        e.preventDefault();
        submitBtn.disabled = true;
        submitBtn.style.opacity = '0.6';
        const sp = submitBtn.querySelector('span');
        if (sp) sp.textContent = { uz: 'YUBORILMOQDA...', ru: 'ОТПРАВЛЯЕТСЯ...', en: 'SENDING...' }[currentLang];

        setTimeout(() => {
            console.log('RSVP:', {
                name: document.getElementById('rName').value,
                phone: document.getElementById('rPhone').value,
                guests: document.getElementById('rGuests').value,
                attendance,
                wish: document.getElementById('rWish').value,
                lang: currentLang
            });
            rsvpForm.style.display = 'none';
            rsvpDone.classList.add('show');
            spawnConfetti();
        }, 1100);
    });

    // ============================
    // Confetti
    // ============================
    function spawnConfetti() {
        const colors = ['#B8A07A', '#D4C5A9', '#C9524A', '#5BA67C'];
        for (let i = 0; i < 40; i++) {
            const c = document.createElement('div');
            const sz = Math.random() * 8 + 3;
            c.style.cssText = `position:fixed;width:${sz}px;height:${sz}px;background:${colors[Math.floor(Math.random()*colors.length)]};left:${Math.random()*100}%;top:-8px;border-radius:${Math.random()>0.5?'50%':'2px'};z-index:9999;pointer-events:none;opacity:0;animation:confetti ${Math.random()*2+1.5}s ease-in ${Math.random()*0.4}s forwards;`;
            document.body.appendChild(c);
            setTimeout(() => c.remove(), 4000);
        }
        if (!document.getElementById('confCSS')) {
            const s = document.createElement('style');
            s.id = 'confCSS';
            s.textContent = `@keyframes confetti{0%{transform:translateY(0) rotate(0deg);opacity:1}100%{transform:translateY(100vh) rotate(720deg);opacity:0}}`;
            document.head.appendChild(s);
        }
    }

    // ============================
    // Music Toggles (synced)
    // ============================
    const mt1 = document.getElementById('musicToggle');
    const mt2 = document.getElementById('musicToggle2');
    const bgMusic = document.getElementById('bgMusic');

    function toggleMusic(e) {
        if (e) {
            e.stopPropagation();
            e.preventDefault();
        }
        isPlaying = !isPlaying;
        [mt1, mt2].forEach(b => { if (b) b.classList.toggle('playing', isPlaying); });

        if (bgMusic) {
            if (isPlaying) {
                bgMusic.play().catch(err => console.log('Music play blocked:', err));
                bgMusic.volume = 0;
                gsap.to(bgMusic, { volume: 1, duration: 2 });
            } else {
                gsap.to(bgMusic, { volume: 0, duration: 1.5, onComplete: () => { bgMusic.pause(); bgMusic.currentTime = 0; } });
            }
        }
    }
    if (mt1) mt1.addEventListener('click', toggleMusic);
    if (mt2) mt2.addEventListener('click', toggleMusic);

});
