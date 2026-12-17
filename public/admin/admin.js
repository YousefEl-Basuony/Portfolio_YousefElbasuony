// ========================================
// Admin Dashboard — Core Logic
// ========================================

(function() {
'use strict';

// ── State ──
let currentSection = 'dashboard-overview';
let currentUser = null;

// ── DOM Refs ──
const $ = id => document.getElementById(id);
const loginScreen = $('loginScreen');
const dashboard = $('dashboard');
const contentWrapper = $('contentWrapper');
const sidebar = $('sidebar');
const toastContainer = $('toastContainer');

// ========================================
// Initialization
// ========================================
document.addEventListener('DOMContentLoaded', () => {
    setupAuth();
    setupSidebar();
    setupModal();
    setupConfirm();
});

// ========================================
// Authentication
// ========================================
function setupAuth() {
    $('loginForm').addEventListener('submit', async (e) => {
        e.preventDefault();
        const email = $('loginEmail').value.trim();
        const password = $('loginPassword').value;
        const btn = $('loginBtn');
        const error = $('loginError');

        error.textContent = '';
        btn.disabled = true;
        btn.querySelector('.btn-text').textContent = 'Signing in...';
        btn.querySelector('.btn-loader').style.display = 'inline-block';

        try {
            await auth.signInWithEmailAndPassword(email, password);
        } catch (err) {
            let msg = 'Authentication failed.';
            if (err.code === 'auth/user-not-found' || err.code === 'auth/wrong-password' || err.code === 'auth/invalid-credential') msg = 'Invalid email or password.';
            else if (err.code === 'auth/too-many-requests') msg = 'Too many attempts. Try again later.';
            error.textContent = msg;
        } finally {
            btn.disabled = false;
            btn.querySelector('.btn-text').textContent = 'Sign In';
            btn.querySelector('.btn-loader').style.display = 'none';
        }
    });

    $('logoutBtn').addEventListener('click', () => auth.signOut());
    $('logoutBtnMobile').addEventListener('click', () => auth.signOut());

    auth.onAuthStateChanged(user => {
        currentUser = user;
        if (user) {
            loginScreen.style.display = 'none';
            dashboard.style.display = 'flex';
            loadSection('dashboard-overview');
        } else {
            loginScreen.style.display = '';
            dashboard.style.display = 'none';
        }
    });
}

// ========================================
// Sidebar Navigation
// ========================================
function setupSidebar() {
    // Nav items
    document.querySelectorAll('.nav-item').forEach(item => {
        item.addEventListener('click', (e) => {
            e.preventDefault();
            const section = item.dataset.section;
            document.querySelectorAll('.nav-item').forEach(n => n.classList.remove('active'));
            item.classList.add('active');
            loadSection(section);
            // Close mobile sidebar
            sidebar.classList.remove('open');
            const backdrop = document.querySelector('.sidebar-backdrop');
            if (backdrop) backdrop.classList.remove('visible');
        });
    });

    // Mobile toggle
    $('sidebarToggle').addEventListener('click', () => {
        sidebar.classList.toggle('open');
        let backdrop = document.querySelector('.sidebar-backdrop');
        if (!backdrop) {
            backdrop = document.createElement('div');
            backdrop.className = 'sidebar-backdrop';
            document.body.appendChild(backdrop);
            backdrop.addEventListener('click', () => {
                sidebar.classList.remove('open');
                backdrop.classList.remove('visible');
            });
        }
        backdrop.classList.toggle('visible');
    });
}

// ========================================
// Section Router
// ========================================
function loadSection(section) {
    currentSection = section;
    contentWrapper.innerHTML = '<div class="loading-placeholder"><div class="spinner"></div><p>Loading...</p></div>';

    switch (section) {
        case 'dashboard-overview': renderDashboardOverview(); break;
        case 'hero-section': renderHeroSection(); break;
        case 'about-section': renderAboutSection(); break;
        case 'education-section': renderCrudSection('education', 'Education', educationFields, educationRender); break;
        case 'skills-section': renderCrudSection('skills', 'Skills', skillsFields, skillsRender); break;
        case 'projects-section': renderCrudSection('projects', 'Projects', projectsFields, projectsRender); break;
        case 'achievements-section': renderCrudSection('achievements', 'Achievements', achievementsFields, achievementsRender); break;
        case 'certifications-section': renderCrudSection('certifications', 'Certifications', certificationsFields, certificationsRender); break;
        case 'testimonials-section': renderCrudSection('testimonials', 'Testimonials', testimonialsFields, testimonialsRender); break;
        case 'services-section': renderCrudSection('services', 'Services', servicesFields, servicesRender); break;
        case 'contact-section': renderContactSection(); break;

        default: contentWrapper.innerHTML = '<p>Section not found.</p>';
    }
}

// ========================================
// Toast Notifications
// ========================================
function showToast(message, type = 'success') {
    const icons = { success: '✅', error: '❌', info: 'ℹ️' };
    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    toast.innerHTML = `<span class="toast-icon">${icons[type] || '✅'}</span><span class="toast-message">${message}</span>`;
    toastContainer.appendChild(toast);
    setTimeout(() => {
        toast.classList.add('removing');
        setTimeout(() => toast.remove(), 300);
    }, 3000);
}

// ========================================
// Modal
// ========================================
function setupModal() {
    $('modalClose').addEventListener('click', closeModal);
    $('modalOverlay').addEventListener('click', (e) => {
        if (e.target === $('modalOverlay')) closeModal();
    });
}
function openModal(title, bodyHtml, footerHtml = '') {
    $('modalTitle').textContent = title;
    $('modalBody').innerHTML = bodyHtml;
    $('modalFooter').innerHTML = footerHtml;
    $('modalOverlay').style.display = 'flex';
    document.body.style.overflow = 'hidden';
}
function closeModal() {
    $('modalOverlay').style.display = 'none';
    document.body.style.overflow = '';
}

// ========================================
// Confirm Dialog
// ========================================
let confirmCallback = null;
function setupConfirm() {
    $('confirmCancel').addEventListener('click', () => { $('confirmOverlay').style.display = 'none'; });
    $('confirmDelete').addEventListener('click', () => {
        $('confirmOverlay').style.display = 'none';
        if (confirmCallback) confirmCallback();
    });
}
function showConfirm(title, message, onConfirm) {
    $('confirmTitle').textContent = title;
    $('confirmMessage').textContent = message;
    confirmCallback = onConfirm;
    $('confirmOverlay').style.display = 'flex';
}

// ========================================
// Firestore Helpers
// ========================================
async function getDoc(collection, docId) {
    const snap = await db.collection(collection).doc(docId).get();
    return snap.exists ? snap.data() : null;
}
async function setDoc(collection, docId, data) {
    await db.collection(collection).doc(docId).set(data, { merge: true });
}
async function getCollection(collection) {
    const snap = await db.collection(collection).orderBy('order', 'asc').get();
    return snap.docs.map(d => ({ id: d.id, ...d.data() }));
}
async function addDoc(collection, data) {
    const ref = await db.collection(collection).add(data);
    return ref.id;
}
async function updateDoc(collection, docId, data) {
    await db.collection(collection).doc(docId).update(data);
}
async function deleteDoc(collection, docId) {
    await db.collection(collection).doc(docId).delete();
}
async function getCollectionCount(collection) {
    const snap = await db.collection(collection).get();
    return snap.size;
}

// ========================================
// Image URL Helper (no Firebase Storage)
// ========================================
// Images are now stored as URLs in Firestore.
// The admin enters an image URL directly (e.g. from Imgur, Google Drive, etc.).

// ========================================
// Dashboard Overview
// ========================================
async function renderDashboardOverview() {
    contentWrapper.innerHTML = `
        <div class="section-header"><h2>Dashboard <span class="accent">Overview</span></h2></div>
        <div class="stat-cards" id="overviewStats">
            <div class="loading-placeholder"><div class="spinner"></div></div>
        </div>
        <div class="admin-card" style="margin-top:1rem">
            <h3 style="margin-bottom:0.75rem">Quick Actions</h3>
            <div style="display:flex;flex-wrap:wrap;gap:0.75rem">
                <button class="btn-primary" onclick="document.querySelector('[data-section=projects-section]').click()">📦 Manage Projects</button>
                <button class="btn-secondary" onclick="document.querySelector('[data-section=hero-section]').click()">⭐ Edit Hero</button>
                <button class="btn-secondary" onclick="document.querySelector('[data-section=hero-section]').click()">🖼️ Manage Images</button>
                <button class="btn-secondary" onclick="window.open('/', '_blank')">🌐 View Portfolio</button>
            </div>
        </div>
        <div class="admin-card" style="margin-top:1rem">
            <h3 style="margin-bottom:0.75rem">Data Seeding</h3>
            <p style="color:var(--text-secondary);font-size:0.9rem;margin-bottom:1rem">If this is your first time, seed your existing portfolio content into Firestore.</p>
            <button class="btn-secondary" id="seedBtn" onclick="runSeed()">🌱 Seed Data to Firestore</button>
        </div>
    `;
    try {
        const [projects, skills, services, education, certs, testimonials, achievements] = await Promise.all([
            getCollectionCount('projects'),
            getCollectionCount('skills'),
            getCollectionCount('services'),
            getCollectionCount('education'),
            getCollectionCount('certifications'),
            getCollectionCount('testimonials'),
            getCollectionCount('achievements'),
        ]);
        $('overviewStats').innerHTML = `
            <div class="stat-card"><div class="stat-card-icon cyan">📦</div><div class="stat-card-info"><h4>${projects}</h4><p>Projects</p></div></div>
            <div class="stat-card"><div class="stat-card-icon purple">💻</div><div class="stat-card-info"><h4>${skills}</h4><p>Skill Categories</p></div></div>
            <div class="stat-card"><div class="stat-card-icon green">💼</div><div class="stat-card-info"><h4>${services}</h4><p>Services</p></div></div>
            <div class="stat-card"><div class="stat-card-icon orange">🎓</div><div class="stat-card-info"><h4>${education}</h4><p>Education</p></div></div>
            <div class="stat-card"><div class="stat-card-icon cyan">📜</div><div class="stat-card-info"><h4>${certs}</h4><p>Certifications</p></div></div>
            <div class="stat-card"><div class="stat-card-icon purple">💬</div><div class="stat-card-info"><h4>${testimonials}</h4><p>Testimonials</p></div></div>
            <div class="stat-card"><div class="stat-card-icon green">🏆</div><div class="stat-card-info"><h4>${achievements}</h4><p>Achievements</p></div></div>
        `;
    } catch (err) {
        $('overviewStats').innerHTML = `<p style="color:var(--text-muted)">Could not load stats. Make sure Firestore is enabled. ${err.message}</p>`;
    }
}

// ========================================
// Hero Section
// ========================================
async function renderHeroSection() {
    contentWrapper.innerHTML = `
        <div class="section-header"><h2>Hero <span class="accent">Section</span></h2></div>
        <div class="admin-card"><div class="loading-placeholder"><div class="spinner"></div><p>Loading hero data...</p></div></div>
    `;
    const data = await getDoc('siteConfig', 'hero') || {};
    contentWrapper.innerHTML = `
        <div class="section-header"><h2>Hero <span class="accent">Section</span></h2></div>
        <div class="admin-card">
            <form id="heroForm" class="admin-form">
                <div class="form-row">
                    <div class="form-group"><label>Name</label><input type="text" id="heroName" value="${esc(data.name || '')}"></div>
                    <div class="form-group"><label>Role</label><input type="text" id="heroRole" value="${esc(data.role || '')}"></div>
                </div>
                <div class="form-group"><label>Description</label><textarea id="heroDesc" rows="3">${esc(data.description || '')}</textarea></div>
                <div class="form-group"><label>Badge Text</label><input type="text" id="heroBadge" value="${esc(data.badgeText || '')}"></div>
                <div class="form-group"><label>CV URL</label><input type="url" id="heroCv" value="${esc(data.cvUrl || '')}"></div>
                <div class="form-group">
                    <label>Typing Titles</label>
                    <div id="heroTitles" class="dynamic-list">${(data.typingTitles || []).map((t,i) => dynamicInput('heroTitle', t, i)).join('')}</div>
                    <button type="button" class="btn-secondary btn-sm" style="margin-top:0.5rem" onclick="addDynamicInput('heroTitles','heroTitle')">+ Add Title</button>
                </div>
                <div class="form-group">
                    <label>Floating Badges</label>
                    <div id="heroBadges" class="dynamic-list">${(data.floatingBadges || []).map((b,i) => `
                        <div class="dynamic-list-item">
                            <input type="text" class="heroBadgeText" value="${esc(b.text || '')}">
                            <select class="heroBadgeColor"><option value="cyan" ${b.color==='cyan'?'selected':''}>Cyan</option><option value="purple" ${b.color==='purple'?'selected':''}>Purple</option><option value="green" ${b.color==='green'?'selected':''}>Green</option><option value="orange" ${b.color==='orange'?'selected':''}>Orange</option></select>
                            <button type="button" class="btn-icon danger" onclick="this.parentElement.remove()"><svg width="16" height="16" fill="none" stroke="currentColor" viewBox="0 0 24 24" stroke-width="2"><path d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"/></svg></button>
                        </div>
                    `).join('')}</div>
                    <button type="button" class="btn-secondary btn-sm" style="margin-top:0.5rem" onclick="addHeroBadge()">+ Add Badge</button>
                </div>
                <div class="form-group">
                    <label>Profile Image URL</label>
                    <input type="url" id="heroImageUrl" value="${esc(data.profileImage || '')}" placeholder="https://example.com/image.jpg">
                    ${data.profileImage ? `<img src="${data.profileImage}" class="image-preview" id="heroImagePreview">` : '<div id="heroImagePreview"></div>'}
                </div>
                <div class="form-group">
                    <label>Social Links</label>
                    <div class="form-row">
                        <div class="form-group"><label>LinkedIn</label><input type="url" id="heroLinkedin" value="${esc((data.socials||{}).linkedin || '')}"></div>
                        <div class="form-group"><label>GitHub</label><input type="url" id="heroGithub" value="${esc((data.socials||{}).github || '')}"></div>
                    </div>
                    <div class="form-group"><label>Email</label><input type="email" id="heroEmail" value="${esc((data.socials||{}).email || '')}"></div>
                </div>
                <div class="form-actions">
                    <button type="submit" class="btn-primary">💾 Save Hero</button>
                </div>
            </form>
        </div>
    `;
    // Image URL preview
    $('heroImageUrl').addEventListener('input', (e) => {
        const url = e.target.value.trim();
        const prevEl = $('heroImagePreview');
        if (url) {
            prevEl.outerHTML = `<img src="${url}" class="image-preview" id="heroImagePreview" onerror="this.style.display='none'">`;
        } else if (prevEl) {
            prevEl.outerHTML = '<div id="heroImagePreview"></div>';
        }
    });
    // Save
    $('heroForm').addEventListener('submit', async (e) => {
        e.preventDefault();
        const titles = [...document.querySelectorAll('.heroTitle')].map(i => i.value).filter(Boolean);
        const badges = [...$('heroBadges').querySelectorAll('.dynamic-list-item')].map(el => ({
            text: el.querySelector('.heroBadgeText').value,
            color: el.querySelector('.heroBadgeColor').value
        })).filter(b => b.text);
        try {
            await setDoc('siteConfig', 'hero', {
                name: $('heroName').value, role: $('heroRole').value, description: $('heroDesc').value,
                badgeText: $('heroBadge').value, cvUrl: $('heroCv').value, typingTitles: titles,
                floatingBadges: badges, profileImage: $('heroImageUrl').value,
                socials: { linkedin: $('heroLinkedin').value, github: $('heroGithub').value, email: $('heroEmail').value },
                updatedAt: firebase.firestore.FieldValue.serverTimestamp()
            });
            showToast('Hero section saved!');
        } catch (err) { showToast('Error: ' + err.message, 'error'); }
    });
}

// ========================================
// About Section
// ========================================
async function renderAboutSection() {
    contentWrapper.innerHTML = `<div class="section-header"><h2>About <span class="accent">Section</span></h2></div><div class="admin-card"><div class="loading-placeholder"><div class="spinner"></div></div></div>`;
    const data = await getDoc('siteConfig', 'about') || {};
    contentWrapper.innerHTML = `
        <div class="section-header"><h2>About <span class="accent">Section</span></h2></div>
        <div class="admin-card">
            <form id="aboutForm" class="admin-form">
                <div class="form-group">
                    <label>Bio Paragraphs</label>
                    <div id="aboutParagraphs" class="dynamic-list">${(data.paragraphs || []).map((p,i) => `<div class="dynamic-list-item"><textarea class="aboutPara" rows="3">${esc(p)}</textarea><button type="button" class="btn-icon danger" onclick="this.parentElement.remove()"><svg width="16" height="16" fill="none" stroke="currentColor" viewBox="0 0 24 24" stroke-width="2"><path d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"/></svg></button></div>`).join('')}</div>
                    <button type="button" class="btn-secondary btn-sm" style="margin-top:0.5rem" onclick="addAboutParagraph()">+ Add Paragraph</button>
                </div>
                <div class="form-group">
                    <label>Statistics</label>
                    <div id="aboutStats" class="dynamic-list">${(data.stats || []).map((s,i) => `
                        <div class="dynamic-list-item">
                            <input type="number" class="aboutStatValue" value="${s.value}" placeholder="Value" style="max-width:80px">
                            <input type="text" class="aboutStatLabel" value="${esc(s.label)}" placeholder="Label (e.g. Projects Completed)">
                            <button type="button" class="btn-icon danger" onclick="this.parentElement.remove()"><svg width="16" height="16" fill="none" stroke="currentColor" viewBox="0 0 24 24" stroke-width="2"><path d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"/></svg></button>
                        </div>
                    `).join('')}</div>
                    <button type="button" class="btn-secondary btn-sm" style="margin-top:0.5rem" onclick="addAboutStat()">+ Add Statistic</button>
                </div>
                <div class="form-actions"><button type="submit" class="btn-primary">💾 Save About</button></div>
            </form>
        </div>
    `;
    $('aboutForm').addEventListener('submit', async (e) => {
        e.preventDefault();
        const paragraphs = [...document.querySelectorAll('.aboutPara')].map(t => t.value).filter(Boolean);
        const stats = [...$('aboutStats').querySelectorAll('.dynamic-list-item')].map(el => ({
            value: parseInt(el.querySelector('.aboutStatValue').value) || 0,
            label: el.querySelector('.aboutStatLabel').value
        })).filter(s => s.label);
        try {
            await setDoc('siteConfig', 'about', { paragraphs, stats, updatedAt: firebase.firestore.FieldValue.serverTimestamp() });
            showToast('About section saved!');
        } catch (err) { showToast('Error: ' + err.message, 'error'); }
    });
}

// ========================================
// Contact Section
// ========================================
async function renderContactSection() {
    contentWrapper.innerHTML = `<div class="section-header"><h2>Contact <span class="accent">Info</span></h2></div><div class="admin-card"><div class="loading-placeholder"><div class="spinner"></div></div></div>`;
    const data = await getDoc('siteConfig', 'contact') || {};
    contentWrapper.innerHTML = `
        <div class="section-header"><h2>Contact <span class="accent">Info</span></h2></div>
        <div class="admin-card">
            <form id="contactForm" class="admin-form">
                <div class="form-group"><label>Email</label><input type="email" id="contactEmail" value="${esc(data.email || '')}"></div>
                <div class="form-group"><label>Location</label><input type="text" id="contactLocation" value="${esc(data.location || '')}"></div>
                <div class="form-group"><label>Contact Subtitle</label><textarea id="contactSubtitle" rows="2">${esc(data.subtitle || '')}</textarea></div>
                <h4 style="margin-top:1rem;margin-bottom:0.5rem;color:var(--text-secondary)">Social Links</h4>
                <div class="form-row">
                    <div class="form-group"><label>LinkedIn</label><input type="url" id="contactLinkedin" value="${esc((data.socials||{}).linkedin || '')}"></div>
                    <div class="form-group"><label>GitHub</label><input type="url" id="contactGithub" value="${esc((data.socials||{}).github || '')}"></div>
                </div>
                <div class="form-row">
                    <div class="form-group"><label>Khamsat</label><input type="url" id="contactKhamsat" value="${esc((data.socials||{}).khamsat || '')}"></div>
                    <div class="form-group"><label>Mostaql</label><input type="url" id="contactMostaql" value="${esc((data.socials||{}).mostaql || '')}"></div>
                </div>
                <div class="form-actions"><button type="submit" class="btn-primary">💾 Save Contact</button></div>
            </form>
        </div>
    `;
    $('contactForm').addEventListener('submit', async (e) => {
        e.preventDefault();
        try {
            await setDoc('siteConfig', 'contact', {
                email: $('contactEmail').value, location: $('contactLocation').value,
                subtitle: $('contactSubtitle').value,
                socials: { linkedin: $('contactLinkedin').value, github: $('contactGithub').value, khamsat: $('contactKhamsat').value, mostaql: $('contactMostaql').value },
                updatedAt: firebase.firestore.FieldValue.serverTimestamp()
            });
            showToast('Contact info saved!');
        } catch (err) { showToast('Error: ' + err.message, 'error'); }
    });
}

// ========================================
// Generic CRUD Section Builder
// ========================================

// Field definitions for each collection
const educationFields = [
    { key: 'title', label: 'Title', type: 'text', required: true },
    { key: 'institution', label: 'Institution', type: 'text' },
    { key: 'date', label: 'Date', type: 'text' },
    { key: 'description', label: 'Description', type: 'textarea' },
    { key: 'icon', label: 'Icon (emoji)', type: 'text', placeholder: '🎓' },
];
const educationRender = (item) => `<span class="data-item-icon">${item.icon || '📚'}</span><div class="data-item-info"><h4>${esc(item.title)}</h4><p>${esc(item.institution || '')} · ${esc(item.date || '')}</p></div>`;

const skillsFields = [
    { key: 'category', label: 'Category Name', type: 'text', required: true },
    { key: 'colorTheme', label: 'Color Theme', type: 'select', options: ['cyan', 'purple', 'green', 'orange'] },
    { key: 'iconType', label: 'Icon Type', type: 'select', options: ['server', 'desktop', 'lightning', 'code'] },
    { key: 'tags', label: 'Skill Tags', type: 'tags' },
];
const skillsRender = (item) => `<div class="data-item-info"><h4>${esc(item.category)}</h4><p>${(item.tags || []).slice(0,4).join(', ')}${(item.tags||[]).length > 4 ? '...' : ''}</p></div><span class="data-item-badge">${(item.tags||[]).length} skills</span>`;

const projectsFields = [
    { key: 'title', label: 'Title', type: 'text', required: true },
    { key: 'subtitle', label: 'Subtitle', type: 'text' },
    { key: 'description', label: 'Description', type: 'textarea' },
    { key: 'icon', label: 'Icon (emoji)', type: 'text', placeholder: '📦' },
    { key: 'githubUrl', label: 'GitHub URL', type: 'url' },
    { key: 'projectUrl', label: 'Project URL', type: 'url' },
    { key: 'featured', label: 'Featured', type: 'checkbox' },
    { key: 'tags', label: 'Tech Tags', type: 'tagColors' },
    { key: 'features', label: 'Features', type: 'stringList' },
    { key: 'imageUrl', label: 'Project Image URL', type: 'imageUrl' },
];
const projectsRender = (item) => `<span class="data-item-icon">${item.icon || '📦'}</span><div class="data-item-info"><h4>${esc(item.title)}${item.featured ? '<span class="data-item-badge featured">⭐ Featured</span>' : ''}</h4><p>${esc(item.subtitle || '')}</p></div>`;

const achievementsFields = [
    { key: 'title', label: 'Title', type: 'text', required: true },
    { key: 'organization', label: 'Organization', type: 'text' },
    { key: 'description', label: 'Description', type: 'textarea' },
    { key: 'teamName', label: 'Team Name', type: 'text' },
    { key: 'teamMembers', label: 'Team Members', type: 'stringList' },
    { key: 'stats', label: 'Statistics', type: 'statsList' },
    { key: 'linkUrl', label: 'Link URL', type: 'url' },
    { key: 'linkLabel', label: 'Link Label', type: 'text' },
];
const achievementsRender = (item) => `<div class="data-item-info"><h4>🏆 ${esc(item.title)}</h4><p>${esc(item.organization || '')}</p></div>`;

const certificationsFields = [
    { key: 'title', label: 'Title', type: 'text', required: true },
    { key: 'issuer', label: 'Issuer', type: 'text' },
    { key: 'icon', label: 'Icon (emoji)', type: 'text', placeholder: '📜' },
];
const certificationsRender = (item) => `<span class="data-item-icon">${item.icon || '📜'}</span><div class="data-item-info"><h4>${esc(item.title)}</h4><p>${esc(item.issuer || '')}</p></div>`;

const testimonialsFields = [
    { key: 'alt', label: 'Alt Text', type: 'text' },
    { key: 'linkUrl', label: 'Link URL', type: 'url' },
    { key: 'platform', label: 'Platform', type: 'select', options: ['khamsat', 'mostaql', 'other'] },
    { key: 'imageUrl', label: 'Testimonial Image URL', type: 'imageUrl' },
];
const testimonialsRender = (item) => `${item.imageUrl ? `<img src="${item.imageUrl}" class="data-item-thumb">` : ''}<div class="data-item-info"><h4>${esc(item.alt || 'Testimonial')}</h4><p>${esc(item.platform || '')} · <a href="${esc(item.linkUrl || '#')}" target="_blank" style="color:var(--accent)">View</a></p></div>`;

const servicesFields = [
    { key: 'title', label: 'Title', type: 'text', required: true },
    { key: 'description', label: 'Description', type: 'textarea' },
    { key: 'iconType', label: 'Icon Type', type: 'select', options: ['document', 'server', 'lightning'] },
    { key: 'tags', label: 'Tags', type: 'tags' },
    { key: 'linkUrl', label: 'Link URL', type: 'url' },
];
const servicesRender = (item) => `<div class="data-item-info"><h4>${esc(item.title)}</h4><p>${esc(item.description || '').substring(0, 80)}${(item.description||'').length > 80 ? '...' : ''}</p></div>`;


async function renderCrudSection(collection, label, fields, renderFn) {
    contentWrapper.innerHTML = `
        <div class="section-header">
            <h2>${label} <span class="accent">Management</span></h2>
            <button class="btn-primary" id="addItemBtn">+ Add ${label.replace(/s$/, '')}</button>
        </div>
        <div id="dataListContainer"><div class="loading-placeholder"><div class="spinner"></div><p>Loading ${label.toLowerCase()}...</p></div></div>
    `;

    let items = [];
    try { items = await getCollection(collection); } catch(e) { /* empty collection */ }

    function renderList() {
        const container = $('dataListContainer');
        if (items.length === 0) {
            container.innerHTML = `<div class="empty-state"><span class="empty-icon">📭</span><p>No ${label.toLowerCase()} yet.</p></div>`;
            return;
        }
        container.innerHTML = `<div class="data-list">${items.map((item, idx) => `
            <div class="data-item" data-id="${item.id}">
                <div class="data-item-order">
                    <button onclick="moveCrudItem('${collection}', '${item.id}', 'up')" title="Move up"><svg width="14" height="14" fill="none" stroke="currentColor" viewBox="0 0 24 24" stroke-width="2"><path d="M5 15l7-7 7 7"/></svg></button>
                    <button onclick="moveCrudItem('${collection}', '${item.id}', 'down')" title="Move down"><svg width="14" height="14" fill="none" stroke="currentColor" viewBox="0 0 24 24" stroke-width="2"><path d="M19 9l-7 7-7-7"/></svg></button>
                </div>
                ${renderFn(item)}
                <div class="data-item-actions">
                    <button class="btn-icon" title="Edit" onclick="editCrudItem('${collection}', '${item.id}')"><svg width="16" height="16" fill="none" stroke="currentColor" viewBox="0 0 24 24" stroke-width="2"><path d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"/></svg></button>
                    <button class="btn-icon danger" title="Delete" onclick="deleteCrudItem('${collection}', '${item.id}', '${esc(item.title || item.category || item.alt || label)}')"><svg width="16" height="16" fill="none" stroke="currentColor" viewBox="0 0 24 24" stroke-width="2"><path d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"/></svg></button>
                </div>
            </div>
        `).join('')}</div>`;
    }
    renderList();

    // Store in window for reuse
    window._crudState = { collection, label, fields, renderFn, items, renderList };

    $('addItemBtn').addEventListener('click', () => openCrudModal(collection, label, fields, null));
}

// ── Open CRUD modal (add/edit) ──
window.openCrudModal = function(collection, label, fields, itemId) {
    const state = window._crudState;
    const item = itemId ? state.items.find(i => i.id === itemId) : {};
    const isEdit = !!itemId;
    const title = isEdit ? `Edit ${label.replace(/s$/, '')}` : `Add ${label.replace(/s$/, '')}`;

    let formHtml = '<form id="crudModalForm" class="admin-form">';
    fields.forEach(f => {
        const val = item[f.key] ?? '';
        if (f.type === 'text' || f.type === 'url' || f.type === 'email') {
            formHtml += `<div class="form-group"><label>${f.label}${f.required ? ' *' : ''}</label><input type="${f.type}" class="crud-field" data-key="${f.key}" value="${esc(val)}" placeholder="${f.placeholder || ''}" ${f.required ? 'required' : ''}></div>`;
        } else if (f.type === 'textarea') {
            formHtml += `<div class="form-group"><label>${f.label}</label><textarea class="crud-field" data-key="${f.key}" rows="3">${esc(val)}</textarea></div>`;
        } else if (f.type === 'select') {
            formHtml += `<div class="form-group"><label>${f.label}</label><select class="crud-field" data-key="${f.key}">${f.options.map(o => `<option value="${o}" ${val === o ? 'selected' : ''}>${o}</option>`).join('')}</select></div>`;
        } else if (f.type === 'checkbox') {
            formHtml += `<div class="checkbox-group"><input type="checkbox" class="crud-field" data-key="${f.key}" id="crudCb_${f.key}" ${val ? 'checked' : ''}><label for="crudCb_${f.key}">${f.label}</label></div>`;
        } else if (f.type === 'tags') {
            const tags = val || [];
            formHtml += `<div class="form-group"><label>${f.label}</label><div class="form-tags" id="crudTags_${f.key}">${tags.map(t => `<span class="form-tag">${esc(t)}<span class="tag-remove" onclick="this.parentElement.remove()">×</span></span>`).join('')}</div><div class="tag-input-wrapper"><input type="text" id="crudTagInput_${f.key}" placeholder="Type and press Add"><button type="button" class="btn-secondary btn-sm" onclick="addTag('${f.key}')">Add</button></div></div>`;
        } else if (f.type === 'tagColors') {
            const tags = val || [];
            formHtml += `<div class="form-group"><label>${f.label}</label><div class="dynamic-list" id="crudTagColors_${f.key}">${tags.map(t => `<div class="dynamic-list-item"><input type="text" class="tcText" value="${esc(t.text || '')}"><select class="tcColor"><option value="cyan" ${t.color==='cyan'?'selected':''}>Cyan</option><option value="purple" ${t.color==='purple'?'selected':''}>Purple</option><option value="green" ${t.color==='green'?'selected':''}>Green</option><option value="orange" ${t.color==='orange'?'selected':''}>Orange</option></select><button type="button" class="btn-icon danger" onclick="this.parentElement.remove()">×</button></div>`).join('')}</div><button type="button" class="btn-secondary btn-sm" style="margin-top:0.5rem" onclick="addTagColor('${f.key}')">+ Add Tag</button></div>`;
        } else if (f.type === 'stringList') {
            const list = val || [];
            formHtml += `<div class="form-group"><label>${f.label}</label><div class="dynamic-list" id="crudStringList_${f.key}">${list.map(s => `<div class="dynamic-list-item"><input type="text" class="slItem" value="${esc(s)}"><button type="button" class="btn-icon danger" onclick="this.parentElement.remove()">×</button></div>`).join('')}</div><button type="button" class="btn-secondary btn-sm" style="margin-top:0.5rem" onclick="addStringListItem('${f.key}')">+ Add</button></div>`;
        } else if (f.type === 'statsList') {
            const list = val || [];
            formHtml += `<div class="form-group"><label>${f.label}</label><div class="dynamic-list" id="crudStatsList_${f.key}">${list.map(s => `<div class="dynamic-list-item"><input type="text" class="stValue" value="${esc(s.value)}" placeholder="Value" style="max-width:100px"><input type="text" class="stLabel" value="${esc(s.label)}" placeholder="Label"><button type="button" class="btn-icon danger" onclick="this.parentElement.remove()">×</button></div>`).join('')}</div><button type="button" class="btn-secondary btn-sm" style="margin-top:0.5rem" onclick="addStatsListItem('${f.key}')">+ Add Stat</button></div>`;
        } else if (f.type === 'imageUrl') {
            formHtml += `<div class="form-group"><label>${f.label}</label><input type="url" class="crud-field" data-key="${f.key}" id="crudImageUrl_${f.key}" value="${esc(val)}" placeholder="https://example.com/image.jpg">${val ? `<img src="${val}" class="image-preview" id="crudImagePreview_${f.key}">` : `<div id="crudImagePreview_${f.key}"></div>`}</div>`;
        }
    });
    formHtml += '</form>';

    const footerHtml = `<button class="btn-secondary" onclick="closeModal()">Cancel</button><button class="btn-primary" id="crudSaveBtn">💾 ${isEdit ? 'Update' : 'Save'}</button>`;

    openModal(title, formHtml, footerHtml);

    // Image URL preview handlers
    fields.filter(f => f.type === 'imageUrl').forEach(f => {
        const urlInput = document.getElementById(`crudImageUrl_${f.key}`);
        if (urlInput) {
            urlInput.addEventListener('input', (e) => {
                const url = e.target.value.trim();
                const prevEl = document.getElementById(`crudImagePreview_${f.key}`);
                if (url) {
                    prevEl.outerHTML = `<img src="${url}" class="image-preview" id="crudImagePreview_${f.key}" onerror="this.style.display='none'">`;
                } else if (prevEl) {
                    prevEl.outerHTML = `<div id="crudImagePreview_${f.key}"></div>`;
                }
            });
        }
    });

    // Tag input enter key
    fields.filter(f => f.type === 'tags').forEach(f => {
        const input = document.getElementById(`crudTagInput_${f.key}`);
        if (input) input.addEventListener('keypress', (e) => { if (e.key === 'Enter') { e.preventDefault(); addTag(f.key); } });
    });

    // Save handler
    document.getElementById('crudSaveBtn').addEventListener('click', async () => {
        const data = {};
        document.querySelectorAll('.crud-field').forEach(el => {
            const key = el.dataset.key;
            if (el.type === 'checkbox') data[key] = el.checked;
            else data[key] = el.value;
        });
        // Collect tags
        fields.filter(f => f.type === 'tags').forEach(f => {
            const container = document.getElementById(`crudTags_${f.key}`);
            data[f.key] = [...container.querySelectorAll('.form-tag')].map(t => t.textContent.replace('×', '').trim());
        });
        // Collect tagColors
        fields.filter(f => f.type === 'tagColors').forEach(f => {
            const container = document.getElementById(`crudTagColors_${f.key}`);
            data[f.key] = [...container.querySelectorAll('.dynamic-list-item')].map(el => ({
                text: el.querySelector('.tcText').value,
                color: el.querySelector('.tcColor').value
            })).filter(t => t.text);
        });
        // Collect stringList
        fields.filter(f => f.type === 'stringList').forEach(f => {
            const container = document.getElementById(`crudStringList_${f.key}`);
            data[f.key] = [...container.querySelectorAll('.slItem')].map(i => i.value).filter(Boolean);
        });
        // Collect statsList
        fields.filter(f => f.type === 'statsList').forEach(f => {
            const container = document.getElementById(`crudStatsList_${f.key}`);
            data[f.key] = [...container.querySelectorAll('.dynamic-list-item')].map(el => ({
                value: el.querySelector('.stValue').value,
                label: el.querySelector('.stLabel').value
            })).filter(s => s.value || s.label);
        });

        // Validate required
        for (const f of fields) {
            if (f.required && !data[f.key]) { showToast(`${f.label} is required`, 'error'); return; }
        }

        try {
            if (isEdit) {
                data.updatedAt = firebase.firestore.FieldValue.serverTimestamp();
                await updateDoc(collection, itemId, data);
                const idx = state.items.findIndex(i => i.id === itemId);
                if (idx >= 0) state.items[idx] = { ...state.items[idx], ...data };
                showToast(`${label.replace(/s$/, '')} updated!`);
            } else {
                data.order = state.items.length;
                data.createdAt = firebase.firestore.FieldValue.serverTimestamp();
                const id = await addDoc(collection, data);
                state.items.push({ id, ...data });
                showToast(`${label.replace(/s$/, '')} added!`);
            }
            closeModal();
            state.renderList();
        } catch (err) { showToast('Error: ' + err.message, 'error'); }
    });
};

window.editCrudItem = function(collection, itemId) {
    const state = window._crudState;
    openCrudModal(collection, state.label, state.fields, itemId);
};

window.deleteCrudItem = function(collection, itemId, name) {
    showConfirm('Delete Item', `Are you sure you want to delete "${name}"? This cannot be undone.`, async () => {
        try {
            await deleteDoc(collection, itemId);
            const state = window._crudState;
            state.items = state.items.filter(i => i.id !== itemId);
            state.renderList();
            showToast('Item deleted!');
        } catch (err) { showToast('Error: ' + err.message, 'error'); }
    });
};

window.moveCrudItem = async function(collection, itemId, direction) {
    const state = window._crudState;
    const idx = state.items.findIndex(i => i.id === itemId);
    const swapIdx = direction === 'up' ? idx - 1 : idx + 1;
    if (swapIdx < 0 || swapIdx >= state.items.length) return;

    // Swap in array
    [state.items[idx], state.items[swapIdx]] = [state.items[swapIdx], state.items[idx]];

    // Update orders in Firestore
    try {
        const batch = db.batch();
        state.items.forEach((item, i) => {
            batch.update(db.collection(collection).doc(item.id), { order: i });
            item.order = i;
        });
        await batch.commit();
        state.renderList();
    } catch (err) { showToast('Error reordering', 'error'); }
};

// ── Dynamic input helpers (global) ──
window.addTag = function(key) {
    const input = document.getElementById(`crudTagInput_${key}`);
    const container = document.getElementById(`crudTags_${key}`);
    const val = input.value.trim();
    if (!val) return;
    container.insertAdjacentHTML('beforeend', `<span class="form-tag">${esc(val)}<span class="tag-remove" onclick="this.parentElement.remove()">×</span></span>`);
    input.value = '';
    input.focus();
};
window.addTagColor = function(key) {
    const container = document.getElementById(`crudTagColors_${key}`);
    container.insertAdjacentHTML('beforeend', `<div class="dynamic-list-item"><input type="text" class="tcText" placeholder="Tag name"><select class="tcColor"><option value="cyan">Cyan</option><option value="purple">Purple</option><option value="green">Green</option><option value="orange">Orange</option></select><button type="button" class="btn-icon danger" onclick="this.parentElement.remove()">×</button></div>`);
};
window.addStringListItem = function(key) {
    const container = document.getElementById(`crudStringList_${key}`);
    container.insertAdjacentHTML('beforeend', `<div class="dynamic-list-item"><input type="text" class="slItem" placeholder="Enter value"><button type="button" class="btn-icon danger" onclick="this.parentElement.remove()">×</button></div>`);
};
window.addStatsListItem = function(key) {
    const container = document.getElementById(`crudStatsList_${key}`);
    container.insertAdjacentHTML('beforeend', `<div class="dynamic-list-item"><input type="text" class="stValue" placeholder="Value" style="max-width:100px"><input type="text" class="stLabel" placeholder="Label"><button type="button" class="btn-icon danger" onclick="this.parentElement.remove()">×</button></div>`);
};
window.addDynamicInput = function(containerId, className) {
    const container = document.getElementById(containerId);
    container.insertAdjacentHTML('beforeend', `<div class="dynamic-list-item"><input type="text" class="${className}" placeholder="Enter value"><button type="button" class="btn-icon danger" onclick="this.parentElement.remove()"><svg width="16" height="16" fill="none" stroke="currentColor" viewBox="0 0 24 24" stroke-width="2"><path d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"/></svg></button></div>`);
};
window.addHeroBadge = function() {
    $('heroBadges').insertAdjacentHTML('beforeend', `
        <div class="dynamic-list-item">
            <input type="text" class="heroBadgeText" placeholder="Badge text">
            <select class="heroBadgeColor"><option value="cyan">Cyan</option><option value="purple">Purple</option><option value="green">Green</option><option value="orange">Orange</option></select>
            <button type="button" class="btn-icon danger" onclick="this.parentElement.remove()"><svg width="16" height="16" fill="none" stroke="currentColor" viewBox="0 0 24 24" stroke-width="2"><path d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"/></svg></button>
        </div>
    `);
};
window.addAboutParagraph = function() {
    $('aboutParagraphs').insertAdjacentHTML('beforeend', `<div class="dynamic-list-item"><textarea class="aboutPara" rows="3" placeholder="Enter paragraph"></textarea><button type="button" class="btn-icon danger" onclick="this.parentElement.remove()"><svg width="16" height="16" fill="none" stroke="currentColor" viewBox="0 0 24 24" stroke-width="2"><path d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"/></svg></button></div>`);
};
window.addAboutStat = function() {
    $('aboutStats').insertAdjacentHTML('beforeend', `<div class="dynamic-list-item"><input type="number" class="aboutStatValue" placeholder="Value" style="max-width:80px"><input type="text" class="aboutStatLabel" placeholder="Label"><button type="button" class="btn-icon danger" onclick="this.parentElement.remove()"><svg width="16" height="16" fill="none" stroke="currentColor" viewBox="0 0 24 24" stroke-width="2"><path d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"/></svg></button></div>`);
};

function dynamicInput(className, value, index) {
    return `<div class="dynamic-list-item"><input type="text" class="${className}" value="${esc(value)}"><button type="button" class="btn-icon danger" onclick="this.parentElement.remove()"><svg width="16" height="16" fill="none" stroke="currentColor" viewBox="0 0 24 24" stroke-width="2"><path d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"/></svg></button></div>`;
}

// ========================================
// Images Section — Removed (no Firebase Storage)
// ========================================
// Images are now managed as URLs directly in each section's form.
// No standalone image upload gallery is needed.

// ========================================
// Seed function (global)
// ========================================
window.runSeed = async function() {
    if (!currentUser) { showToast('Please log in first', 'error'); return; }
    showConfirm('Seed Data', 'This will populate Firestore with your portfolio data. Existing data will NOT be overwritten. Continue?', async () => {
        try {
            showToast('Seeding data...', 'info');
            await seedPortfolioData();
            showToast('Data seeded successfully! 🎉');
            loadSection('dashboard-overview');
        } catch (err) { showToast('Seed error: ' + err.message, 'error'); }
    });
};

// ========================================
// Utility
// ========================================
function esc(str) {
    if (typeof str !== 'string') return '';
    return str.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');
}

})();
