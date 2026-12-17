// ========================================
// Portfolio Script - Yousef El-Basuony
// ========================================

document.addEventListener('DOMContentLoaded', () => {
    initLoadingScreen();
});

// ========================================
// Loading Screen
// ========================================
function initLoadingScreen() {
    const screen = document.getElementById('loadingScreen');
    const bar = document.getElementById('loadingBar');
    const status = document.getElementById('loadingStatus');
    const particlesContainer = document.getElementById('loadingParticles');

    if (!screen) {
        initPortfolio();
        return;
    }

    document.body.classList.add('loading-active');

    // Create floating particles
    for (let i = 0; i < 20; i++) {
        const p = document.createElement('div');
        p.className = 'loading-particle';
        const size = 1 + Math.random() * 3;
        const x = Math.random() * 100;
        const y = Math.random() * 100;
        const dur = 10 + Math.random() * 15;
        const delay = Math.random() * 8;
        const opacity = 0.1 + Math.random() * 0.25;
        const color = Math.random() > 0.5 ? '0, 229, 255' : '167, 139, 250';
        p.style.cssText = `
            width: ${size}px; height: ${size}px;
            left: ${x}%; top: ${y}%;
            background: rgba(${color}, ${opacity});
            box-shadow: 0 0 ${size * 4}px rgba(${color}, ${opacity * 0.5});
            animation: particleFloat ${dur}s linear infinite;
            animation-delay: -${delay}s;
        `;
        particlesContainer.appendChild(p);
    }

    // Loading progress simulation
    const statusMessages = [
        'Initializing...',
        'Loading modules...',
        'Setting up environment...',
        'Fetching projects...',
        'Building components...',
        'Almost ready...',
        'Welcome!'
    ];

    let progress = 0;
    const totalDuration = 900; // Fast, snappy loading experience
    const steps = 30;
    const interval = totalDuration / steps;

    const progressTimer = setInterval(() => {
        progress += (100 / steps) * (0.6 + Math.random() * 0.8);
        if (progress > 100) progress = 100;

        bar.style.width = progress + '%';

        // Update status text at milestones
        const msgIndex = Math.min(
            Math.floor((progress / 100) * statusMessages.length),
            statusMessages.length - 1
        );
        status.textContent = statusMessages[msgIndex];

        if (progress >= 100) {
            clearInterval(progressTimer);
            setTimeout(() => {
                screen.classList.add('fade-out');
                document.body.classList.remove('loading-active');
                setTimeout(() => {
                    screen.classList.add('hidden');
                    initPortfolio();
                }, 800);
            }, 400);
        }
    }, interval);
}

function initPortfolio() {
    // Load dynamic content from Firestore first, then init animations
    if (typeof loadPortfolioFromFirestore === 'function') {
        loadPortfolioFromFirestore().then(() => {
            initTypingAnimation();
            initNavbar();
            initScrollReveal();
            initBackToTop();
            initHeroParticles();
            initCountUp();
            initMobileMenu();
        }).catch(() => {
            // Fallback: init with static content
            initTypingAnimation();
            initNavbar();
            initScrollReveal();
            initBackToTop();
            initHeroParticles();
            initCountUp();
            initMobileMenu();
        });
    } else {
        initTypingAnimation();
        initNavbar();
        initScrollReveal();
        initBackToTop();
        initHeroParticles();
        initCountUp();
        initMobileMenu();
    }
}

