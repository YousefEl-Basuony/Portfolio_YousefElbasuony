// ========================================
// Portfolio Loader — Dynamic Firestore Content
// Replaces hardcoded HTML with data from Firestore
// ========================================

(function() {
'use strict';

// SVG icon templates (matching the original portfolio's SVGs)
const SVG_ICONS = {
    server: '<svg width="24" height="24" fill="none" stroke="currentColor" viewBox="0 0 24 24" stroke-width="2"><path d="M5 12h14M5 12a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v4a2 2 0 01-2 2M5 12a2 2 0 00-2 2v4a2 2 0 002 2h14a2 2 0 002-2v-4a2 2 0 00-2-2m-2-4h.01M17 16h.01"/></svg>',
    desktop: '<svg width="24" height="24" fill="none" stroke="currentColor" viewBox="0 0 24 24" stroke-width="2"><path d="M9.75 17L9 20l-1 1h8l-1-1-.75-3M3 13h18M5 17h14a2 2 0 002-2V5a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"/></svg>',
    lightning: '<svg width="24" height="24" fill="none" stroke="currentColor" viewBox="0 0 24 24" stroke-width="2"><path d="M13 10V3L4 14h7v7l9-11h-7z"/></svg>',
    code: '<svg width="24" height="24" fill="none" stroke="currentColor" viewBox="0 0 24 24" stroke-width="2"><path d="M10 20l4-16m4 4l4 4-4 4M6 16l-4-4 4-4"/></svg>',
    document: '<svg width="32" height="32" fill="none" stroke="currentColor" viewBox="0 0 24 24" stroke-width="1.5"><path d="M9 17v-2m3 2v-4m3 4v-6m2 10H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"/></svg>',
    serverLg: '<svg width="32" height="32" fill="none" stroke="currentColor" viewBox="0 0 24 24" stroke-width="1.5"><path d="M5 12h14M5 12a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v4a2 2 0 01-2 2M5 12a2 2 0 00-2 2v4a2 2 0 002 2h14a2 2 0 002-2v-4a2 2 0 00-2-2m-2-4h.01M17 16h.01"/></svg>',
    lightningLg: '<svg width="32" height="32" fill="none" stroke="currentColor" viewBox="0 0 24 24" stroke-width="1.5"><path d="M13 10V3L4 14h7v7l9-11h-7z"/></svg>',
    externalLink: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M18 13v6a2 2 0 01-2 2H5a2 2 0 01-2-2V8a2 2 0 012-2h6M15 3h6v6M10 14L21 3"/></svg>',
    linkedinIcon: '<svg width="18" height="18" fill="currentColor" viewBox="0 0 24 24"><path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z"/></svg>',
};

const SERVICE_ICONS = { document: SVG_ICONS.document, server: SVG_ICONS.serverLg, lightning: SVG_ICONS.lightningLg };

// Wait for Firebase to be ready
if (typeof firebase === 'undefined') { console.warn('Firebase not loaded'); return; }

// ── Main loader ──
window.loadPortfolioFromFirestore = async function() {
    try {
        const [hero, about, contact, projects, skills, services, education, achievements, certs, testimonials] = await Promise.all([
            getDoc('siteConfig', 'hero'),
            getDoc('siteConfig', 'about'),
            getDoc('siteConfig', 'contact'),
            getCollection('projects'),
            getCollection('skills'),
            getCollection('services'),
            getCollection('education'),
            getCollection('achievements'),
            getCollection('certifications'),
            getCollection('testimonials'),
        ]);

        if (hero) renderHero(hero);
        if (about) renderAbout(about);
        if (education && education.length) renderEducation(education);
        if (skills && skills.length) renderSkills(skills);
        if (projects && projects.length) renderProjects(projects);
        if (achievements && achievements.length) renderAchievements(achievements);
        if (certs && certs.length) renderCertifications(certs);
        if (testimonials && testimonials.length) renderTestimonials(testimonials);
        if (services && services.length) renderServices(services);
        if (contact) renderContact(contact);

        console.log('✅ Portfolio loaded from Firestore');
    } catch (err) {
        console.warn('Firestore load failed, keeping static content:', err.message);
    }
};

// ── Firestore helpers ──
async function getDoc(col, docId) {
    const snap = await db.collection(col).doc(docId).get();
    return snap.exists ? snap.data() : null;
}
async function getCollection(col) {
    try {
        const snap = await db.collection(col).orderBy('order', 'asc').get();
        return snap.docs.map(d => ({ id: d.id, ...d.data() }));
    } catch(e) { return []; }
}

// ========================================
// Render Functions
// ========================================

function renderHero(data) {
    // Name
    const nameEl = document.querySelector('.hero-name');
    if (nameEl && data.name) {
        const parts = data.name.split(' ');
        if (parts.length >= 3) {
            nameEl.innerHTML = parts.slice(0, -1).join(' ') + '<br>' + parts[parts.length - 1];
        } else {
            nameEl.textContent = data.name;
        }
    }
    // Role
    const roleEl = document.querySelector('.hero-role');
    if (roleEl && data.role) {
        const svgInRole = roleEl.querySelector('svg');
        const svgHTML = svgInRole ? svgInRole.outerHTML : '';
        roleEl.innerHTML = svgHTML + '\n' + data.role;
    }
    // Description
    const descEl = document.querySelector('.hero-description');
    if (descEl && data.description) descEl.textContent = data.description;
    // Badge
    const badgeEl = document.querySelector('.hero-badge-top');
    if (badgeEl && data.badgeText) {
        const dotEl = badgeEl.querySelector('.status-dot');
        const dotHTML = dotEl ? dotEl.outerHTML : '';
        badgeEl.innerHTML = dotHTML + '\n' + data.badgeText;
    }
    // CV URL
    const cvBtn = document.querySelector('.btn-outline-hero');
    if (cvBtn && data.cvUrl) cvBtn.href = data.cvUrl;
    // Profile image
    const photoEl = document.querySelector('.hero-photo');
    if (photoEl && data.profileImage) photoEl.src = data.profileImage;
    // Typing titles (update the array in script.js)
    if (data.typingTitles && data.typingTitles.length) {
        window._portfolioTypingTitles = data.typingTitles;
    }
    // Floating badges
    const badgesWrap = document.querySelector('.hero-badges-wrap');
    if (badgesWrap && data.floatingBadges && data.floatingBadges.length) {
        badgesWrap.innerHTML = data.floatingBadges.map((b, i) => `
            <div class="floating-badge badge-${i + 1}">
                <span class="badge-dot ${b.color}"></span>
                <span class="badge-text">${b.text}</span>
            </div>
        `).join('');
    }
    // Social links
    if (data.socials) {
        const heroSocials = document.querySelector('.hero-socials');
        if (heroSocials) {
            const links = heroSocials.querySelectorAll('.social-icon');
            links.forEach(link => {
                const label = link.getAttribute('aria-label') || '';
                if (label === 'LinkedIn' && data.socials.linkedin) link.href = data.socials.linkedin;
                if (label === 'Email' && data.socials.email) link.href = 'mailto:' + data.socials.email;
                if (label === 'GitHub' && data.socials.github) link.href = data.socials.github;
            });
        }
    }
}

function renderAbout(data) {
    // Paragraphs
    const textBlock = document.querySelector('.about-text-block');
    if (textBlock && data.paragraphs && data.paragraphs.length) {
        textBlock.innerHTML = data.paragraphs.map(p => `<p>${p}</p>`).join('');
    }
    // Stats
    const statsContainer = document.querySelector('.about-stats-vertical');
    if (statsContainer && data.stats && data.stats.length) {
        statsContainer.innerHTML = data.stats.map(s => `
            <div class="stat-item-v">
                <span class="stat-number" data-count="${s.value}">0</span>
                <span class="stat-label">${(s.label || '').replace(/\n/g, '<br>')}</span>
            </div>
        `).join('');
    }
}

function renderEducation(items) {
    const grid = document.querySelector('.education-grid');
    if (!grid) return;
    grid.innerHTML = items.map(e => `
        <div class="edu-card">
            <div class="edu-icon">${e.icon || '📚'}</div>
            <h3>${e.title}</h3>
            <p class="edu-place">${e.institution || ''}</p>
            <p class="edu-date">${e.date || ''}</p>
            ${e.description ? `<p class="edu-desc">${e.description}</p>` : ''}
        </div>
    `).join('');
}

function renderSkills(items) {
    const container = document.querySelector('.skills-categories');
    if (!container) return;
    container.innerHTML = items.map(s => `
        <div class="skill-card">
            <div class="skill-card-header">
                <div class="skill-icon-wrapper ${s.colorTheme || 'cyan'}">
                    ${SVG_ICONS[s.iconType] || SVG_ICONS.code}
                </div>
                <h3>${s.category}</h3>
            </div>
            <div class="skill-tags-grid">
                ${(s.tags || []).map(t => `<span class="skill-tag">${t}</span>`).join('')}
            </div>
        </div>
    `).join('');
}

function renderProjects(items) {
    const grid = document.querySelector('.projects-grid');
    if (!grid) return;
    grid.innerHTML = items.map((p, idx) => {
        const gallery = Array.isArray(p.images) && p.images.length
            ? p.images.map(img => typeof img === 'string' ? { src: img, caption: p.title } : img)
            : (p.imageUrl ? [{ src: p.imageUrl, caption: p.title }] : []);
        const topMedia = p.imageUrl
            ? `<img src="${p.imageUrl}" alt="${p.title}" class="project-cover-img" loading="lazy">`
            : `<div class="project-icon-big">${p.icon || '📦'}</div>`;
        const galleryStrip = gallery.length ? `
            <div class="project-gallery-strip" onclick="event.stopPropagation()">
                ${gallery.slice(0, 4).map((g, gIdx) => `
                    <button type="button" class="project-thumb-btn" data-project-idx="${idx}" data-img-idx="${gIdx}" title="${g.caption || p.title}">
                        <img src="${g.src}" alt="${g.caption || p.title}" loading="lazy">
                    </button>
                `).join('')}
                <button type="button" class="project-gallery-more" data-project-idx="${idx}" data-img-idx="0">
                    ${gallery.length > 1 ? `View All (${gallery.length})` : 'View Image'}
                </button>
            </div>
        ` : '';

        return `
        <div class="project-card${p.featured ? ' featured-project' : ''}" onclick="window.open('${p.githubUrl || p.projectUrl || '#'}', '_blank')">
            ${p.featured ? '<div class="featured-ribbon">⭐ Featured</div>' : ''}
            <div class="project-card-top${p.featured ? ' featured-top' : ''}${p.imageUrl ? ' has-cover' : ''}">
                ${topMedia}
            </div>
            <div class="project-card-body">
                <h3>${p.title}</h3>
                ${p.subtitle ? `<p class="project-subtitle">${p.subtitle}</p>` : ''}
                ${p.description ? `<p class="project-desc">${p.description}</p>` : ''}
                <div class="project-tags">
                    ${(p.tags || []).map(t => `<span class="p-tag ${t.color || 'cyan'}">${t.text || t}</span>`).join('')}
                </div>
                ${p.features && p.features.length ? `<ul class="project-features">${p.features.map(f => `<li>${f}</li>`).join('')}</ul>` : ''}
                ${galleryStrip}
                ${p.githubUrl ? `<a href="${p.githubUrl}" target="_blank" class="project-link" onclick="event.stopPropagation()">View on GitHub ${SVG_ICONS.externalLink}</a>` : ''}
            </div>
        </div>
    `;
    }).join('');

    grid.querySelectorAll('[data-project-idx]').forEach(btn => {
        btn.addEventListener('click', (e) => {
            e.stopPropagation();
            const pIdx = parseInt(btn.getAttribute('data-project-idx'), 10);
            const iIdx = parseInt(btn.getAttribute('data-img-idx'), 10) || 0;
            const proj = items[pIdx];
            if (!proj || typeof window.openProjectGallery !== 'function') return;
            const gallery = Array.isArray(proj.images) && proj.images.length
                ? proj.images.map(img => typeof img === 'string' ? { src: img, caption: proj.title } : img)
                : (proj.imageUrl ? [{ src: proj.imageUrl, caption: proj.title }] : []);
            window.openProjectGallery(proj.title, gallery, iIdx);
        });
    });
}

function renderAchievements(items) {
    const container = document.querySelector('.achievement-showcase');
    if (!container) return;
    container.innerHTML = items.map(a => `
        <div class="achievement-card-featured">
            <div class="achievement-glow"></div>
            <div class="achievement-header">
                <div class="achievement-trophy">🏆</div>
                <div class="achievement-title-block">
                    <h3>${a.title}</h3>
                    <p class="achievement-org">${a.organization || ''}</p>
                </div>
            </div>
            <p class="achievement-desc">${a.description || ''}</p>
            ${a.teamName ? `
            <div class="achievement-team">
                <span class="team-label">🚀 ${a.teamName}</span>
                <div class="team-members">
                    ${(a.teamMembers || []).map(m => `<span class="team-member">${m}</span>`).join('')}
                </div>
            </div>` : ''}
            ${a.stats && a.stats.length ? `
            <div class="achievement-stats-row">
                ${a.stats.map(s => `<div class="achievement-stat"><span class="achievement-stat-value">${s.value}</span><span class="achievement-stat-label">${s.label}</span></div>`).join('')}
            </div>` : ''}
            ${a.linkUrl ? `
            <div class="achievement-cta">
                <a href="${a.linkUrl}" target="_blank" class="achievement-link-btn">
                    ${SVG_ICONS.linkedinIcon}
                    ${a.linkLabel || 'View Post'}
                    ${SVG_ICONS.externalLink}
                </a>
            </div>` : ''}
        </div>
    `).join('');
}

function renderCertifications(items) {
    const grid = document.querySelector('.cert-grid');
    if (!grid) return;
    grid.innerHTML = items.map(c => `
        <div class="cert-card">
            <div class="cert-icon">${c.icon || '📜'}</div>
            <h3>${c.title}</h3>
            <p class="cert-issuer">${c.issuer || ''}</p>
        </div>
    `).join('');
}

function renderTestimonials(items) {
    const grid = document.querySelector('.testimonials-grid');
    if (!grid) return;
    // Only render items that have images
    const withImages = items.filter(t => t.imageUrl);
    if (withImages.length === 0) return; // Keep static if no images in Firestore yet
    grid.innerHTML = withImages.map(t => `
        <a href="${t.linkUrl || '#'}" target="_blank" class="testimonial-card">
            <img src="${t.imageUrl}" alt="${t.alt || 'Client testimonial'}" class="testimonial-img" loading="lazy">
            <div class="testimonial-overlay"><span>View on ${(t.platform || 'platform').charAt(0).toUpperCase() + (t.platform || 'platform').slice(1)} ↗</span></div>
        </a>
    `).join('');
}

function renderServices(items) {
    const grid = document.querySelector('.services-grid');
    if (!grid) return;
    grid.innerHTML = items.map(s => `
        <div class="service-card"${s.linkUrl ? ` onclick="window.open('${s.linkUrl}', '_blank')"` : ''}>
            <div class="service-icon">${SERVICE_ICONS[s.iconType] || SERVICE_ICONS.document}</div>
            <h3>${s.title}</h3>
            <p>${s.description || ''}</p>
            <div class="service-tags">${(s.tags || []).map(t => `<span>${t}</span>`).join('')}</div>
        </div>
    `).join('');
}

function renderContact(data) {
    const cards = document.querySelector('.contact-cards');
    if (!cards) return;
    const subtitle = document.querySelector('.contact-subtitle');
    if (subtitle && data.subtitle) subtitle.textContent = data.subtitle;

    // Build contact cards HTML - preserve the exact same structure
    let html = '';
    if (data.email) {
        html += `<a href="mailto:${data.email}" class="contact-card">
            <div class="contact-card-icon email-gradient"><svg width="28" height="28" fill="none" stroke="currentColor" viewBox="0 0 24 24" stroke-width="2"><path d="M3 8l7.89 4.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"/></svg></div>
            <h3>Email</h3><p>${data.email}</p>
        </a>`;
    }
    if (data.socials && data.socials.linkedin) {
        html += `<a href="${data.socials.linkedin}" target="_blank" class="contact-card">
            <div class="contact-card-icon linkedin-gradient"><svg width="28" height="28" fill="currentColor" viewBox="0 0 24 24"><path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z"/></svg></div>
            <h3>LinkedIn</h3><p>yousef-el-basuony</p>
        </a>`;
    }
    if (data.socials && data.socials.github) {
        html += `<a href="${data.socials.github}" target="_blank" class="contact-card">
            <div class="contact-card-icon github-gradient"><svg width="28" height="28" fill="currentColor" viewBox="0 0 24 24"><path d="M12 0c-6.626 0-12 5.373-12 12 0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23.957-.266 1.983-.399 3.003-.404 1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576 4.765-1.589 8.199-6.086 8.199-11.386 0-6.627-5.373-12-12-12z"/></svg></div>
            <h3>GitHub</h3><p>YousefEl-Basuony</p>
        </a>`;
    }
    if (data.location) {
        html += `<div class="contact-card">
            <div class="contact-card-icon location-gradient"><svg width="28" height="28" fill="none" stroke="currentColor" viewBox="0 0 24 24" stroke-width="2"><path d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"/><path d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"/></svg></div>
            <h3>Location</h3><p>${data.location}</p>
        </div>`;
    }
    cards.innerHTML = html;

    // Update footer socials too
    const footerSocials = document.querySelector('.footer-socials');
    if (footerSocials && data.socials) {
        const footerLinks = footerSocials.querySelectorAll('a');
        footerLinks.forEach(link => {
            const label = link.getAttribute('aria-label') || '';
            if (label === 'LinkedIn' && data.socials.linkedin) link.href = data.socials.linkedin;
            if (label === 'GitHub' && data.socials.github) link.href = data.socials.github;
            if (label === 'Email' && data.email) link.href = 'mailto:' + data.email;
        });
    }
}

})();
