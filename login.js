// --- Gatekeeper Translations ---
const gatekeeperTranslations = {
    ar: {
        portal_title: "بوابة الفيزياء التعليمية",
        portal_subtitle: "اكتشف الفيزياء بطريقة لم ترها من قبل",
        cta_text: "ابدأ رحلتك في الفيزياء",
        login_welcome: "مرحباً بك",
        label_username: "اسم الأستاذ",
        btn_signin: "تسجيل الدخول",
        login_hint: "أدخل اسمك الكريم للبدء (لا توجد كلمة مرور)",
        menu_title: "المناهج والفصول التعليمية",
        ch1_title: "الفصل الأول: المتسعات",
        sub_dielectric: "المختبر العام: العازل الكهربائي",
        sub_series: "ربط المتسعات على التوالي",
        sub_parallel: "ربط المتسعات على التوازي",
        sub_faraday: "نشاط فراداي المنهجي",
        sub_polar: "العوازل القطبية",
        sub_nonpolar: "العوازل غير القطبية",
        sub_charge_discharge: "نشاط شحن وتفريغ المتسعة",
        ch2_title: "الفصل الثاني: الحث الكهرومغناطيسي",
        ch3_title: "الفصل الثالث: التيار المتناوب",
        ch4_title: "الفصل الرابع: الموجات الكهرومغناطيسية",
        ch5_title: "الفصل الخامس: الفيزياء الحديثة",
        btn_logout: "تسجيل الخروج",
        toast_dev: "هذا الفصل قيد التطوير والتحضير حالياً!",
        error_name: "يرجى كتابة اسم صحيح (3 أحرف على الأقل)!",
        welcome_toast: "تم تسجيل الدخول بنجاح! أهلاً بك يا أستاذ {name}."
    },
    en: {
        portal_title: "Physics Educational Portal",
        portal_subtitle: "Discover physics in a way you've never seen before",
        cta_text: "Start Your Journey in Physics",
        login_welcome: "Welcome",
        label_username: "Professor's Name",
        btn_signin: "Sign In",
        login_hint: "Enter your name to start (no password required)",
        menu_title: "Curriculum Chapters",
        ch1_title: "Chapter 1: Capacitors",
        sub_dielectric: "General Lab: Dielectric Slab",
        sub_series: "Series Capacitor Connection",
        sub_parallel: "Parallel Capacitor Connection",
        sub_faraday: "Methodological Faraday Activity",
        sub_polar: "Polar Dielectrics",
        sub_nonpolar: "Non-polar Dielectrics",
        sub_charge_discharge: "Charging and Discharging a Capacitor",
        ch2_title: "Chapter 2: Electromagnetic Induction",
        ch3_title: "Chapter 3: Alternating Current",
        ch4_title: "Chapter 4: Electromagnetic Waves",
        ch5_title: "Chapter 5: Modern Physics",
        btn_logout: "Sign Out",
        toast_dev: "This chapter is currently under development!",
        error_name: "Please enter a valid name (at least 3 characters)!",
        welcome_toast: "Logged in successfully! Welcome, Prof. {name}."
    }
};

let currentLang = 'ar';
let isWarping = false;
let warpFactor = 1;

// --- DOM Element References ---
const body = document.body;
const langHudToggle = document.getElementById('lang-hud-toggle');
const langHudText = document.getElementById('lang-hud-text');
const loginFormContainer = document.getElementById('login-form-container');
const menuContainer = document.getElementById('menu-container');
const loginForm = document.getElementById('login-form');
const usernameInput = document.getElementById('username');
const logoutBtn = document.getElementById('logout-btn');
const toastContainer = document.getElementById('toast-container');

const ctaStartBtn = document.getElementById('cta-start-btn');
const landingWelcome = document.getElementById('landing-welcome');
const glassCard = document.getElementById('glass-card');
const einsteinImg = document.getElementById('einstein-img');
const einsteinContainer = document.getElementById('einstein-container');
const equationEmitter = document.getElementById('equation-emitter');
const particlesCanvas = document.getElementById('particles-canvas');