// ========================================
// Typing Animation
// ========================================
function initTypingAnimation() {
    // Use dynamic titles from Firestore if available, otherwise fallback to defaults
    const titles = window._portfolioTypingTitles || [
        'Software Engineer',
        'Backend Node.js Developer',
        'DEPI Instructor & Coach',
        'Python Developer',
        '.NET Backend Developer',
        'AI Engineer'
    ];
    
    const typingEl = document.getElementById('typingText');
    if (!typingEl) return;
    
    let titleIndex = 0;
    let charIndex = 0;
    let isDeleting = false;
    let typingSpeed = 100;
    
    function type() {
        const currentTitle = titles[titleIndex];
        
        if (isDeleting) {
            typingEl.textContent = currentTitle.substring(0, charIndex - 1);
            charIndex--;
            typingSpeed = 50;
        } else {
            typingEl.textContent = currentTitle.substring(0, charIndex + 1);
            charIndex++;
            typingSpeed = 100;
        }
        
        if (!isDeleting && charIndex === currentTitle.length) {
            isDeleting = true;
            typingSpeed = 2000; // Pause at end
        } else if (isDeleting && charIndex === 0) {
            isDeleting = false;
            titleIndex = (titleIndex + 1) % titles.length;
            typingSpeed = 500; // Pause before next word
        }
        
        setTimeout(type, typingSpeed);
    }
    
    setTimeout(type, 1000);
}

// ========================================
// Navbar
// ========================================
function initNavbar() {
    const navbar = document.getElementById('navbar');
    const navLinks = document.querySelectorAll('.nav-link');
    const sections = document.querySelectorAll('.section, .hero');
    
    // Scroll effect
    window.addEventListener('scroll', () => {
        if (window.scrollY > 50) {
            navbar.classList.add('scrolled');
        } else {
            navbar.classList.remove('scrolled');
        }
        
        // Active section tracking
        let current = '';
        sections.forEach(section => {
            const sectionTop = section.offsetTop - 100;
            const sectionHeight = section.offsetHeight;
            if (window.scrollY >= sectionTop && window.scrollY < sectionTop + sectionHeight) {
                current = section.getAttribute('id');
            }
        });
        
        navLinks.forEach(link => {
            link.classList.remove('active');
            if (link.getAttribute('href') === `#${current}`) {
                link.classList.add('active');
            }
        });
    });
    
    // Smooth scroll for nav links
    navLinks.forEach(link => {
        link.addEventListener('click', (e) => {
            e.preventDefault();
            const targetId = link.getAttribute('href');
            const targetSection = document.querySelector(targetId);
            if (targetSection) {
                targetSection.scrollIntoView({ behavior: 'smooth' });
            }
            // Close mobile menu & unlock body scroll
            const navContainer = document.getElementById('navLinks');
            const hamburgerBtn = document.getElementById('hamburger');
            if (navContainer) navContainer.classList.remove('open');
            if (hamburgerBtn) {
                hamburgerBtn.classList.remove('active');
                hamburgerBtn.setAttribute('aria-expanded', 'false');
            }
            document.body.classList.remove('menu-open');
        });
    });
}

// ========================================
// Mobile Menu
// ========================================
function initMobileMenu() {
    const hamburger = document.getElementById('hamburger');
    const navLinks = document.getElementById('navLinks');
    
    if (!hamburger || !navLinks) return;

    hamburger.setAttribute('aria-expanded', 'false');
    
    hamburger.addEventListener('click', (e) => {
        e.stopPropagation();
        const isOpen = navLinks.classList.toggle('open');
        hamburger.classList.toggle('active');
        document.body.classList.toggle('menu-open', isOpen);
        hamburger.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
    });

    // Close when tapping outside
    document.addEventListener('click', (e) => {
        if (navLinks.classList.contains('open') && !navLinks.contains(e.target) && !hamburger.contains(e.target)) {
            navLinks.classList.remove('open');
            hamburger.classList.remove('active');
            document.body.classList.remove('menu-open');
            hamburger.setAttribute('aria-expanded', 'false');
        }
    });

    // Close on Escape key
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && navLinks.classList.contains('open')) {
            navLinks.classList.remove('open');
            hamburger.classList.remove('active');
            document.body.classList.remove('menu-open');
            hamburger.setAttribute('aria-expanded', 'false');
        }
    });
}

