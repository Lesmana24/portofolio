document.addEventListener('DOMContentLoaded', function() {

    const htmlElement = document.documentElement;

    // --- LANGUAGE SWITCHER / i18n INITIALIZATION ---
    let currentLang = localStorage.getItem('portfolio-lang') || 'id';
    const langBtns = document.querySelectorAll('.lang-btn');

    function getNestedTranslation(obj, path) {
        if (!obj || !path) return null;
        return path.split('.').reduce((acc, part) => (acc && acc[part] !== undefined) ? acc[part] : null, obj);
    }

    function setLanguage(lang) {
        if (typeof translations === 'undefined' || !translations[lang]) return;
        currentLang = lang;
        htmlElement.setAttribute('lang', lang);
        localStorage.setItem('portfolio-lang', lang);

        const dict = translations[lang];

        // 1. Document Title & Meta Description
        if (dict.meta) {
            if (dict.meta.title) document.title = dict.meta.title;
            const metaDesc = document.querySelector('meta[name="description"]');
            if (metaDesc && dict.meta.description) metaDesc.setAttribute('content', dict.meta.description);
        }

        // 2. data-i18n (plain text)
        document.querySelectorAll('[data-i18n]').forEach(el => {
            const key = el.getAttribute('data-i18n');
            const val = getNestedTranslation(dict, key);
            if (val !== null && val !== undefined) {
                el.textContent = val;
            }
        });

        // 3. data-i18n-html (HTML content)
        document.querySelectorAll('[data-i18n-html]').forEach(el => {
            const key = el.getAttribute('data-i18n-html');
            const val = getNestedTranslation(dict, key);
            if (val !== null && val !== undefined) {
                el.innerHTML = val;
            }
        });

        // 4. data-i18n-placeholder (input placeholders)
        document.querySelectorAll('[data-i18n-placeholder]').forEach(el => {
            const key = el.getAttribute('data-i18n-placeholder');
            const val = getNestedTranslation(dict, key);
            if (val !== null && val !== undefined) {
                el.setAttribute('placeholder', val);
            }
        });

        // 5. data-i18n-title (tooltip titles)
        document.querySelectorAll('[data-i18n-title]').forEach(el => {
            const key = el.getAttribute('data-i18n-title');
            const val = getNestedTranslation(dict, key);
            if (val !== null && val !== undefined) {
                el.setAttribute('title', val);
            }
        });

        // 6. data-i18n-aria (accessibility labels)
        document.querySelectorAll('[data-i18n-aria]').forEach(el => {
            const key = el.getAttribute('data-i18n-aria');
            const val = getNestedTranslation(dict, key);
            if (val !== null && val !== undefined) {
                el.setAttribute('aria-label', val);
            }
        });

        // 7. data-i18n-alt (image alts)
        document.querySelectorAll('[data-i18n-alt]').forEach(el => {
            const key = el.getAttribute('data-i18n-alt');
            const val = getNestedTranslation(dict, key);
            if (val !== null && val !== undefined) {
                el.setAttribute('alt', val);
            }
        });

        // 8. Update language switcher buttons active status
        langBtns.forEach(btn => {
            if (btn.getAttribute('data-lang') === lang) {
                btn.classList.add('active');
            } else {
                btn.classList.remove('active');
            }
        });

        // 9. Update theme toggle title with current language
        const currentTheme = htmlElement.getAttribute('data-theme') || 'dark';
        updateThemeIcon(currentTheme);

        // 10. Update accordion toggle buttons text according to open state
        document.querySelectorAll('.expand-toggle-btn').forEach(btn => {
            const accordion = btn.closest('.story-accordion');
            const details = accordion ? accordion.querySelector('.story-details') : null;
            if (details && details.classList.contains('is-open')) {
                btn.textContent = dict.portfolio.btn_expand_less;
            } else {
                btn.textContent = dict.portfolio.btn_expand_more;
            }
        });

        // 11. Refresh project filter/search index if active
        if (typeof filterProjects === 'function') {
            filterProjects();
        }
    }

    // Language switcher click events
    langBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            const targetLang = btn.getAttribute('data-lang');
            if (targetLang && targetLang !== currentLang) {
                setLanguage(targetLang);
            }
        });
    });

    // 1. --- THEME SWITCHER (DARK / LIGHT MODE) ---
    const themeToggleBtn = document.getElementById('theme-toggle');

    // Check saved theme or default to dark
    const savedTheme = localStorage.getItem('portfolio-theme') || 'dark';
    htmlElement.setAttribute('data-theme', savedTheme);
    updateThemeIcon(savedTheme);
    updateGithubWidgetsTheme(savedTheme);

    if (themeToggleBtn) {
        themeToggleBtn.addEventListener('click', () => {
            const currentTheme = htmlElement.getAttribute('data-theme');
            const newTheme = currentTheme === 'dark' ? 'light' : 'dark';
            
            htmlElement.setAttribute('data-theme', newTheme);
            localStorage.setItem('portfolio-theme', newTheme);
            updateThemeIcon(newTheme);
            updateGithubWidgetsTheme(newTheme);
        });
    }

    function updateThemeIcon(theme) {
        if (!themeToggleBtn) return;
        const icon = themeToggleBtn.querySelector('i');
        const navDict = (typeof translations !== 'undefined' && translations[currentLang]) ? translations[currentLang].nav : null;
        if (theme === 'dark') {
            icon.className = 'fas fa-sun';
            themeToggleBtn.setAttribute('title', navDict ? navDict.theme_light : 'Ubah ke Mode Terang');
        } else {
            icon.className = 'fas fa-moon';
            themeToggleBtn.setAttribute('title', navDict ? navDict.theme_dark : 'Ubah ke Mode Gelap');
        }
    }

    function updateGithubWidgetsTheme(theme) {
        const streakImg = document.getElementById('github-streak-img');

        if (streakImg) {
            if (theme === 'dark') {
                streakImg.src = 'https://streak-stats-lake.vercel.app/?user=Lesmana24&theme=highcontrast&hide_border=true&timezone=Asia/Jakarta';
            } else {
                streakImg.src = 'https://streak-stats-lake.vercel.app/?user=Lesmana24&theme=default&hide_border=true&timezone=Asia/Jakarta';
            }
        }
    }

    // 2. --- MOBILE HAMBURGER MENU ---
    const menuToggle = document.getElementById('mobile-menu');
    const navLinksContainer = document.querySelector('.nav-links');

    if (menuToggle && navLinksContainer) {
        menuToggle.addEventListener('click', () => {
            navLinksContainer.classList.toggle('active');
            const icon = menuToggle.querySelector('i');
            if (navLinksContainer.classList.contains('active')) {
                icon.className = 'fas fa-times';
            } else {
                icon.className = 'fas fa-bars';
            }
        });
    }

    // Close mobile nav when clicking nav links
    const navLinks = document.querySelectorAll('.nav-link');
    navLinks.forEach(link => {
        link.addEventListener('click', () => {
            if (navLinksContainer && navLinksContainer.classList.contains('active')) {
                navLinksContainer.classList.remove('active');
                if (menuToggle) {
                    const icon = menuToggle.querySelector('i');
                    icon.className = 'fas fa-bars';
                }
            }
        });
    });

    // 3. --- PORTFOLIO CATEGORY FILTERING, SEARCH & HORIZONTAL SCROLL ---
    const filterButtons = document.querySelectorAll('.filter-btn');
    const projectCards = document.querySelectorAll('.project-card');
    const portfolioGrid = document.getElementById('portfolio-grid');
    const scrollLeftBtn = document.getElementById('scroll-left-btn');
    const scrollRightBtn = document.getElementById('scroll-right-btn');
    const searchInput = document.getElementById('portfolio-search-input');
    const clearSearchBtn = document.getElementById('clear-search-btn');
    const noProjectsFound = document.getElementById('no-projects-found');
    const resetSearchBtn = document.getElementById('reset-search-btn');

    let activeFilterValue = 'all';
    let searchQuery = '';

    function filterProjects() {
        let visibleCount = 0;

        projectCards.forEach(card => {
            const cardCategory = card.getAttribute('data-category');
            const cardTitle = card.querySelector('.project-title')?.textContent.toLowerCase() || '';
            const cardTech = Array.from(card.querySelectorAll('.tech-tag')).map(t => t.textContent.toLowerCase()).join(' ');
            const cardStory = card.querySelector('.story-accordion')?.textContent.toLowerCase() || '';
            const cardBadge = card.querySelector('.project-badge')?.textContent.toLowerCase() || '';

            const matchesCategory = activeFilterValue === 'all' || 
                                    cardCategory === activeFilterValue || 
                                    (cardCategory && cardCategory.split(' ').includes(activeFilterValue));
            
            const fullContent = `${cardTitle} ${cardTech} ${cardStory} ${cardBadge}`;
            const matchesSearch = searchQuery === '' || fullContent.includes(searchQuery.toLowerCase());

            if (matchesCategory && matchesSearch) {
                card.classList.remove('hidden');
                card.style.opacity = '1';
                visibleCount++;
            } else {
                card.classList.add('hidden');
                card.style.opacity = '0';
            }
        });

        // Toggle Empty State UI
        if (noProjectsFound) {
            if (visibleCount === 0) {
                noProjectsFound.classList.remove('hidden');
                if (portfolioGrid) portfolioGrid.classList.add('hidden');
            } else {
                noProjectsFound.classList.add('hidden');
                if (portfolioGrid) portfolioGrid.classList.remove('hidden');
            }
        }

        // Reset scroll position to beginning
        if (portfolioGrid) {
            portfolioGrid.scrollTo({ left: 0, behavior: 'smooth' });
        }
    }

    // Initialize Language on page load
    setLanguage(currentLang);

    // Category Filter Buttons Click
    filterButtons.forEach(btn => {
        btn.addEventListener('click', () => {
            // Avoid resetting active class if reset-search-btn is clicked
            if (btn.id === 'reset-search-btn') return;
            filterButtons.forEach(b => {
                if (b.id !== 'reset-search-btn') b.classList.remove('active');
            });
            btn.classList.add('active');

            activeFilterValue = btn.getAttribute('data-filter');
            filterProjects();
        });
    });

    // Real-Time Search Input
    if (searchInput) {
        searchInput.addEventListener('input', (e) => {
            searchQuery = e.target.value.trim();
            if (clearSearchBtn) {
                if (searchQuery.length > 0) {
                    clearSearchBtn.classList.remove('hidden');
                } else {
                    clearSearchBtn.classList.add('hidden');
                }
            }
            filterProjects();
        });
    }

    // Clear Search Input Button
    if (clearSearchBtn) {
        clearSearchBtn.addEventListener('click', () => {
            if (searchInput) {
                searchInput.value = '';
                searchQuery = '';
                clearSearchBtn.classList.add('hidden');
                filterProjects();
                searchInput.focus();
            }
        });
    }

    // Reset Search Button in Empty State
    if (resetSearchBtn) {
        resetSearchBtn.addEventListener('click', () => {
            if (searchInput) searchInput.value = '';
            searchQuery = '';
            activeFilterValue = 'all';
            if (clearSearchBtn) clearSearchBtn.classList.add('hidden');
            filterButtons.forEach(b => {
                if (b.getAttribute('data-filter') === 'all') b.classList.add('active');
                else if (b.id !== 'reset-search-btn') b.classList.remove('active');
            });
            filterProjects();
        });
    }

    // Horizontal Scroll Navigation Buttons
    if (scrollLeftBtn && portfolioGrid) {
        scrollLeftBtn.addEventListener('click', () => {
            portfolioGrid.scrollBy({ left: -400, behavior: 'smooth' });
        });
    }

    if (scrollRightBtn && portfolioGrid) {
        scrollRightBtn.addEventListener('click', () => {
            portfolioGrid.scrollBy({ left: 400, behavior: 'smooth' });
        });
    }

    // 4. --- PROJECT STORY EXPAND / COLLAPSE TOGGLE ---
    const expandToggleBtns = document.querySelectorAll('.expand-toggle-btn');
    expandToggleBtns.forEach(btn => {
        btn.addEventListener('click', function() {
            const accordion = this.closest('.story-accordion');
            if (!accordion) return;

            const details = accordion.querySelector('.story-details');
            if (!details) return;

            const dict = (typeof translations !== 'undefined' && translations[currentLang]) ? translations[currentLang].portfolio : null;
            const moreText = dict ? dict.btn_expand_more : '▼ Baca Selengkapnya';
            const lessText = dict ? dict.btn_expand_less : '▲ Sembunyikan Detail';

            if (details.classList.contains('is-open')) {
                details.classList.remove('is-open');
                this.textContent = moreText;
            } else {
                details.classList.add('is-open');
                this.textContent = lessText;
            }
        });
    });

    // 5. --- COPY EMAIL WITH TOAST ---
    const copyEmailCard = document.getElementById('copy-email-card');
    const toast = document.getElementById('toast');
    const toastMessage = document.getElementById('toast-message');

    if (copyEmailCard) {
        copyEmailCard.addEventListener('click', () => {
            const email = 'lesmanaadhik@gmail.com';
            const dict = (typeof translations !== 'undefined' && translations[currentLang]) ? translations[currentLang].contact : null;
            const successMsg = dict ? dict.toast_success : 'Email berhasil disalin ke clipboard!';
            const fallbackMsg = dict ? dict.toast_fallback : 'Email: lesmanaadhik@gmail.com';

            if (navigator.clipboard && navigator.clipboard.writeText) {
                navigator.clipboard.writeText(email).then(() => {
                    showToast(successMsg);
                }).catch(() => {
                    showToast(fallbackMsg);
                });
            } else {
                showToast(fallbackMsg);
            }
        });
    }

    function showToast(msg) {
        if (!toast) return;
        if (toastMessage) toastMessage.textContent = msg;
        toast.classList.add('show');
        setTimeout(() => {
            toast.classList.remove('show');
        }, 3000);
    }

    // 6. --- SCROLL SPY & BACK TO TOP BUTTON (rAF-Throttled & Passive) ---
    const sections = Array.from(document.querySelectorAll('section[id]'));
    const backToTopBtn = document.getElementById('back-to-top');
    const sectionNavMap = sections.map(sec => ({
        el: sec,
        id: sec.getAttribute('id'),
        navLink: document.querySelector(`.nav-link[href*='${sec.getAttribute('id')}']`)
    }));

    let sectionMetrics = [];
    function updateSectionMetrics() {
        sectionMetrics = sectionNavMap.map(item => ({
            ...item,
            top: item.el.offsetTop - 120,
            bottom: item.el.offsetTop - 120 + item.el.offsetHeight
        }));
    }
    updateSectionMetrics();
    window.addEventListener('resize', updateSectionMetrics, { passive: true });

    let lastActiveSectionId = null;
    let lastBackToTopVisible = false;
    let scrollSpyTicking = false;

    window.addEventListener('scroll', () => {
        if (scrollSpyTicking) return;
        scrollSpyTicking = true;
        requestAnimationFrame(() => {
            const scrollY = window.pageYOffset;

            for (let i = 0; i < sectionMetrics.length; i++) {
                const item = sectionMetrics[i];
                if (item.navLink && scrollY > item.top && scrollY <= item.bottom) {
                    if (lastActiveSectionId !== item.id) {
                        lastActiveSectionId = item.id;
                        navLinks.forEach(l => l.classList.remove('active'));
                        item.navLink.classList.add('active');
                    }
                    break;
                }
            }

            if (backToTopBtn) {
                const shouldShow = scrollY > 400;
                if (shouldShow !== lastBackToTopVisible) {
                    lastBackToTopVisible = shouldShow;
                    backToTopBtn.classList.toggle('show', shouldShow);
                }
            }
            scrollSpyTicking = false;
        });
    }, { passive: true });

    if (backToTopBtn) {
        backToTopBtn.addEventListener('click', () => {
            window.scrollTo({ top: 0, behavior: 'smooth' });
        });
    }

    // 7. --- UPDATE FOOTER YEAR ---
    const currentYearSpan = document.getElementById('current-year');
    if (currentYearSpan) {
        currentYearSpan.textContent = new Date().getFullYear();
    }

    // 8. --- MULTI-TIERED LIVING TELEMETRY CANVAS ENGINE ---
    const canvas = document.getElementById('bg-canvas');
    if (canvas) {
        const ctx = canvas.getContext('2d');
        let width = 0;
        let height = 0;
        let particles = [];
        let beacons = [];
        let telemetryPulses = [];
        let techGlyphs = [];
        let shockwaves = [];
        let mouse = { x: null, y: null, radius: 150 };
        let animationFrameId = null;
        let isTabActive = true;

        const glyphTokens = ['< / >', '{ }', 'λ', '01', 'IoT', 'AI', '0x', '++', '=>', '::'];

        function resizeCanvas() {
            width = canvas.width = window.innerWidth;
            height = canvas.height = window.innerHeight;
            initEngine();
        }

        window.addEventListener('resize', () => {
            clearTimeout(window._resizeTimer);
            window._resizeTimer = setTimeout(resizeCanvas, 150);
        });

        window.addEventListener('mousemove', (e) => {
            mouse.x = e.clientX;
            mouse.y = e.clientY;
        }, { passive: true });

        window.addEventListener('mouseleave', () => {
            mouse.x = null;
            mouse.y = null;
        });

        // Click / Touch Shockwave interaction
        window.addEventListener('click', (e) => {
            // Ignore clicks on buttons/links to preserve click feel
            if (e.target.closest('button, a, input, select, textarea')) return;
            spawnShockwave(e.clientX, e.clientY);
        });

        function spawnShockwave(x, y) {
            shockwaves.push({
                x,
                y,
                radius: 4,
                maxRadius: Math.min(width * 0.2, 160),
                alpha: 0.45
            });
        }

        // Pause animation when tab is inactive to save battery & CPU
        document.addEventListener('visibilitychange', () => {
            isTabActive = !document.hidden;
            if (isTabActive) {
                animateCanvas();
            } else if (animationFrameId) {
                cancelAnimationFrame(animationFrameId);
            }
        });

        function getThemeColors() {
            const currentTheme = htmlElement.getAttribute('data-theme') || 'dark';
            if (currentTheme === 'dark') {
                return {
                    particle: 'rgba(234, 88, 12, 0.45)',
                    line: 'rgba(234, 88, 12, ',
                    mouseLine: 'rgba(251, 146, 60, ',
                    beaconCore: 'rgba(234, 88, 12, 0.85)',
                    beaconRing: 'rgba(249, 115, 22, ',
                    pulseHead: 'rgba(255, 255, 255, 0.95)',
                    pulseTail: 'rgba(234, 88, 12, ',
                    glyphColor: 'rgba(251, 146, 60, ',
                    shockwaveColor: 'rgba(234, 88, 12, '
                };
            } else {
                return {
                    particle: 'rgba(194, 65, 12, 0.35)',
                    line: 'rgba(194, 65, 12, ',
                    mouseLine: 'rgba(194, 65, 12, ',
                    beaconCore: 'rgba(194, 65, 12, 0.8)',
                    beaconRing: 'rgba(194, 65, 12, ',
                    pulseHead: 'rgba(194, 65, 12, 0.95)',
                    pulseTail: 'rgba(194, 65, 12, ',
                    glyphColor: 'rgba(194, 65, 12, ',
                    shockwaveColor: 'rgba(194, 65, 12, '
                };
            }
        }

        // 1. Constellation Particle Node
        class Particle {
            constructor(isBeacon = false) {
                this.isBeacon = isBeacon;
                this.x = Math.random() * width;
                this.y = Math.random() * height;
                this.radius = isBeacon ? (Math.random() * 1.5 + 2.8) : (Math.random() * 1.6 + 0.8);
                this.vx = (Math.random() - 0.5) * (isBeacon ? 0.25 : 0.42);
                this.vy = (Math.random() - 0.5) * (isBeacon ? 0.25 : 0.42);
                this.alpha = Math.random() * 0.4 + 0.2;
                this.pulseSpeed = Math.random() * 0.01 + 0.006;
                this.pulseDir = Math.random() > 0.5 ? 1 : -1;

                // Beacon Sonar Ripple Properties
                if (isBeacon) {
                    this.sonarRadius = 0;
                    this.maxSonar = Math.random() * 15 + 32;
                    this.sonarSpeed = Math.random() * 0.35 + 0.35;
                }
            }

            update() {
                this.x += this.vx;
                this.y += this.vy;

                // Bounce off edges smoothly
                if (this.x < 0 || this.x > width) this.vx *= -1;
                if (this.y < 0 || this.y > height) this.vy *= -1;

                // Pulse alpha
                this.alpha += this.pulseSpeed * this.pulseDir;
                if (this.alpha > 0.8 || this.alpha < 0.15) {
                    this.pulseDir *= -1;
                }

                // Update sonar ring if beacon
                if (this.isBeacon) {
                    this.sonarRadius += this.sonarSpeed;
                    if (this.sonarRadius > this.maxSonar) {
                        this.sonarRadius = 0;
                    }
                }
            }

            draw(colors) {
                if (this.isBeacon) {
                    // Draw outer expanding sonar ring
                    const sonarAlpha = (1 - this.sonarRadius / this.maxSonar) * 0.38;
                    ctx.beginPath();
                    ctx.arc(this.x, this.y, this.sonarRadius, 0, Math.PI * 2);
                    ctx.strokeStyle = colors.beaconRing + sonarAlpha + ')';
                    ctx.lineWidth = 1;
                    ctx.stroke();

                    // Inner bright core
                    ctx.beginPath();
                    ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
                    ctx.fillStyle = colors.beaconCore;
                    ctx.fill();
                } else {
                    ctx.beginPath();
                    ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
                    ctx.fillStyle = colors.particle;
                    ctx.fill();
                }
            }
        }

        // 2. Drifting Code & Hardware Glyphs
        class TechGlyph {
            constructor() {
                this.reset(true);
            }

            reset(initial = false) {
                this.token = glyphTokens[Math.floor(Math.random() * glyphTokens.length)];
                this.x = Math.random() * width;
                this.y = initial ? (Math.random() * height) : (height + 20);
                this.vy = -(Math.random() * 0.25 + 0.15);
                this.vx = (Math.random() - 0.5) * 0.15;
                this.alpha = Math.random() * 0.12 + 0.08;
                this.targetAlpha = this.alpha;
            }

            update() {
                this.y += this.vy;
                this.x += this.vx;
                if (this.y < -30 || this.x < -30 || this.x > width + 30) {
                    this.reset(false);
                }
            }

            draw(colors) {
                ctx.font = '10px "JetBrains Mono", monospace';
                ctx.fillStyle = colors.glyphColor + this.alpha + ')';
                ctx.fillText(this.token, this.x, this.y);
            }
        }

        // 3. Telemetry Signal Pulses (Data Packets traveling along lines)
        class TelemetryPulse {
            constructor(p1, p2) {
                this.p1 = p1;
                this.p2 = p2;
                this.progress = 0;
                this.speed = Math.random() * 0.015 + 0.01;
                this.isDead = false;
            }

            update() {
                this.progress += this.speed;
                if (this.progress >= 1) {
                    this.isDead = true;
                }
            }

            draw(colors) {
                const currentX = this.p1.x + (this.p2.x - this.p1.x) * this.progress;
                const currentY = this.p1.y + (this.p2.y - this.p1.y) * this.progress;

                // Head spark
                ctx.beginPath();
                ctx.arc(currentX, currentY, 2.2, 0, Math.PI * 2);
                ctx.fillStyle = colors.pulseHead;
                ctx.fill();

                // Fading tail
                const tailProgress = Math.max(0, this.progress - 0.18);
                const tailX = this.p1.x + (this.p2.x - this.p1.x) * tailProgress;
                const tailY = this.p1.y + (this.p2.y - this.p1.y) * tailProgress;

                ctx.beginPath();
                ctx.moveTo(tailX, tailY);
                ctx.lineTo(currentX, currentY);
                ctx.strokeStyle = colors.pulseTail + '0.7)';
                ctx.lineWidth = 1.6;
                ctx.stroke();
            }
        }

        function initEngine() {
            particles = [];
            techGlyphs = [];
            telemetryPulses = [];
            shockwaves = [];

            // Scale particle density with screen area (30 to 75 particles)
            const count = Math.min(Math.max(Math.floor((width * height) / 20000), 28), 75);
            const beaconCount = Math.min(Math.max(Math.floor(count / 12), 3), 5);

            for (let i = 0; i < count; i++) {
                const isBeacon = i < beaconCount;
                particles.push(new Particle(isBeacon));
            }

            // Spawn 6 to 8 tech glyphs
            const glyphCount = Math.min(Math.max(Math.floor(width / 220), 5), 8);
            for (let i = 0; i < glyphCount; i++) {
                techGlyphs.push(new TechGlyph());
            }
        }

        let frameCounter = 0;

        function animateCanvas() {
            if (!isTabActive) return;

            frameCounter++;
            // Run background 2D telemetry at ~30fps to preserve GPU/CPU headroom for 60fps scroll & 3D
            if (frameCounter % 2 !== 0) {
                animationFrameId = requestAnimationFrame(animateCanvas);
                return;
            }

            ctx.clearRect(0, 0, width, height);
            const colors = getThemeColors();
            const maxDistance = 125;
            const maxDistanceSq = maxDistance * maxDistance;

            // 1. Process Shockwaves
            for (let s = shockwaves.length - 1; s >= 0; s--) {
                const sw = shockwaves[s];
                sw.radius += 3.5;
                sw.alpha *= 0.95;

                ctx.beginPath();
                ctx.arc(sw.x, sw.y, sw.radius, 0, Math.PI * 2);
                ctx.strokeStyle = colors.shockwaveColor + sw.alpha + ')';
                ctx.lineWidth = 1.4;
                ctx.stroke();

                // Push nearby particles gently outwards
                for (let i = 0; i < particles.length; i++) {
                    const p = particles[i];
                    const dx = p.x - sw.x;
                    const dy = p.y - sw.y;
                    const dist = Math.sqrt(dx * dx + dy * dy);
                    if (dist < sw.radius + 15 && dist > sw.radius - 25 && dist > 1) {
                        const pushForce = 0.8 * (1 - dist / sw.maxRadius);
                        p.x += (dx / dist) * pushForce;
                        p.y += (dy / dist) * pushForce;
                    }
                }

                if (sw.alpha < 0.02 || sw.radius >= sw.maxRadius) {
                    shockwaves.splice(s, 1);
                }
            }

            // 2. Draw & Update Floating Tech Glyphs
            for (let g = 0; g < techGlyphs.length; g++) {
                techGlyphs[g].update();
                techGlyphs[g].draw(colors);
            }

            // 3. Connect Constellation Mesh & Candidate Links for Pulses
            let candidatePairs = [];

            for (let i = 0; i < particles.length; i++) {
                particles[i].update();
                particles[i].draw(colors);

                for (let j = i + 1; j < particles.length; j++) {
                    const dx = particles[i].x - particles[j].x;
                    const dy = particles[i].y - particles[j].y;
                    const distSq = dx * dx + dy * dy;

                    if (distSq < maxDistanceSq) {
                        const dist = Math.sqrt(distSq);
                        const alpha = (1 - dist / maxDistance) * 0.18;
                        ctx.beginPath();
                        ctx.moveTo(particles[i].x, particles[i].y);
                        ctx.lineTo(particles[j].x, particles[j].y);
                        ctx.strokeStyle = colors.line + alpha + ')';
                        ctx.lineWidth = 0.7;
                        ctx.stroke();

                        if (telemetryPulses.length < 4 && Math.random() < 0.05) {
                            candidatePairs.push([particles[i], particles[j]]);
                        }
                    }
                }

                // Connect mouse cursor to nearby particles
                if (mouse.x !== null && mouse.y !== null) {
                    const dx = particles[i].x - mouse.x;
                    const dy = particles[i].y - mouse.y;
                    const dist = Math.sqrt(dx * dx + dy * dy);

                    if (dist < mouse.radius) {
                        const alpha = (1 - dist / mouse.radius) * 0.35;
                        ctx.beginPath();
                        ctx.moveTo(particles[i].x, particles[i].y);
                        ctx.lineTo(mouse.x, mouse.y);
                        ctx.strokeStyle = colors.mouseLine + alpha + ')';
                        ctx.lineWidth = 0.95;
                        ctx.stroke();
                    }
                }
            }

            // 4. Randomly launch new Telemetry Pulses along connected lines
            if (candidatePairs.length > 0 && telemetryPulses.length < 3 && frameCounter % 40 === 0) {
                const pair = candidatePairs[Math.floor(Math.random() * candidatePairs.length)];
                telemetryPulses.push(new TelemetryPulse(pair[0], pair[1]));
            }

            // 5. Update & Draw Telemetry Pulses
            for (let p = telemetryPulses.length - 1; p >= 0; p--) {
                telemetryPulses[p].update();
                telemetryPulses[p].draw(colors);
                if (telemetryPulses[p].isDead) {
                    telemetryPulses.splice(p, 1);
                }
            }

            animationFrameId = requestAnimationFrame(animateCanvas);
        }

        resizeCanvas();
        animateCanvas();
    }

    // 9. --- MULTI-SECTION SCROLL-DRIVEN 3D MORPHING ENGINE (THREE.JS) ---
    function initScrollMorphing3D() {
        if (typeof THREE === 'undefined') return;
        const canvas = document.getElementById('spatial-3d-canvas');
        if (!canvas) return;

        // Check reduced motion preference
        if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
            return;
        }

        const scene = new THREE.Scene();
        const camera = new THREE.PerspectiveCamera(45, window.innerWidth / window.innerHeight, 0.1, 100);
        camera.position.set(0, 0, 7.5);

        const renderer = new THREE.WebGLRenderer({
            canvas: canvas,
            alpha: true,
            antialias: true,
            powerPreference: 'high-performance'
        });
        renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
        renderer.setSize(window.innerWidth, window.innerHeight);

        // Master 3D Group
        const masterGroup = new THREE.Group();
        scene.add(masterGroup);

        // ==========================================
        // 1. GEOMETRY 1: THE CORE (Hero Phase)
        // ==========================================
        const coreGeo = new THREE.IcosahedronGeometry(1.5, 1);
        const coreWireGeo = new THREE.WireframeGeometry(coreGeo);
        const coreWireMat = new THREE.LineBasicMaterial({
            color: 0xea580c,
            transparent: true,
            opacity: 0.9
        });
        const coreWire = new THREE.LineSegments(coreWireGeo, coreWireMat);
        masterGroup.add(coreWire);

        const innerCrystalGeo = new THREE.OctahedronGeometry(0.8, 0);
        const innerCrystalMat = new THREE.MeshPhongMaterial({
            color: 0xf97316,
            emissive: 0xc2410c,
            emissiveIntensity: 0.5,
            shininess: 90,
            transparent: true,
            opacity: 0.8,
            flatShading: true
        });
        const innerCrystal = new THREE.Mesh(innerCrystalGeo, innerCrystalMat);
        masterGroup.add(innerCrystal);

        // ==========================================
        // 2. GEOMETRY 2: THE NEURAL LATTICE (About Phase)
        // ==========================================
        const latticeGeo = new THREE.DodecahedronGeometry(2.3, 1);
        const latticeWireGeo = new THREE.WireframeGeometry(latticeGeo);
        const latticeWireMat = new THREE.LineBasicMaterial({
            color: 0xf59e0b,
            transparent: true,
            opacity: 0.0 // starts invisible, fades in at About
        });
        const latticeWire = new THREE.LineSegments(latticeWireGeo, latticeWireMat);
        masterGroup.add(latticeWire);

        // ==========================================
        // 3. GEOMETRY 3: THE CYBER PORTAL (Portfolio Phase)
        // ==========================================
        const portalGeo = new THREE.TorusGeometry(3.0, 0.035, 16, 100);
        const portalMat = new THREE.MeshBasicMaterial({
            color: 0x06b6d4,
            transparent: true,
            opacity: 0.0
        });
        const portalRing = new THREE.Mesh(portalGeo, portalMat);
        masterGroup.add(portalRing);

        const portalInnerGeo = new THREE.TorusGeometry(2.7, 0.02, 16, 80);
        const portalInnerMat = new THREE.MeshBasicMaterial({
            color: 0xea580c,
            transparent: true,
            opacity: 0.0
        });
        const portalInnerRing = new THREE.Mesh(portalInnerGeo, portalInnerMat);
        masterGroup.add(portalInnerRing);

        // ==========================================
        // 4. GEOMETRY 4: THE BEACON (Contact Phase)
        // ==========================================
        const beaconWaves = [];
        for (let i = 0; i < 3; i++) {
            const waveGeo = new THREE.RingGeometry(1.1 + i * 0.6, 1.16 + i * 0.6, 48);
            const waveMat = new THREE.MeshBasicMaterial({
                color: 0x10b981,
                side: THREE.DoubleSide,
                transparent: true,
                opacity: 0.0
            });
            const wave = new THREE.Mesh(waveGeo, waveMat);
            wave.rotation.x = Math.PI / 2;
            masterGroup.add(wave);
            beaconWaves.push(wave);
        }

        // ==========================================
        // 5. GYROSCOPE ORBITAL RINGS
        // ==========================================
        const gyro1Geo = new THREE.TorusGeometry(2.05, 0.016, 16, 80);
        const gyro1Mat = new THREE.MeshBasicMaterial({ color: 0xfb923c, transparent: true, opacity: 0.65 });
        const gyro1 = new THREE.Mesh(gyro1Geo, gyro1Mat);
        gyro1.rotation.x = Math.PI / 3;
        masterGroup.add(gyro1);

        const gyro2Geo = new THREE.TorusGeometry(2.3, 0.012, 16, 80);
        const gyro2Mat = new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.5 });
        const gyro2 = new THREE.Mesh(gyro2Geo, gyro2Mat);
        gyro2.rotation.x = -Math.PI / 4;
        masterGroup.add(gyro2);

        // ==========================================
        // 6. ADAPTIVE PARTICLE CLOUD (100 particles)
        // ==========================================
        const particleCount = 100;
        const particlePositions = new Float32Array(particleCount * 3);
        const particleBaseRadii = new Float32Array(particleCount);
        const particleThetas = new Float32Array(particleCount);
        const particlePhis = new Float32Array(particleCount);

        for (let i = 0; i < particleCount; i++) {
            particleBaseRadii[i] = 1.6 + Math.random() * 1.4;
            particleThetas[i] = Math.random() * Math.PI * 2;
            particlePhis[i] = Math.acos((Math.random() * 2) - 1);

            particlePositions[i * 3] = particleBaseRadii[i] * Math.sin(particlePhis[i]) * Math.cos(particleThetas[i]);
            particlePositions[i * 3 + 1] = particleBaseRadii[i] * Math.sin(particlePhis[i]) * Math.sin(particleThetas[i]);
            particlePositions[i * 3 + 2] = particleBaseRadii[i] * Math.cos(particlePhis[i]);
        }
        const particleGeo = new THREE.BufferGeometry();
        particleGeo.setAttribute('position', new THREE.BufferAttribute(particlePositions, 3));
        const particleMat = new THREE.PointsMaterial({
            color: 0xfdba74,
            size: 0.045,
            transparent: true,
            opacity: 0.8
        });
        const particles = new THREE.Points(particleGeo, particleMat);
        masterGroup.add(particles);

        // ==========================================
        // 7. LIGHTING
        // ==========================================
        const ambientLight = new THREE.AmbientLight(0xffffff, 0.9);
        scene.add(ambientLight);

        const pointLight1 = new THREE.PointLight(0xea580c, 3, 15);
        pointLight1.position.set(5, 5, 5);
        scene.add(pointLight1);

        const pointLight2 = new THREE.PointLight(0x06b6d4, 2, 12);
        pointLight2.position.set(-5, -4, 4);
        scene.add(pointLight2);

        // Cached layout metrics (avoids forced reflow on every scroll/animation frame)
        let isDesktop = window.innerWidth >= 992;
        let maxScroll = (document.documentElement.scrollHeight - window.innerHeight) || 1;
        let cachedHeroPos = { x: 2.2, y: 0 };

        function computeHeroWorldPos() {
            const visualEl = document.getElementById('hero-3d-visual');
            if (!visualEl) return { x: 2.2, y: 0 };
            const rect = visualEl.getBoundingClientRect();
            const cx = rect.left + rect.width / 2;
            const cy = (rect.top + (window.pageYOffset || document.documentElement.scrollTop)) + rect.height / 2;

            const ndcX = (cx / window.innerWidth) * 2 - 1;
            const ndcY = -(cy / window.innerHeight) * 2 + 1;

            const vHeight = 2 * Math.tan((camera.fov * Math.PI) / 360) * camera.position.z;
            const vWidth = vHeight * camera.aspect;

            return {
                x: (ndcX * vWidth) / 2,
                y: Math.max(-1.2, Math.min(1.2, (ndcY * vHeight) / 2))
            };
        }

        // Resize Handler
        function resizeScene() {
            camera.aspect = window.innerWidth / window.innerHeight;
            camera.updateProjectionMatrix();
            renderer.setSize(window.innerWidth, window.innerHeight);
            isDesktop = window.innerWidth >= 992;
            maxScroll = (document.documentElement.scrollHeight - window.innerHeight) || 1;
            cachedHeroPos = computeHeroWorldPos();
        }
        window.addEventListener('resize', resizeScene, { passive: true });
        cachedHeroPos = computeHeroWorldPos();

        // ==========================================
        // 8. SCROLL-DRIVEN MORPHING STATE MACHINE
        // ==========================================
        const heroBadgeText = document.getElementById('hero-3d-phase-text');
        const heroBadgeIcon = document.querySelector('#hero-3d-badge i');

        let lastScrollY = window.pageYOffset || document.documentElement.scrollTop;
        let scrollVelocity = 0;
        let currentProgress = Math.max(0, Math.min(1, lastScrollY / maxScroll));

        window.addEventListener('scroll', () => {
            const currentScrollY = window.pageYOffset || document.documentElement.scrollTop;
            scrollVelocity = Math.max(-0.25, Math.min(0.25, (currentScrollY - lastScrollY) * 0.0025));
            lastScrollY = currentScrollY;
            currentProgress = Math.max(0, Math.min(1, currentScrollY / maxScroll));
        }, { passive: true });

        // Interactive Pointer Drag in Hero Viewport
        const heroWrapper = document.getElementById('hero-3d-wrapper');
        let isDragging = false;
        let previousPointerX = 0;
        let previousPointerY = 0;
        let manualRotX = 0;
        let manualRotY = 0;
        let dragVelX = 0;
        let dragVelY = 0;

        if (heroWrapper) {
            heroWrapper.addEventListener('pointerdown', (e) => {
                isDragging = true;
                previousPointerX = e.clientX;
                previousPointerY = e.clientY;
                heroWrapper.setPointerCapture(e.pointerId);
            });

            heroWrapper.addEventListener('pointermove', (e) => {
                if (!isDragging) return;
                const deltaX = e.clientX - previousPointerX;
                const deltaY = e.clientY - previousPointerY;
                dragVelX = deltaX * 0.008;
                dragVelY = deltaY * 0.008;
                manualRotY += dragVelX;
                manualRotX += dragVelY;
                previousPointerX = e.clientX;
                previousPointerY = e.clientY;
            });

            const stopDrag = (e) => {
                if (isDragging) {
                    isDragging = false;
                    try { heroWrapper.releasePointerCapture(e.pointerId); } catch (err) {}
                }
            };
            heroWrapper.addEventListener('pointerup', stopDrag);
            heroWrapper.addEventListener('pointercancel', stopDrag);
        }

        // Target state variables
        let targetX = cachedHeroPos.x;
        let targetY = cachedHeroPos.y;
        let targetZ = 0;
        let targetScale = 1.0;
        let targetCoreOpacity = 0.9;
        let targetCrystalOpacity = 0.8;
        let targetLatticeOpacity = 0.0;
        let targetPortalOpacity = 0.0;
        let targetBeaconOpacity = 0.0;
        let activePhaseName = '';
        let activePhaseIcon = '';
        let lastRenderedPhase = '';
        let lastRenderedLang = '';

        let frameCount = 0;

        function animate() {
            requestAnimationFrame(animate);
            if (document.hidden) return;

            frameCount++;
            const time = frameCount * 0.015;
            const heroPos = cachedHeroPos;

            // Compute Morph Phase based on Scroll Progress (0.0 to 1.0)
            if (currentProgress < 0.22) {
                // PHASE 1: TECH CORE (Hero)
                const p = currentProgress / 0.22;
                targetX = isDesktop ? heroPos.x : 0;
                targetY = isDesktop ? heroPos.y : 0.6;
                targetZ = 0;
                targetScale = isDesktop ? 1.0 : 0.75;

                targetCoreOpacity = 0.9 - p * 0.2;
                targetCrystalOpacity = 0.8;
                targetLatticeOpacity = p * 0.2;
                targetPortalOpacity = 0.0;
                targetBeaconOpacity = 0.0;

                activePhaseName = 'phase_core';
                activePhaseIcon = 'fas fa-cube';
            } else if (currentProgress < 0.52) {
                // PHASE 2: NEURAL LATTICE (About Section)
                const p = (currentProgress - 0.22) / 0.30;
                targetX = isDesktop ? (heroPos.x - p * 1.4) : 0; // Drifts towards center
                targetY = isDesktop ? (heroPos.y - p * 0.5) : 0.4;
                targetZ = -0.5 - p * 0.8;
                targetScale = isDesktop ? (1.0 + p * 0.45) : 0.85; // Expands outward!

                targetCoreOpacity = 0.7 - p * 0.45;
                targetCrystalOpacity = 0.8 - p * 0.3;
                targetLatticeOpacity = 0.2 + p * 0.65; // Wireframe lattice blooms!
                targetPortalOpacity = p * 0.15;
                targetBeaconOpacity = 0.0;

                activePhaseName = 'phase_lattice';
                activePhaseIcon = 'fas fa-network-wired';
            } else if (currentProgress < 0.80) {
                // PHASE 3: CYBER PORTAL (Portfolio Section)
                const p = (currentProgress - 0.52) / 0.28;
                targetX = isDesktop ? (0.8 - p * 0.8) : 0; // Centered
                targetY = 0.4;
                targetZ = -1.3 - p * 0.7;
                targetScale = isDesktop ? (1.45 + p * 0.45) : 0.95; // Massive gateway ring!

                targetCoreOpacity = 0.25 - p * 0.18;
                targetCrystalOpacity = 0.5 - p * 0.35;
                targetLatticeOpacity = 0.85 - p * 0.7;
                targetPortalOpacity = 0.15 + p * 0.75; // Grand portal glows in cyan!
                targetBeaconOpacity = 0.0;

                activePhaseName = 'phase_portal';
                activePhaseIcon = 'fas fa-circle-notch';
            } else {
                // PHASE 4: TELEMETRY BEACON (Contact Section)
                const p = (currentProgress - 0.80) / 0.20;
                targetX = 0;
                targetY = -0.2;
                targetZ = -1.2;
                targetScale = isDesktop ? 1.1 : 0.8;

                targetCoreOpacity = 0.07 + p * 0.45;
                targetCrystalOpacity = 0.15 + p * 0.5;
                targetLatticeOpacity = 0.15 - p * 0.15;
                targetPortalOpacity = 0.9 - p * 0.85;
                targetBeaconOpacity = p * 0.85; // Radar rings radiate!

                activePhaseName = 'phase_beacon';
                activePhaseIcon = 'fas fa-broadcast-tower';
            }

            // Update HUD DOM ONLY when phase or language actually changes (zero per-frame DOM writes)
            const currentLang = document.documentElement.getAttribute('lang') || 'id';
            if (activePhaseName !== lastRenderedPhase || currentLang !== lastRenderedLang) {
                lastRenderedPhase = activePhaseName;
                lastRenderedLang = currentLang;
                if (heroBadgeIcon) heroBadgeIcon.className = activePhaseIcon;
                if (heroBadgeText && typeof translations !== 'undefined') {
                    const transObj = translations[currentLang] && translations[currentLang].hero;
                    if (transObj && transObj[activePhaseName]) {
                        heroBadgeText.textContent = transObj[activePhaseName];
                    }
                }
            }

            // Smooth Interpolation (Lerp) of Group Position & Scale
            masterGroup.position.x += (targetX - masterGroup.position.x) * 0.08;
            masterGroup.position.y += (targetY - masterGroup.position.y) * 0.08;
            masterGroup.position.z += (targetZ - masterGroup.position.z) * 0.08;

            const curScale = masterGroup.scale.x;
            const newScale = curScale + (targetScale - curScale) * 0.08;
            masterGroup.scale.set(newScale, newScale, newScale);

            // Smooth Opacity Transitions + visibility culling for hidden geometries
            coreWireMat.opacity += (targetCoreOpacity - coreWireMat.opacity) * 0.08;
            innerCrystalMat.opacity += (targetCrystalOpacity - innerCrystalMat.opacity) * 0.08;
            latticeWireMat.opacity += (targetLatticeOpacity - latticeWireMat.opacity) * 0.08;
            portalMat.opacity += (targetPortalOpacity - portalMat.opacity) * 0.08;
            portalInnerMat.opacity += (targetPortalOpacity * 0.7 - portalInnerMat.opacity) * 0.08;

            coreWire.visible = coreWireMat.opacity > 0.01;
            innerCrystal.visible = innerCrystalMat.opacity > 0.01;
            latticeWire.visible = latticeWireMat.opacity > 0.01;
            portalRing.visible = portalMat.opacity > 0.01;
            portalInnerRing.visible = portalInnerMat.opacity > 0.01;

            // Beacon Waves Expansion Animation
            beaconWaves.forEach((wave, idx) => {
                wave.material.opacity += (targetBeaconOpacity - wave.material.opacity) * 0.08;
                if (targetBeaconOpacity > 0.05) {
                    const waveScale = 1.0 + ((time * 0.8 + idx * 0.4) % 1.5);
                    wave.scale.set(waveScale, waveScale, waveScale);
                }
            });

            // Gyroscope Rings Rotation & Tilt
            gyro1.rotation.z += 0.008 + Math.abs(scrollVelocity);
            gyro2.rotation.z -= 0.006 + Math.abs(scrollVelocity);
            portalRing.rotation.z += 0.005 + Math.abs(scrollVelocity);
            portalInnerRing.rotation.z -= 0.008;

            // Morphing Gyroscope Angles based on phase
            gyro1.rotation.x = (Math.PI / 3) + currentProgress * Math.PI;
            gyro2.rotation.y = (Math.PI / 4) + currentProgress * Math.PI * 1.5;

            // Particles rotation & pulsation
            particles.rotation.y += 0.003 + Math.abs(scrollVelocity);
            particles.rotation.x = Math.sin(time * 0.5) * 0.2;

            // Drag inertia damping
            if (!isDragging) {
                dragVelX *= 0.93;
                dragVelY *= 0.93;
                manualRotY += dragVelX;
                manualRotX += dragVelY;
            }

            // Scroll velocity damping
            scrollVelocity *= 0.92;

            // Master Group Rotation: Continuous + Scroll Driven + Manual Drag
            const baseRotY = time * 0.3 + (currentProgress * Math.PI * 4) + manualRotY + (scrollVelocity * 4);
            const baseRotX = Math.sin(time * 0.4) * 0.15 + (currentProgress * Math.PI * 1.5) + manualRotX;

            masterGroup.rotation.y += (baseRotY - masterGroup.rotation.y) * 0.08;
            masterGroup.rotation.x += (baseRotX - masterGroup.rotation.x) * 0.08;

            // Organic levitation bobbing
            masterGroup.position.y += Math.sin(time * 1.2) * 0.04;

            // Emissive core pulse
            innerCrystalMat.emissiveIntensity = 0.35 + Math.sin(time * 2) * 0.2;

            renderer.render(scene, camera);
        }
        animate();
    }

    // 10. --- SMOOTH NATIVE PORTFOLIO SHOWCASE SCROLL ---
    function initPortfolioSmoothScroll() {
        // Native horizontal scrolling is enabled with clean CSS.
        // Scroll navigation buttons (#scroll-left-btn, #scroll-right-btn) already handle smooth scrollBy.
        // No wheel interception, no mousedown hijacking, no lag!
    }

    // 11. --- TECH STACK INFINITE MARQUEE ---
    function initTechStackMarquee() {
        const techContainers = document.querySelectorAll('.project-tech');
        if (!techContainers.length) return;

        techContainers.forEach(container => {
            if (container.dataset.marqueeInit === 'true') return;
            const originalTags = Array.from(container.querySelectorAll('.tech-tag'));
            if (!originalTags.length) return;

            container.dataset.marqueeInit = 'true';

            const track = document.createElement('div');
            track.className = 'project-tech-track';

            const groupA = document.createElement('div');
            groupA.className = 'tech-marquee-group';

            originalTags.forEach(tag => groupA.appendChild(tag));
            track.appendChild(groupA);
            container.appendChild(track);

            // Ensure groupA is wide enough to fill container cleanly before looping
            const containerWidth = container.clientWidth || 330;
            let guard = 0;
            while (groupA.scrollWidth < containerWidth && guard < 4) {
                originalTags.forEach(tag => {
                    const extra = tag.cloneNode(true);
                    extra.setAttribute('aria-hidden', 'true');
                    groupA.appendChild(extra);
                });
                guard++;
            }

            // Clone groupA -> groupB for seamless -50% loop
            const groupB = groupA.cloneNode(true);
            groupB.classList.add('tech-marquee-group--clone');
            groupB.setAttribute('aria-hidden', 'true');
            track.appendChild(groupB);

            // Consistent scroll velocity (~35px/s)
            const halfWidth = groupA.scrollWidth || 360;
            const duration = Math.max(10, Math.round((halfWidth / 35) * 10) / 10);
            track.style.setProperty('--marquee-duration', `${duration}s`);
        });

        // Pause all marquee animations when Portfolio section is off-screen
        const portfolioSection = document.getElementById('portfolio');
        if (portfolioSection && 'IntersectionObserver' in window) {
            const marqueeObserver = new IntersectionObserver((entries) => {
                entries.forEach(entry => {
                    portfolioSection.classList.toggle('portfolio-offscreen', !entry.isIntersecting);
                });
            }, { rootMargin: '100px 0px' });
            marqueeObserver.observe(portfolioSection);
        }

        // Pause off-screen cards inside horizontal #portfolio-grid & pause briefly while scrolling
        if (portfolioGrid && 'IntersectionObserver' in window) {
            const cardObserver = new IntersectionObserver((entries) => {
                entries.forEach(entry => {
                    entry.target.classList.toggle('card-offscreen', !entry.isIntersecting);
                });
            }, { root: portfolioGrid, rootMargin: '0px 80px' });

            document.querySelectorAll('.storytelling-card').forEach(card => {
                cardObserver.observe(card);
            });
        }

        if (portfolioGrid && portfolioSection) {
            let horizontalScrollTimer = null;
            portfolioGrid.addEventListener('scroll', () => {
                portfolioSection.classList.add('portfolio-offscreen');
                if (horizontalScrollTimer) clearTimeout(horizontalScrollTimer);
                horizontalScrollTimer = setTimeout(() => {
                    portfolioSection.classList.remove('portfolio-offscreen');
                }, 150);
            }, { passive: true });
        }
    }

    // 12. --- INTERACTIVE PARTICLE PORTRAIT ---
    function initParticlePortrait() {
        const wrapper = document.getElementById('profile-image-wrapper');
        const img = document.getElementById('profile-source-img');
        const canvas = document.getElementById('particle-portrait-canvas');
        if (!wrapper || !img || !canvas) return;
        if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

        const ctx = canvas.getContext('2d');
        if (!ctx) return;

        let particles = [];
        let animId = null;
        let isVisible = true;
        let width = 0;
        let height = 380;
        let frameImgData = null;
        let buf32 = null;
        const mouse = { x: -9999, y: -9999, radius: 65, active: false };

        function buildParticles() {
            width = wrapper.clientWidth || 320;
            height = 380;
            canvas.width = width;
            canvas.height = height;
            ctx.setTransform(1, 0, 0, 1, 0, 0);

            frameImgData = ctx.createImageData(width, height);
            buf32 = new Uint32Array(frameImgData.data.buffer);

            // Draw image onto offscreen canvas using object-fit: cover; object-position: center top
            const off = document.createElement('canvas');
            off.width = width;
            off.height = height;
            const offCtx = off.getContext('2d');

            const imgRatio = img.naturalWidth / img.naturalHeight;
            const boxRatio = width / height;
            let drawW, drawH, drawX, drawY;
            if (imgRatio > boxRatio) {
                drawH = height;
                drawW = height * imgRatio;
                drawX = (width - drawW) / 2;
                drawY = 0;
            } else {
                drawW = width;
                drawH = width / imgRatio;
                drawX = 0;
                drawY = 0; // center top
            }
            offCtx.drawImage(img, drawX, drawY, drawW, drawH);

            let imageData;
            try {
                imageData = offCtx.getImageData(0, 0, width, height).data;
            } catch (e) {
                return;
            }

            particles = [];
            for (let y = 0; y < height; y++) {
                for (let x = 0; x < width; x++) {
                    const idx = (y * width + x) * 4;
                    const r = imageData[idx];
                    const g = imageData[idx + 1];
                    const b = imageData[idx + 2];
                    const a = imageData[idx + 3];
                    if (a < 50) continue;

                    const color32 = (a << 24) | (b << 16) | (g << 8) | r;
                    particles.push({
                        x: x + (Math.random() - 0.5) * 24,
                        y: y + (Math.random() - 0.5) * 24,
                        originX: x,
                        originY: y,
                        vx: 0,
                        vy: 0,
                        color32
                    });
                }
            }

            wrapper.classList.add('particle-ready');
        }

        function animatePortrait() {
            if (!isVisible || document.hidden) {
                animId = null;
                return;
            }

            if (!buf32 || !frameImgData) return;
            buf32.fill(0);

            const radiusSq = mouse.radius * mouse.radius;
            let moving = mouse.active;
            for (let i = 0; i < particles.length; i++) {
                const p = particles[i];

                if (mouse.active) {
                    const dx = p.x - mouse.x;
                    const dy = p.y - mouse.y;
                    const distSq = dx * dx + dy * dy;
                    if (distSq < radiusSq && distSq > 0.1) {
                        const dist = Math.sqrt(distSq);
                        const force = (mouse.radius - dist) / mouse.radius;
                        const angle = Math.atan2(dy, dx);
                        p.vx += Math.cos(angle) * force * 3.2;
                        p.vy += Math.sin(angle) * force * 3.2;
                    }
                }

                // Spring back to origin
                const dx0 = p.originX - p.x;
                const dy0 = p.originY - p.y;
                p.vx += dx0 * 0.12;
                p.vy += dy0 * 0.12;
                p.vx *= 0.78;
                p.vy *= 0.78;
                p.x += p.vx;
                p.y += p.vy;

                if (!moving && (Math.abs(dx0) > 0.25 || Math.abs(dy0) > 0.25 || Math.abs(p.vx) > 0.1 || Math.abs(p.vy) > 0.1)) {
                    moving = true;
                }

                const px = (p.x + 0.5) | 0;
                const py = (p.y + 0.5) | 0;
                if (px >= 0 && px < width && py >= 0 && py < height) {
                    buf32[py * width + px] = p.color32;
                }
            }

            ctx.putImageData(frameImgData, 0, 0);

            if (moving) {
                animId = requestAnimationFrame(animatePortrait);
            } else {
                animId = null;
            }
        }

        function startLoop() {
            if (!animId && isVisible && particles.length > 0) {
                animId = requestAnimationFrame(animatePortrait);
            }
        }

        canvas.addEventListener('pointermove', (e) => {
            const rect = canvas.getBoundingClientRect();
            mouse.x = e.clientX - rect.left;
            mouse.y = e.clientY - rect.top;
            mouse.active = true;
            startLoop();
        }, { passive: true });

        canvas.addEventListener('pointerleave', () => {
            mouse.active = false;
        });

        if ('IntersectionObserver' in window) {
            const obs = new IntersectionObserver((entries) => {
                entries.forEach(entry => {
                    isVisible = entry.isIntersecting;
                    if (isVisible) startLoop();
                });
            }, { rootMargin: '100px 0px' });
            obs.observe(wrapper);
        }

        let resizeTimer = null;
        window.addEventListener('resize', () => {
            if (!img.complete || img.naturalWidth === 0) return;
            if (resizeTimer) clearTimeout(resizeTimer);
            resizeTimer = setTimeout(() => {
                buildParticles();
                startLoop();
            }, 200);
        }, { passive: true });

        const onReady = () => {
            if (img.naturalWidth > 0) {
                buildParticles();
                startLoop();
            }
        };

        if (img.complete && img.naturalWidth > 0) {
            onReady();
        } else {
            img.addEventListener('load', onReady);
        }
    }

    // 13. --- MAGNETIC TYPE EFFECT ON HERO TITLE ---
    function initMagneticType() {
        const heroTitle = document.querySelector('.hero-title');
        if (!heroTitle) return;
        if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

        function splitTextNodes(node) {
            const children = Array.from(node.childNodes);
            children.forEach(child => {
                if (child.nodeType === Node.TEXT_NODE) {
                    const text = child.textContent;
                    if (!text.trim()) return;
                    const frag = document.createDocumentFragment();
                    const parts = text.split(/(\s+)/);
                    parts.forEach(part => {
                        if (!part) return;
                        if (/^\s+$/.test(part)) {
                            frag.appendChild(document.createTextNode(part));
                        } else {
                            const wordSpan = document.createElement('span');
                            wordSpan.className = 'mag-word';
                            for (const ch of part) {
                                const charSpan = document.createElement('span');
                                charSpan.className = 'mag-char';
                                charSpan.textContent = ch;
                                wordSpan.appendChild(charSpan);
                            }
                            frag.appendChild(wordSpan);
                        }
                    });
                    child.parentNode.replaceChild(frag, child);
                } else if (child.nodeType === Node.ELEMENT_NODE && child.tagName !== 'BR' && !child.classList.contains('mag-char')) {
                    splitTextNodes(child);
                }
            });
        }

        let chars = [];
        let charCenters = [];

        function rebuildMagneticChars() {
            splitTextNodes(heroTitle);
            chars = Array.from(heroTitle.querySelectorAll('.mag-char'));
            charCenters = chars.map(el => {
                const r = el.getBoundingClientRect();
                return { el, cx: r.left + r.width / 2, cy: r.top + r.height / 2 };
            });
        }

        rebuildMagneticChars();

        // Re-split automatically if language switcher updates heroTitle innerHTML
        const observer = new MutationObserver(() => {
            if (!heroTitle.querySelector('.mag-char')) {
                rebuildMagneticChars();
            }
        });
        observer.observe(heroTitle, { childList: true });

        let rafPending = false;
        let pointerX = 0;
        let pointerY = 0;
        const maxRadius = 115;

        heroTitle.addEventListener('pointermove', (e) => {
            pointerX = e.clientX;
            pointerY = e.clientY;
            if (rafPending) return;
            rafPending = true;
            requestAnimationFrame(() => {
                for (let i = 0; i < charCenters.length; i++) {
                    const item = charCenters[i];
                    const dx = pointerX - item.cx;
                    const dy = pointerY - item.cy;
                    const dist = Math.hypot(dx, dy);
                    if (dist < maxRadius) {
                        const pull = (1 - dist / maxRadius);
                        const moveX = dx * pull * 0.32;
                        const moveY = dy * pull * 0.32;
                        const scale = 1 + pull * 0.12;
                        item.el.style.transform = `translate3d(${moveX.toFixed(1)}px, ${moveY.toFixed(1)}px, 0) scale(${scale.toFixed(2)})`;
                    } else if (item.el.style.transform) {
                        item.el.style.transform = '';
                    }
                }
                rafPending = false;
            });
        }, { passive: true });

        heroTitle.addEventListener('pointerleave', () => {
            for (let i = 0; i < chars.length; i++) {
                chars[i].style.transform = '';
            }
        });

        window.addEventListener('resize', () => {
            charCenters = chars.map(el => {
                const r = el.getBoundingClientRect();
                return { el, cx: r.left + r.width / 2, cy: r.top + r.height / 2 };
            });
        }, { passive: true });
    }

    // Initialize above-the-fold Hero immediately; defer below-the-fold heavy setup
    initScrollMorphing3D();
    initPortfolioSmoothScroll();
    initMagneticType();

    const scheduleIdle = window.requestIdleCallback || ((cb) => setTimeout(cb, 50));
    scheduleIdle(() => {
        initTechStackMarquee();
        initParticlePortrait();
    });

});