// --- Page Translation Logic ---
function translatePage() {
    const tr = gatekeeperTranslations[currentLang];
    
    // Update elements with data-key
    document.querySelectorAll('[data-key]').forEach(el => {
        const key = el.getAttribute('data-key');
        if (tr[key]) {
            const icon = el.querySelector('i');
            if (icon) {
                el.innerHTML = '';
                el.appendChild(icon);
                el.appendChild(document.createTextNode(' ' + tr[key]));
            } else {
                el.textContent = tr[key];
            }
        }
    });

    // Update placeholders
    if (currentLang === 'ar') {
        usernameInput.placeholder = "أدخل اسمك الكريم هنا...";
        langHudText.textContent = 'English';
    } else {
        usernameInput.placeholder = "Enter your name here...";
        langHudText.textContent = 'العربية';
    }
}

function setLanguage(lang) {
    currentLang = lang;
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
    translatePage();
}

// --- Toggle Language Event ---
langHudToggle.addEventListener('click', () => {
    playSwitchSound();
    const nextLang = currentLang === 'ar' ? 'en' : 'ar';
    setLanguage(nextLang);
});

// --- Switch Click Audio Synthesizer (Web Audio API) ---
function playSwitchSound() {
    try {
        const audioCtx = new (window.AudioContext || window.webkitAudioContext)();
        
        // 1. Contact click
        const osc1 = audioCtx.createOscillator();
        const gain1 = audioCtx.createGain();
        osc1.type = 'triangle';
        osc1.frequency.setValueAtTime(800, audioCtx.currentTime);
        osc1.frequency.exponentialRampToValueAtTime(100, audioCtx.currentTime + 0.04);
        
        gain1.gain.setValueAtTime(0.04, audioCtx.currentTime);
        gain1.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 0.04);
        
        osc1.connect(gain1);
        gain1.connect(audioCtx.destination);
        osc1.start();
        osc1.stop(audioCtx.currentTime + 0.04);
        
        // 2. Relay thud
        const osc2 = audioCtx.createOscillator();
        const gain2 = audioCtx.createGain();
        osc2.type = 'sine';
        osc2.frequency.setValueAtTime(130, audioCtx.currentTime);
        osc2.frequency.exponentialRampToValueAtTime(40, audioCtx.currentTime + 0.08);
        
        gain2.gain.setValueAtTime(0.10, audioCtx.currentTime);
        gain2.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 0.08);
        
        osc2.connect(gain2);
        gain2.connect(audioCtx.destination);
        osc2.start();
        osc2.stop(audioCtx.currentTime + 0.08);
    } catch (e) {
        console.warn("Switch sound blocked or unsupported:", e);
    }
}

// --- Dynamic Particle Background (Canvas) ---
function initBackgroundParticles() {
    if (!particlesCanvas) return;
    const ctx = particlesCanvas.getContext('2d');
    let w, h;

    function resize() {
        w = particlesCanvas.width = window.innerWidth;
        h = particlesCanvas.height = window.innerHeight;
    }
    resize();
    window.addEventListener('resize', resize);

    const count = 80;
    const list = [];
    
    // Galactic colors
    const colors = ['#00f0ff', '#d8b4fe', '#a78bfa', '#ffffff'];

    for (let i = 0; i < count; i++) {
        list.push({
            x: Math.random() * w,
            y: Math.random() * h,
            size: Math.random() * 1.8 + 0.4,
            speedX: (Math.random() - 0.5) * 0.25,
            speedY: -Math.random() * 0.15 - 0.05,
            alpha: Math.random() * 0.55 + 0.15,
            color: colors[Math.floor(Math.random() * colors.length)]
        });
    }

    function render() {
        ctx.clearRect(0, 0, w, h);
        
        // Stardust speeds accelerate during warp speed transition
        const speedMultiplier = isWarping ? 25 * warpFactor : 1;

        for (let i = 0; i < count; i++) {
            const p = list[i];
            
            p.x += p.speedX * speedMultiplier;
            p.y += p.speedY * speedMultiplier;

            // Loop off-screen dust
            if (p.y < 0) {
                p.y = h;
                p.x = Math.random() * w;
            }
            if (p.x < 0) p.x = w;
            if (p.x > w) p.x = 0;

            ctx.beginPath();
            if (isWarping) {
                // Stretched vector line showing fast space warp velocity
                ctx.moveTo(p.x, p.y);
                ctx.lineTo(p.x + p.speedX * speedMultiplier * 1.5, p.y + p.speedY * speedMultiplier * 1.5);
                ctx.strokeStyle = p.color;
                ctx.lineWidth = p.size * 0.7;
                ctx.globalAlpha = p.alpha * 0.8;
                ctx.stroke();
            } else {
                ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
                ctx.fillStyle = p.color;
                ctx.globalAlpha = p.alpha;
                ctx.fill();
            }
        }
        ctx.globalAlpha = 1;
        requestAnimationFrame(render);
    }
    render();
}