// ========================================
// Scroll Reveal
// ========================================
function initScrollReveal() {
    const revealElements = document.querySelectorAll(
        '.skill-card, .project-card, .cert-card, .edu-card, .stat-item, ' +
        '.service-card, .contact-card, .testimonial-card, .about-text, .about-stats, ' +
        '.achievement-card-featured, .achievement-img-card, .achievement-stat'
    );
    
    revealElements.forEach(el => {
        el.classList.add('reveal');
    });
    
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('visible');
            }
        });
    }, {
        threshold: 0.05,
        rootMargin: '0px 0px -20px 0px'
    });
    
    revealElements.forEach(el => observer.observe(el));
}

// ========================================
// Back to Top
// ========================================
function initBackToTop() {
    const btn = document.getElementById('backToTop');
    if (!btn) return;
    
    window.addEventListener('scroll', () => {
        if (window.scrollY > 400) {
            btn.classList.add('visible');
        } else {
            btn.classList.remove('visible');
        }
    });
    
    btn.addEventListener('click', () => {
        window.scrollTo({ top: 0, behavior: 'smooth' });
    });
}

// ========================================
// Hero Particles
// ========================================
function initHeroParticles() {
    const container = document.getElementById('heroParticles');
    if (!container) return;
    
    for (let i = 0; i < 30; i++) {
        const particle = document.createElement('div');
        particle.className = 'particle';
        
        const size = 1 + Math.random() * 3;
        const x = Math.random() * 100;
        const y = Math.random() * 100;
        const duration = 15 + Math.random() * 20;
        const delay = Math.random() * 10;
        const opacity = 0.1 + Math.random() * 0.3;
        
        particle.style.cssText = `
            width: ${size}px;
            height: ${size}px;
            left: ${x}%;
            top: ${y}%;
            background: rgba(34, 211, 238, ${opacity});
            box-shadow: 0 0 ${size * 3}px rgba(34, 211, 238, ${opacity * 0.5});
            animation: particleFloat ${duration}s linear infinite;
            animation-delay: -${delay}s;
        `;
        
        container.appendChild(particle);
    }
    
    // Add keyframe for particles
    const style = document.createElement('style');
    style.textContent = `
        @keyframes particleFloat {
            0% { transform: translateY(0) translateX(0); opacity: 0; }
            10% { opacity: 1; }
            90% { opacity: 1; }
            100% { transform: translateY(-100vh) translateX(${Math.random() > 0.5 ? '' : '-'}50px); opacity: 0; }
        }
    `;
    document.head.appendChild(style);
}

// ========================================
// Count Up Animation
// ========================================
function initCountUp() {
    const statNumbers = document.querySelectorAll('.stat-number[data-count]');
    
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const el = entry.target;
                const target = parseInt(el.getAttribute('data-count'));
                animateCount(el, target);
                observer.unobserve(el);
            }
        });
    }, { threshold: 0.5 });
    
    statNumbers.forEach(el => observer.observe(el));
}

function animateCount(el, target) {
    let current = 0;
    const increment = target / 40;
    const duration = 1500;
    const stepTime = duration / 40;
    
    const timer = setInterval(() => {
        current += increment;
        if (current >= target) {
            el.textContent = target + '+';
            clearInterval(timer);
        } else {
            el.textContent = Math.floor(current);
        }
    }, stepTime);
}

