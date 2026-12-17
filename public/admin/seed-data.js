// ========================================
// Seed Data — Migrate hardcoded portfolio content to Firestore
// Run once from the Admin Dashboard
// ========================================

async function seedPortfolioData() {
    // Check if data already exists to prevent overwriting
    const heroDoc = await db.collection('siteConfig').doc('hero').get();
    if (heroDoc.exists) {
        console.log('Data already seeded. Skipping to prevent overwrite.');
        return;
    }

    const batch1 = db.batch();

    // ── Hero ──
    batch1.set(db.collection('siteConfig').doc('hero'), {
        name: 'Yousef Mohamed El-Basuony',
        role: 'Instructor & Coach at DEPI',
        description: 'Passionate about building innovative software solutions, coaching developers, and creating scalable backend systems with Node.js, Python, and AI-powered architectures.',
        badgeText: 'Available for Freelance Work',
        cvUrl: 'https://drive.google.com/file/d/1nGBhVBRA2mIx0_rblJSNrguF_juYuXl6/view?usp=sharing',
        typingTitles: [
            'Software Engineer',
            'Backend Node.js Developer',
            'DEPI Instructor & Coach',
            'Python Developer',
            '.NET Backend Developer',
            'AI Engineer'
        ],
        profileImage: '',
        floatingBadges: [
            { text: 'Node.js', color: 'cyan' },
            { text: 'Python & AI', color: 'purple' },
            { text: '.NET Backend', color: 'green' },
            { text: 'DEPI Coach', color: 'orange' }
        ],
        socials: {
            linkedin: 'https://www.linkedin.com/in/yousef-el-basuony/',
            github: 'https://github.com/YousefEl-Basuony',
            email: 'youssefmohamedelbasouny@gmail.com'
        },
        createdAt: firebase.firestore.FieldValue.serverTimestamp()
    });

    // ── About ──
    batch1.set(db.collection('siteConfig').doc('about'), {
        paragraphs: [
            "I'm <strong>Yousef Mohamed El-Basuony</strong>, a Software Engineer with a strong passion for problem-solving and mathematics. I love transforming complex ideas into clean, efficient applications.",
            "Currently, I work as a <strong>Freelance Instructor & Coach at DEPI (Round 4)</strong>, helping trainees improve their technical skills, freelancing experience, and project-building journey.",
            "I completed Level 1 training with the <strong>Digital Cubs of Egypt</strong> initiative and successfully graduated from the Mobile Application Development track at the <strong>Digital Egypt Pioneers Initiative (DEPI)</strong>.",
            "I also completed a <strong>Frontend Development internship at the National Telecommunication Institute (NTI)</strong>, where I gained hands-on experience in frontend technologies and modern web development.",
            "My technical interests include <strong>Backend Development using Node.js and Python (FastAPI)</strong>, AI-powered systems with LangGraph and RAG architectures, and building scalable software solutions. I continuously work on strengthening my skills by building real-world projects and exploring modern technologies.",
            "Recently, I achieved <strong>Top 3 at Creative Mansoura</strong> with Team NeuroX for the <strong>Materna AI</strong> project — an AI-powered Clinical Decision Support System for maternal health, at the Orange Digital Center × Creativa competition."
        ],
        stats: [
            { value: 5, label: 'Projects\nCompleted' },
            { value: 4, label: 'Years\nLearning' },
            { value: 7, label: 'Technologies\nMastered' },
            { value: 3, label: 'Team\nProjects' }
        ],
        createdAt: firebase.firestore.FieldValue.serverTimestamp()
    });

    // ── Contact ──
    batch1.set(db.collection('siteConfig').doc('contact'), {
        email: 'youssefmohamedelbasouny@gmail.com',
        location: 'Cairo, Egypt',
        subtitle: "I'm always interested in discussing new opportunities, collaborating on projects, or connecting with fellow developers.",
        socials: {
            linkedin: 'https://www.linkedin.com/in/yousef-el-basuony/',
            github: 'https://github.com/YousefEl-Basuony',
            khamsat: 'https://khamsat.com/user/yousefelbasuony',
            mostaql: 'https://mostaql.com/u/yousefelbasuony/reviews'
        },
        createdAt: firebase.firestore.FieldValue.serverTimestamp()
    });

    await batch1.commit();
    console.log('Batch 1 (siteConfig) committed.');

    // ── Education ──
    const educationData = [
        { title: "Bachelor's in Computer Science", institution: 'M.E.T Academy, Mansoura, Egypt', date: 'Oct 2024 – Present', description: 'Currently pursuing degree with focus on software engineering and backend development.', icon: '🎓', order: 0 },
        { title: 'Frontend Development Internship', institution: 'National Telecommunication Institute (NTI)', date: 'Completed', description: 'Hands-on experience in frontend technologies and modern web development.', icon: '💼', order: 1 },
        { title: 'High School Diploma', institution: 'Samannoud Secondary School', date: '2021 – 2024', description: '', icon: '📚', order: 2 },
    ];
    for (const item of educationData) {
        item.createdAt = firebase.firestore.FieldValue.serverTimestamp();
        await db.collection('education').add(item);
    }
    console.log('Education seeded.');

    // ── Skills ──
    const skillsData = [
        { category: 'Backend (Node.js)', colorTheme: 'cyan', iconType: 'server', tags: ['Node.js', 'Express.js', 'REST APIs', 'MongoDB', 'PostgreSQL', 'JWT Authentication', 'Middleware', 'MVC Architecture', 'npm & Packages'], order: 0 },
        { category: 'Backend (Python & .NET)', colorTheme: 'purple', iconType: 'desktop', tags: ['Python', 'FastAPI', 'C# (.NET)', 'SQL Server', 'Database Design', 'Entity Framework', 'LINQ', 'API Design', 'Software Architecture'], order: 1 },
        { category: 'AI & Machine Learning', colorTheme: 'green', iconType: 'lightning', tags: ['LangGraph', 'Multi-Agent Systems', 'RAG Pipelines', 'Qdrant Vector DB', 'Cohere Reranking', 'LLM Integration', 'Vision OCR', 'Clinical AI'], order: 2 },
        { category: 'Frontend & Tools', colorTheme: 'orange', iconType: 'code', tags: ['HTML5 & CSS3', 'JavaScript', 'Next.js', 'React', 'TypeScript', 'Git & GitHub', 'Docker', 'Postman', 'VS Code', 'Agile/Scrum'], order: 3 },
    ];
    for (const item of skillsData) {
        item.createdAt = firebase.firestore.FieldValue.serverTimestamp();
        await db.collection('skills').add(item);
    }
    console.log('Skills seeded.');

    // ── Projects ──
    const projectsData = [
        {
            title: 'Materna AI — CDSS', subtitle: 'AI-Powered Clinical Decision Support System',
            description: 'Advanced multi-agent CDSS for maternal health and pregnancy risk triage. Combines LangGraph state-machine agents, deterministic ACOG preeclampsia engines, multimodal vision OCR for lab reports, and WHO guideline-grounded RAG with real-time early-warning monitoring.',
            icon: '🏥', githubUrl: 'https://github.com/YousefEl-Basuony/medical-system', projectUrl: '',
            featured: true, order: 0, imageUrl: '',
            tags: [{ text: 'Python', color: 'purple' }, { text: 'FastAPI', color: 'cyan' }, { text: 'Next.js', color: 'green' }, { text: 'LangGraph', color: 'orange' }, { text: 'Qdrant', color: 'purple' }, { text: 'Cohere', color: 'cyan' }],
            features: ['7-Agent LangGraph Autonomous Engine', '100% Clinical Sensitivity — Zero False Negatives', 'Sub-second Latency (948ms) with RAG + Reranking', '🏆 Top 3 at Creative Mansoura']
        },
        {
            title: 'Taiba Center', subtitle: 'Radiology Center Management System',
            description: 'A complete desktop clinic management system for the Taybah Radiology Center with full RBAC, patient management, medical reports, appointment scheduling, and employee management.',
            icon: '🏥', githubUrl: 'https://github.com/YousefEl-Basuony/Radiology-Center-Management-System', projectUrl: '',
            featured: false, order: 1, imageUrl: '',
            tags: [{ text: 'C# .NET', color: 'purple' }, { text: 'SQL Server', color: 'green' }, { text: 'WinForms', color: 'cyan' }, { text: 'RBAC', color: 'orange' }],
            features: ['Role-Based Access Control', 'Patient & Appointment Management', 'Medical Reports & Employee Dashboard']
        },
        {
            title: 'Velora Cafe', subtitle: 'Full Stack Web App',
            description: 'A modern cafe management system with user authentication, interactive menu, ordering system, and profile management.',
            icon: '☕', githubUrl: 'https://github.com/YousefEl-Basuony/VELORA-CAFE', projectUrl: '',
            featured: false, order: 2, imageUrl: '',
            tags: [{ text: 'HTML5/CSS3/JS', color: 'cyan' }, { text: 'PHP', color: 'purple' }, { text: 'MySQL', color: 'orange' }],
            features: ['Secure User Authentication', 'Interactive Menu & Ordering', 'Profile Management']
        },
        {
            title: 'Movie App', subtitle: 'Android Application',
            description: 'A modern Android app for browsing movies and series built with Kotlin and Jetpack Compose with clean UI and dynamic backgrounds.',
            icon: '🎬', githubUrl: 'https://github.com/YousefEl-Basuony/MovieApp', projectUrl: '',
            featured: false, order: 3, imageUrl: '',
            tags: [{ text: 'Kotlin', color: 'cyan' }, { text: 'Jetpack Compose', color: 'purple' }, { text: 'Firebase', color: 'green' }],
            features: ['Featured Movies & Categories', 'Browse by Genres', 'REST API Integration']
        },
        {
            title: 'SQL Management System', subtitle: 'Desktop Application',
            description: 'Windows Forms application connected to SQL Server for managing business data with CRUD operations, validation, and reporting.',
            icon: '🗄️', githubUrl: 'https://github.com/YousefEl-Basuony/WindowsFormsApp1', projectUrl: '',
            featured: false, order: 4, imageUrl: '',
            tags: [{ text: 'C# WinForms', color: 'cyan' }, { text: 'SQL Server', color: 'green' }, { text: 'ADO.NET', color: 'purple' }],
            features: ['Complete CRUD Operations', 'Advanced SQL Queries', 'Data Reporting & Export']
        }
    ];
    for (const item of projectsData) {
        item.createdAt = firebase.firestore.FieldValue.serverTimestamp();
        await db.collection('projects').add(item);
    }
    console.log('Projects seeded.');

    // ── Achievements ──
    const achievementsData = [
        {
            title: 'Top 3 — Creative Mansoura',
            organization: 'Orange Digital Center × Creativa — مراكز إبداع مصر الرقمية',
            description: 'Achieved Top 3 placement at the Creative Mansoura hackathon with Team NeuroX for the Materna project — an AI-powered Clinical Decision Support System for maternal health. Built using Multi-AI Agents and RAG pipelines.',
            teamName: 'Team NeuroX',
            teamMembers: ['Yousef El-Basuony', 'Ali Khalid Ali Khalid', 'Mo Khattab', 'Sayed Elmasry', 'Khaled Elsaeed'],
            stats: [
                { value: '100%', label: 'Clinical Sensitivity' },
                { value: '0', label: 'False Negatives' },
                { value: '948ms', label: 'Latency' },
                { value: '7', label: 'AI Agents' }
            ],
            linkUrl: 'https://lnkd.in/eE5updV3',
            linkLabel: 'View LinkedIn Post',
            order: 0,
            createdAt: firebase.firestore.FieldValue.serverTimestamp()
        }
    ];
    for (const item of achievementsData) {
        await db.collection('achievements').add(item);
    }
    console.log('Achievements seeded.');

    // ── Certifications ──
    const certsData = [
        { title: 'Android Development with Kotlin', issuer: 'Digital Egypt Pioneers Initiative (DEPI)', icon: '🏆', order: 0 },
        { title: '2nd Place - Backend Track', issuer: 'Technical Gates Competition', icon: '🥈', order: 1 },
        { title: '.NET Backend Development', issuer: 'M.E.T Learn Certification', icon: '📜', order: 2 },
        { title: 'Programming Basics', issuer: 'Digital Egypt Cubs Initiative', icon: '💡', order: 3 },
        { title: 'Frontend Development', issuer: 'National Telecommunication Institute (NTI)', icon: '🌐', order: 4 },
        { title: 'Problem Solving & Algorithms', issuer: 'Various Online Platforms', icon: '🧩', order: 5 },
    ];
    for (const item of certsData) {
        item.createdAt = firebase.firestore.FieldValue.serverTimestamp();
        await db.collection('certifications').add(item);
    }
    console.log('Certifications seeded.');

    // ── Testimonials ──
    const testimonialsData = [
        { alt: 'Sajad N. — 5-star review on Khamsat', linkUrl: 'https://khamsat.com/data/data-entry/3660762', platform: 'khamsat', imageUrl: '', order: 0 },
        { alt: 'Client testimonial', linkUrl: 'https://khamsat.com/data/data-entry/3660762', platform: 'khamsat', imageUrl: '', order: 1 },
        { alt: 'Client testimonial', linkUrl: 'https://khamsat.com/data/data-entry/3660762', platform: 'khamsat', imageUrl: '', order: 2 },
        { alt: 'Client testimonial', linkUrl: 'https://khamsat.com/data/data-entry/3660762', platform: 'khamsat', imageUrl: '', order: 3 },
        { alt: 'Client testimonial', linkUrl: 'https://mostaql.com/u/yousefelbasuony/reviews', platform: 'mostaql', imageUrl: '', order: 4 },
        { alt: 'Client testimonial', linkUrl: 'https://mostaql.com/u/yousefelbasuony/reviews', platform: 'mostaql', imageUrl: '', order: 5 },
        { alt: 'Client testimonial', linkUrl: 'https://mostaql.com/u/yousefelbasuony/reviews', platform: 'mostaql', imageUrl: '', order: 6 },
    ];
    for (const item of testimonialsData) {
        item.createdAt = firebase.firestore.FieldValue.serverTimestamp();
        await db.collection('testimonials').add(item);
    }
    console.log('Testimonials seeded.');

    // ── Services ──
    const servicesData = [
        { title: 'Data Entry & Web Scraping', description: 'Professional data entry on Excel and websites. High accuracy, fast delivery, and strict data organization.', iconType: 'document', tags: ['Excel', 'Web Scraping', 'Data Entry'], linkUrl: 'https://khamsat.com/data/data-entry/3660762', order: 0 },
        { title: 'Backend API Development', description: 'Scalable, secure backend APIs using Node.js, Express, Python FastAPI, and robust database management with MongoDB & PostgreSQL.', iconType: 'server', tags: ['Node.js', 'Python', 'FastAPI', 'MongoDB'], linkUrl: 'https://mostaql.com/u/yousefelbasuony', order: 1 },
        { title: 'AI-Powered Solutions', description: 'Custom AI agents, RAG pipelines, and intelligent automation systems using LangGraph, vector databases, and LLM orchestration.', iconType: 'lightning', tags: ['LangGraph', 'RAG', 'AI Agents', 'LLMs'], linkUrl: 'https://mostaql.com/u/yousefelbasuony', order: 2 },
    ];
    for (const item of servicesData) {
        item.createdAt = firebase.firestore.FieldValue.serverTimestamp();
        await db.collection('services').add(item);
    }
    console.log('Services seeded.');

    console.log('✅ All data seeded successfully!');
}