// --- Interactive Mouse Parallax Engine ---
function initParallax() {
    let mouseX = 0;
    let mouseY = 0;

    window.addEventListener('mousemove', (e) => {
        if (isWarping) return; // Disable parallax during warp navigation

        // Normalized coordinates from -0.5 to 0.5
        mouseX = (e.clientX / window.innerWidth) - 0.5;
        mouseY = (e.clientY / window.innerHeight) - 0.5;

        // Animate parallax layers with different factors
        gsap.to(".stars-bg-1", { x: mouseX * 12, y: mouseY * 12, duration: 1, ease: "power2.out" });
        gsap.to(".stars-bg-2", { x: mouseX * 22, y: mouseY * 22, duration: 1, ease: "power2.out" });
        gsap.to(".nebula-bg", { x: mouseX * 6, y: mouseY * 6, duration: 1.2, ease: "power2.out" });
        
        // Midground (Einstein)
        gsap.to("#einstein-container", { 
            x: mouseX * 25, 
            y: mouseY * 25, 
            duration: 1, 
            ease: "power2.out" 
        });

        // Einstein Eye Tracking
        const eyes = document.querySelectorAll('.einstein-eye');
        eyes.forEach(eye => {
            const pupil = eye.querySelector('.pupil');
            if (!pupil) return;
            
            const rect = eye.getBoundingClientRect();
            const eyeX = rect.left + rect.width / 2;
            const eyeY = rect.top + rect.height / 2;
            
            const dx = e.clientX - eyeX;
            const dy = e.clientY - eyeY;
            
            const angle = Math.atan2(dy, dx);
            const dist = Math.hypot(dx, dy);
            
            // Calculate max offset based on container dimensions
            const maxOffsetX = rect.width * 0.22;
            const maxOffsetY = rect.height * 0.22;
            
            // Limit distance influence (max strength at 180px away)
            const strength = Math.min(1, dist / 180);
            const tx = Math.cos(angle) * maxOffsetX * strength;
            const ty = Math.sin(angle) * maxOffsetY * strength;
            
            gsap.to(pupil, {
                x: tx,
                y: ty,
                duration: 0.1,
                ease: "power1.out"
            });
        });

        // Opposite parallax for the Astronaut graphic (3D depth pop!)
        gsap.to("#astronaut-img", { 
            x: mouseX * -35, 
            y: mouseY * -20, 
            duration: 1.4, 
            ease: "power3.out" 
        });

        // Foreground elements
        gsap.to("#landing-welcome", { x: mouseX * 8, y: mouseY * 8, duration: 1, ease: "power2.out" });
        
        // Tilt the login card relative to mouse coordinates
        gsap.to("#glass-card", { 
            x: mouseX * 8, 
            y: mouseY * 8, 
            rotateY: mouseX * 7, 
            rotateX: -mouseY * 7, 
            transformPerspective: 1000,
            duration: 1, 
            ease: "power2.out" 
        });
    });
}

// --- Floating Physics Formulas Engine ---
const physicsEquations = [
    'E = mc²', 'F = ma', 'λ = h/p', 'iℏ ∂Ψ/∂t = ĤΨ', '∇ × B = μ₀J', 
    'PV = nRT', 'Δx · Δp ≥ ℏ/2', 'Fₑ = kₑ q₁q₂/r²', 'C = Q/V',
    '∮ E · dA = Q/ε₀', 'τ = r × F', 'ΔV = W/q', 'E = hν', 
    'R_μν - 1/2 R g_μν = 8πG/c⁴ T_μν', 'P = IV', 'F = -k x'
];

let isTabActive = true;
document.addEventListener('visibilitychange', () => {
    isTabActive = !document.hidden;
});