// ========================================
// Project Gallery Lightbox
// ========================================
(function initProjectGallery() {
    let galleryImages = [];
    let galleryIndex = 0;

    function ensureModal() {
        let modal = document.getElementById('projectGalleryModal');
        if (modal) return modal;

        modal = document.createElement('div');
        modal.id = 'projectGalleryModal';
        modal.className = 'gallery-modal';
        modal.innerHTML = `
            <div class="gallery-modal-content" role="dialog" aria-modal="true" aria-labelledby="galleryModalTitle">
                <div class="gallery-modal-header">
                    <div>
                        <span class="gallery-modal-title" id="galleryModalTitle"></span>
                        <span class="gallery-modal-counter" id="galleryModalCounter"></span>
                    </div>
                    <button type="button" class="gallery-close" aria-label="Close gallery">&times;</button>
                </div>
                <div class="gallery-stage">
                    <button type="button" class="gallery-nav prev" aria-label="Previous image">&#8249;</button>
                    <img class="gallery-main-img" id="galleryMainImg" src="" alt="">
                    <button type="button" class="gallery-nav next" aria-label="Next image">&#8250;</button>
                </div>
                <div class="gallery-caption" id="galleryCaption"></div>
                <div class="gallery-thumbs" id="galleryThumbs"></div>
            </div>
        `;
        document.body.appendChild(modal);

        modal.querySelector('.gallery-close').addEventListener('click', closeGallery);
        modal.querySelector('.gallery-nav.prev').addEventListener('click', () => stepGallery(-1));
        modal.querySelector('.gallery-nav.next').addEventListener('click', () => stepGallery(1));
        modal.addEventListener('click', (e) => {
            if (e.target === modal) closeGallery();
        });
        document.addEventListener('keydown', (e) => {
            if (!modal.classList.contains('open')) return;
            if (e.key === 'Escape') closeGallery();
            if (e.key === 'ArrowLeft') stepGallery(-1);
            if (e.key === 'ArrowRight') stepGallery(1);
        });

        return modal;
    }

    function renderSlide() {
        const modal = ensureModal();
        const item = galleryImages[galleryIndex];
        if (!item) return;

        const imgEl = modal.querySelector('#galleryMainImg');
        const capEl = modal.querySelector('#galleryCaption');
        const counterEl = modal.querySelector('#galleryModalCounter');
        const thumbsEl = modal.querySelector('#galleryThumbs');
        const prevBtn = modal.querySelector('.gallery-nav.prev');
        const nextBtn = modal.querySelector('.gallery-nav.next');

        imgEl.src = item.src;
        imgEl.alt = item.caption || '';
        capEl.textContent = item.caption || '';
        counterEl.textContent = `${galleryIndex + 1} / ${galleryImages.length}`;

        const showNav = galleryImages.length > 1;
        prevBtn.style.display = showNav ? 'flex' : 'none';
        nextBtn.style.display = showNav ? 'flex' : 'none';
        thumbsEl.style.display = showNav ? 'flex' : 'none';

        thumbsEl.querySelectorAll('.gallery-thumb').forEach((btn, idx) => {
            btn.classList.toggle('active', idx === galleryIndex);
        });
    }

    function stepGallery(delta) {
        if (!galleryImages.length) return;
        galleryIndex = (galleryIndex + delta + galleryImages.length) % galleryImages.length;
        renderSlide();
    }

    function closeGallery() {
        const modal = document.getElementById('projectGalleryModal');
        if (modal) modal.classList.remove('open');
        document.body.style.overflow = '';
    }

    window.openProjectGallery = function(title, images, startIndex = 0) {
        if (!images || !images.length) return;
        galleryImages = images;
        galleryIndex = Math.max(0, Math.min(startIndex, images.length - 1));

        const modal = ensureModal();
        modal.querySelector('#galleryModalTitle').textContent = title || 'Project Screenshots';

        const thumbsEl = modal.querySelector('#galleryThumbs');
        thumbsEl.innerHTML = images.map((img, idx) => `
            <button type="button" class="gallery-thumb${idx === galleryIndex ? ' active' : ''}" data-idx="${idx}" aria-label="${img.caption || 'Image ' + (idx + 1)}">
                <img src="${img.src}" alt="${img.caption || ''}">
            </button>
        `).join('');

        thumbsEl.querySelectorAll('.gallery-thumb').forEach(btn => {
            btn.addEventListener('click', () => {
                galleryIndex = parseInt(btn.getAttribute('data-idx'), 10) || 0;
                renderSlide();
            });
        });

        renderSlide();
        modal.classList.add('open');
        document.body.style.overflow = 'hidden';
    };

    const STATIC_GALLERIES = {
        teamseat: {
            title: 'Team Seat — Screenshots',
            images: [
                { src: 'Images/projects/teamseat/hero_banner.png', caption: 'TeamSeat — Hero Banner' },
                { src: 'Images/projects/teamseat/01_splash.png', caption: 'Splash Screen' },
                { src: 'Images/projects/teamseat/02_login.jpg', caption: 'Login Screen' },
                { src: 'Images/projects/teamseat/03_home_light.jpg', caption: 'Home Screen (Light Mode)' },
                { src: 'Images/projects/teamseat/04_home_dark.jpg', caption: 'Home Screen (Dark Mode)' },
                { src: 'Images/projects/teamseat/05_seat_map.jpg', caption: 'Interactive Cinema-Style Seat Map' },
                { src: 'Images/projects/teamseat/06_notifications.jpg', caption: 'Smart Notifications Center' },
                { src: 'Images/projects/teamseat/07_workspace.jpg', caption: 'Team Workspace' },
                { src: 'Images/projects/teamseat/08_calendar.jpg', caption: 'Team Calendar & Deadlines' },
                { src: 'Images/projects/teamseat/09_profile.jpg', caption: 'User Profile' },
                { src: 'Images/projects/teamseat/10_admin_teams.jpg', caption: 'Super Admin — Teams Monitoring' },
                { src: 'Images/projects/teamseat/11_admin_broadcast.jpg', caption: 'Super Admin — Broadcast Notifications' },
                { src: 'Images/projects/teamseat/12_team_chat.png', caption: 'Team Group Chat & Voice Notes' },
                { src: 'Images/projects/teamseat/13_search_explore.jpg', caption: 'Search & Explore Teams' }
            ]
        },
        mafqood: {
            title: 'Mafqood (مفقود) — Screenshots',
            images: [
                { src: 'Images/projects/mafqood/01_home.jpg', caption: 'Home Screen & Quick Actions' },
                { src: 'Images/projects/mafqood/02_login.png', caption: 'Login Screen' },
                { src: 'Images/projects/mafqood/03_admin.jpg', caption: 'Admin Moderation Dashboard' },
                { src: 'Images/projects/mafqood/04_profile.jpg', caption: 'User Profile & Account Settings' },
                { src: 'Images/projects/mafqood/app_icon.png', caption: 'Mafqood App Icon' }
            ]
        },
        materna: {
            title: 'Materna AI — CDSS',
            images: [
                { src: 'Images/projects/materna/hero.jpg', caption: 'Materna AI — Precision Pregnancy Monitoring Dashboard' }
            ]
        },
        movie: {
            title: 'Movie App (CineVault) — Screenshots',
            images: [
                { src: 'Images/projects/movie/02_home.jpg', caption: 'CineVault — Now Playing & Popular' },
                { src: 'Images/projects/movie/01_splash.jpg', caption: 'CineVault — Splash Screen' },
                { src: 'Images/projects/movie/03_discover.jpg', caption: 'Discover & Genre Filters' },
                { src: 'Images/projects/movie/04_profile.jpg', caption: 'User Profile, Favorites & Watchlist' }
            ]
        }
    };

    document.addEventListener('click', (e) => {
        const trigger = e.target.closest('[data-gallery-id]');
        if (!trigger) return;
        e.preventDefault();
        e.stopPropagation();
        const id = trigger.getAttribute('data-gallery-id');
        const idx = parseInt(trigger.getAttribute('data-img-idx'), 10) || 0;
        const gallery = STATIC_GALLERIES[id];
        if (gallery) {
            window.openProjectGallery(gallery.title, gallery.images, idx);
        }
    }, true);
})();