function spawnFloatingEquation(forced = false) {
    if (!isTabActive && !forced) return;
    if (isWarping) return; // Stop spawning formulas during warp transition
    if (!equationEmitter) return;

    // Get position of Einstein's hand
    const rect = equationEmitter.getBoundingClientRect();
    const startX = rect.left + (window.pageXOffset || document.documentElement.scrollLeft);
    const startY = rect.top + (window.pageYOffset || document.documentElement.scrollTop);

    const el = document.createElement('div');
    el.className = 'floating-eq text-[10px] md:text-xs lg:text-sm font-semibold select-none';
    el.innerText = physicsEquations[Math.floor(Math.random() * physicsEquations.length)];

    el.style.left = `${startX}px`;
    el.style.top = `${startY}px`;
    el.style.opacity = '0';
    el.style.transform = 'scale(0.5)';

    document.body.appendChild(el);

    const driftX = (Math.random() - 0.4) * 180 - 90; // Float outwards/leftwards
    const driftY = -Math.random() * 200 - 80;        // Float upwards
    const spin = (Math.random() - 0.5) * 50;

    gsap.timeline({
        onComplete: () => el.remove()
    })
    .to(el, {
        opacity: Math.random() * 0.5 + 0.35,
        scale: Math.random() * 0.3 + 0.8,
        duration: 0.8,
        ease: "power2.out"
    }, 0)
    .to(el, {
        x: driftX,
        y: driftY,
        rotation: spin,
        duration: Math.random() * 3 + 2.5,
        ease: "sine.out"
    }, 0)
    .to(el, {
        opacity: 0,
        scale: 0.6,
        duration: 1.2,
        ease: "power2.in"
    }, "-=1.2");
}

// Emitting equations timeline loop
function startEquationEmitterLoop() {
    setInterval(() => {
        spawnFloatingEquation(false);
    }, 1600);
}

// Einstein Hand Hover Trigger
if (einsteinImg) {
    einsteinImg.addEventListener('mouseenter', () => {
        if (isWarping) return;
        // Emit rapid physical equation particles
        for (let i = 0; i < 5; i++) {
            setTimeout(() => spawnFloatingEquation(true), i * 140);
        }
        // Expand the magical neon aura around hand
        gsap.to("#hand-glow", { 
            scale: 2, 
            opacity: 0.5, 
            backgroundColor: "rgba(0, 240, 255, 0.2)",
            duration: 0.3, 
            yoyo: true, 
            repeat: 1 
        });
    });
}

// --- CTA Start Button Transition ---
if (ctaStartBtn) {
    ctaStartBtn.addEventListener('click', () => {
        playSwitchSound();

        // Slide/Fade welcome titles and astronaut
        gsap.timeline()
            .to("#landing-welcome", {
                opacity: 0,
                y: -30,
                scale: 0.96,
                duration: 0.5,
                ease: "power2.inOut",
                onComplete: () => {
                    landingWelcome.classList.add('hidden');
                    
                    // Show glass login card
                    glassCard.classList.remove('hidden');
                    
                    // Animate the glass card in
                    gsap.fromTo(glassCard,
                        { opacity: 0, scale: 0.94, y: 30 },
                        { opacity: 1, scale: 1, y: 0, duration: 0.65, ease: "back.out(1.1)" }
                    );
                }
            });
    });
}

// --- Login Form Submission ---
loginForm.addEventListener('submit', (e) => {
    e.preventDefault();
    
    const professorName = usernameInput.value.trim();
    const tr = gatekeeperTranslations[currentLang];
    
    if (professorName.length < 3) {
        showToast(tr.error_name, 'warning');
        return;
    }
    
    usernameInput.value = '';
    
    // Persist login session locally
    localStorage.setItem('username', professorName);
    
    const welcomeMsg = tr.welcome_toast.replace('{name}', professorName);
    showToast(welcomeMsg, 'success');
    
    // Successful login transition
    gsap.timeline()
        .to(loginFormContainer, {
            opacity: 0,
            scale: 0.94,
            duration: 0.35,
            ease: "power2.inOut",
            onComplete: () => {
                loginFormContainer.classList.remove('active');
                loginFormContainer.classList.add('hidden');
                
                menuContainer.classList.remove('hidden');
                menuContainer.classList.add('active');
                gsap.fromTo(menuContainer, 
                    { opacity: 0, scale: 0.96 },
                    { opacity: 1, scale: 1, duration: 0.45, ease: "power2.out" }
                );
            }
        });
});

// --- Logout Action ---
logoutBtn.addEventListener('click', () => {
    playSwitchSound();
    
    // Clear persisted session state
    localStorage.removeItem('username');
    
    gsap.timeline()
        .to(menuContainer, {
            opacity: 0,
            scale: 0.94,
            duration: 0.35,
            ease: "power2.inOut",
            onComplete: () => {
                menuContainer.classList.remove('active');
                menuContainer.classList.add('hidden');
                
                loginFormContainer.classList.remove('hidden');
                loginFormContainer.classList.add('active');
                gsap.fromTo(loginFormContainer, 
                    { opacity: 0, scale: 0.96 },
                    { opacity: 1, scale: 1, duration: 0.45, ease: "power2.out" }
                );
            }
        });
});

// --- Toast Alerts Selector ---
function showToast(message, type = 'info') {
    const toast = document.createElement('div');
    toast.className = 'toast';
    
    const iconClass = type === 'success' ? 'fa-solid fa-circle-check' : 
                      type === 'warning' ? 'fa-solid fa-triangle-exclamation' : 
                      'fa-solid fa-hourglass-start';
                      
    toast.innerHTML = `<i class="${iconClass}"></i> <span>${message}</span>`;
    toastContainer.appendChild(toast);
    
    setTimeout(() => {
        toast.classList.add('show');
    }, 15);
    
    setTimeout(() => {
        toast.classList.remove('show');
        setTimeout(() => toast.remove(), 350);
    }, 3200);
}

// Accordion menu selectors
const chapter1 = document.getElementById('chapter-1');
if (chapter1) {
    chapter1.addEventListener('click', (e) => {
        if (!e.target.closest('.chapter-submenu')) {
            chapter1.classList.toggle('active');
        }
    });
}

document.querySelectorAll('[data-under-dev="true"]').forEach(item => {
    item.addEventListener('click', () => {
        const tr = gatekeeperTranslations[currentLang];
        showToast(tr.toast_dev, 'info');
    });
});

// --- Warp Navigation click listener for sub-menu items ---
function setupWarpNavigation() {
    // Select all operational simulator links
    document.querySelectorAll('.chapter-submenu a').forEach(link => {
        link.addEventListener('click', (e) => {
            e.preventDefault();
            const targetUrl = link.getAttribute('href');
            
            // Activate warp animation flag
            isWarping = true;
            playSwitchSound(); // Switch feedback sound
            
            const tl = gsap.timeline({
                onComplete: () => {
                    // Navigate after animation wraps
                    window.location.href = targetUrl;
                }
            });
            
            // 1. Accelerate warp Factor
            tl.to({val: 1}, {
                val: 2.2,
                duration: 0.9,
                onUpdate: function() {
                    warpFactor = this.targets()[0].val;
                },
                ease: "power2.in"
            }, 0);
            
            // 2. Zoom Space Backgrounds
            tl.to([".stars-bg-1", ".stars-bg-2", ".nebula-bg"], {
                scale: 2.5,
                opacity: 0,
                filter: "blur(10px)",
                duration: 0.9,
                ease: "power2.in"
            }, 0);
            
            // 3. Fade, scale and blur UI headers/panels
            tl.to(["header", "#einstein-container", "#glass-card"], {
                opacity: 0,
                scale: 0.85,
                filter: "blur(15px)",
                duration: 0.8,
                ease: "power2.in"
            }, 0);
        });
    });
}

// --- Physics Particles Splash Explosion ---
function spawnLoaderPhysicsParticles() {
    const container = document.getElementById('loader-physics-container');
    if (!container) return;

    const symbols = [
        'λ', 'Ψ', 'Φ', 'E=mc²', 'F=ma', 'h', 'Ω', 'ΔV', 'π', 'σ', 
        'Δx·Δp≥ℏ/2', 'C=Q/V', 'E', 'B', 'k', 'μ', 'ε', 'θ', '∞'
    ];
    const colors = [
        'rgba(0, 240, 255, 0.85)',   // Neon Cyan
        'rgba(139, 92, 246, 0.85)',  // Neon Purple
        'rgba(59, 130, 246, 0.85)',   // Blue
        'rgba(168, 85, 247, 0.85)'    // Light Purple
    ];

    const particleCount = 45;

    for (let i = 0; i < particleCount; i++) {
        const p = document.createElement('div');
        p.className = 'absolute select-none pointer-events-none font-bold text-center';
        
        const type = Math.floor(Math.random() * 3);
        const color = colors[Math.floor(Math.random() * colors.length)];
        
        if (type === 0) {
            const size = Math.random() * 12 + 6;
            p.style.width = '0px';
            p.style.height = '0px';
            p.style.borderStyle = 'solid';
            p.style.borderWidth = `0 ${size/2}px ${size}px ${size/2}px`;
            p.style.borderColor = `transparent transparent ${color} transparent`;
            p.style.filter = `drop-shadow(0 0 8px ${color})`;
        } else if (type === 1) {
            p.innerText = symbols[Math.floor(Math.random() * symbols.length)];
            p.style.color = '#ffffff';
            p.style.fontSize = `${Math.random() * 10 + 10}px`;
            p.style.fontFamily = "'Outfit', 'Tajawal', sans-serif";
            p.style.textShadow = `0 0 8px ${color}, 0 0 16px ${color}`;
        } else {
            const size = Math.random() * 7 + 3;
            p.style.width = `${size}px`;
            p.style.height = `${size}px`;
            p.style.backgroundColor = '#ffffff';
            p.style.borderRadius = '50%';
            p.style.boxShadow = `0 0 8px ${color}, 0 0 16px ${color}`;
        }

        p.style.left = '50%';
        p.style.top = '50%';
        p.style.transform = 'translate(-50%, -50%) scale(0)';
        p.style.opacity = '1';
        container.appendChild(p);

        const angle = Math.random() * Math.PI * 2;
        const radius = Math.random() * 240 + 80;
        const xDist = Math.cos(angle) * radius;
        const yDist = Math.sin(angle) * radius;
        
        const tl = gsap.timeline();
        
        tl.to(p, {
            x: xDist,
            y: yDist,
            rotation: Math.random() * 720 - 360,
            scale: 1.25,
            duration: Math.random() * 0.7 + 0.6,
            ease: "power4.out"
        }, 0);

        tl.to(p, {
            x: xDist + Math.cos(angle) * 40 + (Math.random() - 0.5) * 30,
            y: yDist + Math.sin(angle) * 40 + (Math.random() - 0.5) * 30,
            opacity: 0,
            scale: 0.5,
            rotation: '+=60',
            duration: Math.random() * 1.5 + 1.2,
            ease: "sine.inOut"
        }, "-=0.3");
    }
}

// --- Staggered Page Entrance Animation ---
function playEntranceAnimations() {
    const tl = gsap.timeline({ defaults: { ease: "power3.out", duration: 1.2 } });
    
    // Make sure layers are visible before animating
    gsap.set(["#einstein-container", "#landing-welcome"], { opacity: 0 });
    
    // Header drop down
    tl.fromTo("header", 
        { y: -50, opacity: 0 }, 
        { y: 0, opacity: 1, duration: 1 }
    );
    
    // Einstein slide-in from left
    tl.fromTo("#einstein-container", 
        { x: -70, opacity: 0 }, 
        { x: 0, opacity: 1, pointerEvents: "auto" },
        "-=0.7"
    );
    
    // Welcome titles slide-in from bottom
    tl.fromTo("#landing-welcome", 
        { y: 50, opacity: 0 }, 
        { y: 0, opacity: 1, pointerEvents: "auto" },
        "-=0.9"
    );
}

// --- Loader Splash Screen Timeline ---
function runSplashLoader() {
    const tl = gsap.timeline({
        onComplete: () => {
            const loader = document.getElementById('loader-splash');
            const shield = document.getElementById('loader-shield');
            const orbits = document.getElementById('loader-orbits');
            const letters = document.querySelectorAll('.elite-assembly .letter');
            const subtitle = document.querySelector('#loader-splash p');

            if (loader) {
                const exitTl = gsap.timeline({
                    onComplete: () => loader.remove()
                });

                exitTl.to(letters, {
                    y: 50,
                    opacity: 0,
                    scale: 0.7,
                    stagger: 0.04,
                    duration: 0.45,
                    ease: "power2.in"
                }, 0);

                exitTl.to(subtitle, {
                    y: 20,
                    opacity: 0,
                    duration: 0.35,
                    ease: "power2.in"
                }, 0);

                exitTl.to([shield, orbits], {
                    scale: 2.3,
                    opacity: 0,
                    filter: "blur(12px)",
                    duration: 0.75,
                    ease: "power3.inOut"
                }, 0.05);

                exitTl.to(loader, {
                    opacity: 0,
                    scale: 1.08,
                    duration: 0.75,
                    ease: "power3.inOut"
                }, 0.05);

                playEntranceAnimations();
            } else {
                playEntranceAnimations();
            }
        }
    });

    // Initial setup
    gsap.set("#loader-shield", { opacity: 0, scale: 0.25, rotation: -90 });
    gsap.set("#loader-orbits", { opacity: 0, scale: 0.5 });
    gsap.set(".elite-assembly .letter", { opacity: 0, y: 35, scale: 0.3 });
    gsap.set("#loader-splash p", { opacity: 0, y: 15 });

    // Shield spins in
    tl.to("#loader-shield", {
        opacity: 1,
        scale: 1.15,
        rotation: 0,
        duration: 0.9,
        ease: "back.out(1.4)"
    }, 0.2);

    // Orbits scale and spawn explosion
    tl.to("#loader-orbits", {
        opacity: 1,
        scale: 1,
        duration: 0.8,
        ease: "power2.out",
        onStart: () => spawnLoaderPhysicsParticles()
    }, 0.45);

    // Settle shield
    tl.to("#loader-shield", {
        scale: 1,
        duration: 0.4,
        ease: "power2.out"
    }, 1.1);

    // E-L-I-T-E staggered drop-in
    tl.to(".elite-assembly .letter", {
        opacity: 1,
        y: 0,
        scale: 1,
        duration: 0.65,
        stagger: 0.10,
        ease: "power3.out"
    }, 0.7);

    // Subtitle fade in
    tl.to("#loader-splash p", {
        opacity: 1,
        y: 0,
        duration: 0.5,
        ease: "power2.out"
    }, 1.4);

    // Ensure total animation reaches 3.0 seconds
    const duration = tl.duration();
    if (duration < 3.0) {
        tl.to({}, { duration: 3.0 - duration });
    }
}

// --- Initialize Launch Setup ---
function checkInitialState() {
    setLanguage('ar');
    window.loginInitialized = true;

    const urlParams = new URLSearchParams(window.location.search);
    const showMenu = urlParams.get('showMenu') === 'true';
    const savedUser = localStorage.getItem('username');

    if (showMenu) {
        if (!savedUser) {
            localStorage.setItem('username', 'أستاذ');
        }
        // Skip splash screen immediately
        const loader = document.getElementById('loader-splash');
        if (loader) loader.remove();

        // Switch to chapters menu layout
        loginFormContainer.classList.remove('active');
        loginFormContainer.classList.add('hidden');
        menuContainer.classList.remove('hidden');
        menuContainer.classList.add('active');

        // Render directly with smooth GSAP slide-in
        gsap.set(["#einstein-container", "#glass-card"], { opacity: 0 });
        
        const tl = gsap.timeline({ defaults: { ease: "power3.out", duration: 1.1 } });
        tl.fromTo("header", { y: -50, opacity: 0 }, { y: 0, opacity: 1 });
        tl.fromTo("#einstein-container", { x: -60, opacity: 0 }, { x: 0, opacity: 1, pointerEvents: "auto" }, "-=0.6");
        tl.fromTo("#glass-card", { y: 40, opacity: 0, scale: 0.95 }, { y: 0, opacity: 1, scale: 1, pointerEvents: "auto" }, "-=0.7");
    } else {
        // Trigger normal splash loader on page load
        window.addEventListener('load', () => {
            runSplashLoader();
        });
    }
}

checkInitialState();
initBackgroundParticles();
initParallax();
startEquationEmitterLoop();
setupWarpNavigation();
