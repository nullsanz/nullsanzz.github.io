export type Lang = 'id' | 'en';

export type ZoneId =
  | 'about'
  | 'process'
  | 'skills'
  | 'projects'
  | 'multimedia'
  | 'certificates'
  | 'terminal'
  | 'contact';

export interface ProjectItem {
  id: string;
  categories: Array<'web' | 'bot' | 'ai' | 'media'>;
  badge: string;
  badgeBg: string;
  runtimeLabel: string;
  title: string;
  description: { id: string; en: string };
  tags: string[];
  footerDomain: string;
  ctaLabel: { id: string; en: string };
  ctaUrl: string;
  ctaBg: string;
  communityLinks?: Array<{ label: string; url: string; accent?: string }>;
}

export interface ProcessStep {
  id: 'Idea' | 'Design' | 'Code' | 'Ship';
  tabLabel: string;
  title: { id: string; en: string };
  description: { id: string; en: string };
  bg: string;
}

export interface SkillGroup {
  id: string;
  icon: string;
  iconBg: string;
  title: string;
  items: string[];
}

export interface CertificateItem {
  id: string;
  badge: string;
  badgeBg: string;
  title: string;
  period: string;
  description: { id: string; en: string };
  imageUrl: string;
  lightboxTitle: string;
}

export const PROFILE_INFO = {
  name: 'Lukmanul Hakim',
  alias: 'Nullsanz',
  brand: 'null.cloud',
  location: 'Karawang, Jawa Barat, Indonesia',
  avatarUrl:
    'https://res.cloudinary.com/onxx2eka/image/upload/f_auto,q_auto:good,w_600,c_limit/nullsanz-portfolio/avatar/lukman-ut-2026.jpg',
  cvUrl: 'https://drive.google.com/file/d/17XVc3APcLqBIikroOj8fSLbPgQH3HmnY/view?usp=drive_link',
  whatsapp: '6285718532060',
  whatsappDisplay: '+62 857-1853-2060',
  email: 'tsanlikar701@gmail.com',
  roles: [
    'FULLSTACK WEB DEVELOPER',
    'WHATSAPP BOT ARCHITECT',
    'AI SYSTEMS & GEMINI ENGINEER',
    'LINUX VPS & DEVOPS MASTER',
    'MULTIMEDIA & VIDEOGRAPHER',
  ],
  socials: [
    { label: 'LINKEDIN', url: 'https://www.linkedin.com/in/lukmanul-hakim-586658309' },
    { label: 'GITHUB', url: 'https://github.com/nullsanz' },
    { label: 'INSTAGRAM', url: 'https://www.instagram.com/nullsanzz' },
    { label: 'FACEBOOK', url: 'https://www.facebook.com/anul.cekep' },
  ],
  metrics: [
    { value: '8+', label: { id: 'Software Projects', en: 'Software Projects' }, bg: '#FFE66D' },
    { value: '3', label: { id: 'WA Bot Engines', en: 'WA Bot Engines' }, bg: '#4ECDC4' },
    { value: '99.9%', label: { id: 'VPS Uptime', en: 'VPS Uptime' }, bg: '#FF6B6B' },
    { value: '43', label: { id: 'Media Works', en: 'Media Works' }, bg: '#C4B5FD' },
  ],
  bioSummary: {
    id: 'Software Engineer & Multimedia Specialist. Merancang ekosistem bot WhatsApp skala besar (Baileys WebSocket), integrasi Google GenAI (Gemini Flash Multimodal), encoding video FFmpeg 60 FPS, serta platform web modern yang cepat, tangguh, dan berkarakter.',
    en: 'Software Engineer & Multimedia Specialist. Designing production WhatsApp Baileys automation ecosystems, Google GenAI multimodal verification pipelines, 60 FPS FFmpeg media workflows, and expressive web applications.',
  },
  aboutStory: {
    id: [
      'Berangkat dari kejuruan Multimedia di SMKN 1 Jatisari dan kepemimpinan 2 periode sebagai Ketua Divisi IT OSIS, saya mengasah kemampuan visual, kepemimpinan, dan komunikasi teknis.',
      'Evolusi saya berlanjut ke arsitektur software kompleks: mengelola bot WhatsApp multi-group Baileys, integrasi Google GenAI multimodal untuk verifikasi berkas loker, manajemen server Linux VPS mandiri dengan PM2, hingga pembuatan aplikasi Smart TV Android & web app modern.',
    ],
    en: [
      'Starting from a Multimedia background at SMKN 1 Jatisari and serving two terms as Head of IT Division in Student Council (OSIS), I honed visual storytelling, leadership, and technical coordination.',
      'My engineering journey evolved into production software architecture: multi-group WhatsApp Baileys automation, Google GenAI multimodal recruitment verification, Linux VPS + PM2 operations, and modern web + Smart TV applications.',
    ],
  },
  specializations: [
    {
      num: '01',
      title: 'WhatsApp Automation Architecture',
      desc: {
        id: 'Baileys WebSocket, Puppeteer Chromium, anti-race condition, LID resolver, dan stabilitas 24/7 di VPS.',
        en: 'Baileys WebSocket, Puppeteer Chromium, anti-race condition locking, LID resolution, and 24/7 VPS stability.',
      },
    },
    {
      num: '02',
      title: 'AI & Phone Intelligence',
      desc: {
        id: 'Google Gemini AI multimodal vision (.cekloker) + Dual Truecaller & GetContact scraping intel + Cloudflare failover.',
        en: 'Google Gemini multimodal vision verification + Dual Truecaller & GetContact phone intel + Cloudflare failover.',
      },
    },
    {
      num: '03',
      title: 'High-Speed Media & Web',
      desc: {
        id: 'React, Next.js, Vite, TailwindCSS, pdf-lib client-side, dan kompresi FFmpeg 60 FPS BT.709.',
        en: 'React, Next.js, Vite, TailwindCSS, client-side pdf-lib, and 60 FPS BT.709 FFmpeg compression.',
      },
    },
  ],
};

export const PROCESS_STEPS: ProcessStep[] = [
  {
    id: 'Idea',
    tabLabel: '01. IDEA & LOGIC',
    bg: '#FFE66D',
    title: { id: 'STRATEGI & ARSITEKTUR', en: 'STRATEGY & ARCHITECTURE' },
    description: {
      id: 'Menganalisis kebutuhan sistem secara mendalam, memetakan skema database Firebase, mencegah race condition di event WebSocket, dan merancang prompt AI yang aman dari halusinasi.',
      en: 'Deeply analyzing system requirements, mapping Firebase schemas, preventing WebSocket race conditions, and engineering grounded AI prompts.',
    },
  },
  {
    id: 'Design',
    tabLabel: '02. DESIGN SYSTEM',
    bg: '#4ECDC4',
    title: { id: 'UI/UX BERKARAKTER', en: 'EXPRESSIVE UI/UX' },
    description: {
      id: 'Membangun antarmuka yang berani, fungsional, dan responsif. Menghindari template generik, mengutamakan kontras tinggi, navigasi intuitif, dan kenyamanan pengguna di mobile maupun desktop.',
      en: 'Crafting bold, memorable, responsive interfaces beyond generic templates with strong contrast and effortless desktop/mobile navigation.',
    },
  },
  {
    id: 'Code',
    tabLabel: '03. CODE & BUILD',
    bg: '#FF9F1C',
    title: { id: 'CLEAN CODE & ZERO-BLOAT', en: 'CLEAN CODE & ZERO-BLOAT' },
    description: {
      id: 'Menulis kode modern modular ES6+, TypeScript, React, Node.js, dan Vite. Memanfaatkan client-side processing (pdf-lib, Canvas, Three.js prosedural) untuk menghemat bandwidth dan menjaga privasi.',
      en: 'Writing clean modular TypeScript, React, Node.js, and Vite code with client-side processing (pdf-lib, Canvas, procedural Three.js) for speed and privacy.',
    },
  },
  {
    id: 'Ship',
    tabLabel: '04. DEPLOY & AUTOMATE',
    bg: '#C4B5FD',
    title: { id: 'DEPLOY VPS & 24/7 PM2', en: 'VPS DEPLOY & 24/7 PM2' },
    description: {
      id: 'Deploy ke Linux VPS Ubuntu & Vercel edge, isolasi service PM2 (bot-loker-bray, bot-saluran, vps-panel), streaming pipeline aman, dan CDN media global Cloudinary.',
      en: 'Deploying across Ubuntu Linux VPS and Vercel edge with isolated PM2 services, streaming media pipelines, and global Cloudinary CDN.',
    },
  },
];

export const SKILL_GROUPS: SkillGroup[] = [
  {
    id: 'frontend',
    icon: '💻',
    iconBg: '#FFE66D',
    title: 'FRONTEND DEV',
    items: ['React.js', 'TypeScript', 'Vite', 'Next.js', 'Three.js / R3F', 'TailwindCSS', 'HTML5 Canvas', 'pdf-lib Engine'],
  },
  {
    id: 'backend',
    icon: '⚙️',
    iconBg: '#FF6B6B',
    title: 'BACKEND & BOTS',
    items: ['Node.js', 'Express.js', 'Baileys WebSocket', 'Puppeteer Headless', 'FFmpeg Core', 'REST APIs', 'OAuth 2.0 Flow'],
  },
  {
    id: 'cloud',
    icon: '☁️',
    iconBg: '#C4B5FD',
    title: 'CLOUD & DEVOPS',
    items: ['Linux VPS Ubuntu', 'PM2 Process Mgr', 'Firebase RTDB', 'Cloudinary CDN', 'Vercel Deploy', 'Apps Script', 'Git & GitHub'],
  },
  {
    id: 'ai',
    icon: '🤖',
    iconBg: '#CBF3F0',
    title: 'AI & INTEL',
    items: ['Google GenAI (Gemini)', 'Cloudflare Workers AI', 'Vision Multimodal', 'Multi-Key Cascade', 'Truecaller Scraper', 'GetContact Tags', 'Anti-Scam Engine'],
  },
  {
    id: 'mobile',
    icon: '📺',
    iconBg: '#FF9F1C',
    title: 'MOBILE & TV',
    items: ['React Native', 'Expo SDK 54', 'Android TV APK', 'D-Pad Focus Engine', 'Watchdog Failover', 'WebView Sandboxing'],
  },
  {
    id: 'multimedia',
    icon: '🎨',
    iconBg: '#6EE7B7',
    title: 'MULTIMEDIA',
    items: ['Premiere Pro', 'Photoshop', 'After Effects', 'CorelDraw', 'Studio Pas Foto A4', 'Color Grading'],
  },
];

export const SOFTWARE_PROJECTS: ProjectItem[] = [
  {
    id: 'bot-loker-bray',
    categories: ['bot', 'ai'],
    badge: 'BOT WA & SALURAN',
    badgeBg: '#FF6B6B',
    runtimeLabel: 'PM2 LIVE 24/7',
    title: 'Bot WhatsApp Loker Bray v2.0 & Forwarder Saluran',
    description: {
      id: 'Backend bot WhatsApp berskala besar berbasis Baileys WebSocket terintegrasi agregator Saluran Resmi WA. Mengelola multi-grup & saluran informasi loker terpercaya, auto-ACC join anti-race condition, query lowongan RAG real-time, analisis berkas multimodal Google Gemini + Cloudflare failover (.cekloker), dan dual-engine phone intelligence (Truecaller + GetContact).',
      en: 'Production multi-group WhatsApp Baileys backend & Channel forwarder with anti-race-condition join approval, real-time RAG job grounding, multimodal Gemini + Cloudflare failover (.cekloker), and Truecaller + GetContact phone intelligence.',
    },
    tags: ['Node.js', 'Baileys', 'Gemini AI', 'Truecaller', 'Puppeteer', 'Firebase'],
    footerDomain: '3 GC + Saluran',
    ctaLabel: { id: 'SALURAN RESMI ➔', en: 'OFFICIAL CHANNEL ➔' },
    ctaUrl: 'https://whatsapp.com/channel/0029Vb8paaO6buMC6R2RoL2T',
    ctaBg: '#FFE66D',
    communityLinks: [
      { label: 'Saluran WA', url: 'https://whatsapp.com/channel/0029Vb8paaO6buMC6R2RoL2T', accent: '#FF6B6B' },
      { label: 'Grup WA 1', url: 'https://chat.whatsapp.com/Kf7eyeg3kcJFTt69HCPhh1' },
      { label: 'Grup WA 2', url: 'https://chat.whatsapp.com/FrMMZ3MRF0AFZDPoZSnEH0' },
      { label: 'Grup WA 3', url: 'https://chat.whatsapp.com/CZoXRjchOKwFRCoLPelTsK' },
    ],
  },
  {
    id: 'shortlink-studio',
    categories: ['web'],
    badge: 'WEB PLATFORM',
    badgeBg: '#FFE66D',
    runtimeLabel: 'LIVE PRODUCTION',
    title: 'Shortlink Studio & Cute Redirect',
    description: {
      id: 'Platform penyingkat URL bermerek kustom di link.anull.cloud. Dilengkapi proteksi password admin, generator QR code live, pelacakan klik Firebase Realtime DB, serta halaman redirect super cepat (<0.05s) dengan animasi roket lucu hardware-accelerated.',
      en: 'Custom branded URL shortener with admin guard, live QR code generation, Firebase click tracking, and ultra-fast redirect animations.',
    },
    tags: ['React', 'Vite', 'Firebase DB', 'TailwindCSS'],
    footerDomain: 'qr.anull.cloud/link',
    ctaLabel: { id: 'BUKA STUDIO ➔', en: 'OPEN STUDIO ➔' },
    ctaUrl: 'https://qr.anull.cloud/link',
    ctaBg: '#4ECDC4',
  },
  {
    id: 'cv-builder-ats',
    categories: ['web', 'ai'],
    badge: 'SAAS WEB APP',
    badgeBg: '#4ECDC4',
    runtimeLabel: 'LIVE PRODUCTION',
    title: 'CV Builder ATS-Friendly (14 Template)',
    description: {
      id: 'Generator CV modern dengan 14 template standar HRD (Harvard, Ahmad Jober, Baskara). Fitur auto-fill AI dari scan foto CV lama (Google Gemini), modal cropper foto 3:4, dynamic two-way data binding, dan export PDF A4 clean margin zero-blank page.',
      en: 'Modern ATS CV generator with 14 HR-ready templates, AI auto-fill from scanned CVs, 3:4 photo cropper, and clean A4 PDF export.',
    },
    tags: ['React', 'html2pdf.js', 'Gemini AI', 'Cropper'],
    footerDomain: 'lokerbrayy.anull.cloud',
    ctaLabel: { id: 'BUKA CV BUILDER ➔', en: 'OPEN BUILDER ➔' },
    ctaUrl: 'https://lokerbrayy.anull.cloud/cv-builder',
    ctaBg: '#FF6B6B',
  },
  {
    id: 'anull-streaming',
    categories: ['web', 'media'],
    badge: 'SMART TV & WEB',
    badgeBg: '#C4B5FD',
    runtimeLabel: 'LIVE PRODUCTION',
    title: 'Anull Streaming Film & TV APK',
    description: {
      id: 'Aplikasi streaming film bioskop multi-server untuk Web dan Smart TV Android. Dilengkapi sistem watchdog auto-failover 12 detik, remote D-Pad focus ring overlay 3.5px neon glow layer teratas, strict ad-blocking whitelist, dan keyboard TV interaktif.',
      en: 'Multi-server movie streaming platform for Web & Android Smart TV featuring a 12s watchdog failover, D-Pad focus engine, and ad-block whitelist.',
    },
    tags: ['React Native', 'Expo SDK 54', 'Android TV', 'Next.js'],
    footerDomain: 'Smart TV App',
    ctaLabel: { id: 'NONTON STREAMING ➔', en: 'OPEN APP ➔' },
    ctaUrl: 'https://anull-streaming.vercel.app/',
    ctaBg: '#C4B5FD',
  },
  {
    id: 'video-compressor',
    categories: ['bot', 'media'],
    badge: 'VIDEO SUITE',
    badgeBg: '#FF9F1C',
    runtimeLabel: 'BOT & APPS',
    title: 'Video Compressor Suite (Bot, Web, EXE & APK)',
    description: {
      id: 'Ekosistem kompresi video multi-platform (Bot WhatsApp FFmpeg, Web FFmpeg WASM kompres.anull.cloud, Windows EXE, dan Android APK). Preset khusus Status WA 1080p60 <= 15 MB (.khususwa), IG Story 60 FPS murni dengan BT.709 matrix anti-pudar.',
      en: 'Multi-platform FFmpeg compression suite (WA Bot, Client-side Web WASM, Windows EXE, Android APK) with 1080p60 WA Auto-Fit & BT.709 color preservation.',
    },
    tags: ['FFmpeg Core', 'WebAssembly', 'Windows EXE', 'Android APK', 'BT.709'],
    footerDomain: 'kompres.anull.cloud',
    ctaLabel: { id: 'BUKA KOMPRESOR ➔', en: 'OPEN STUDIO ➔' },
    ctaUrl: 'https://kompres.anull.cloud/',
    ctaBg: '#FF9F1C',
  },
  {
    id: 'doc-merger',
    categories: ['web'],
    badge: 'DOCUMENT UTILITY',
    badgeBg: '#4ECDC4',
    runtimeLabel: 'LIVE PRODUCTION',
    title: 'Document Merger & Compressor PDF',
    description: {
      id: 'Aplikasi penggabung berkas lamaran kerja (KTP, Ijazah, CV, SKCK, Transkrip) 100% client-side via pdf-lib. Menjamin privasi dokumen tanpa upload ke server luar dengan drag & drop visual reordering dan kompresi output <1MB.',
      en: '100% client-side PDF document merger & compressor via pdf-lib with drag-and-drop page reordering under 1MB.',
    },
    tags: ['pdf-lib', 'pdfjs-dist', 'React', 'TailwindCSS'],
    footerDomain: 'lokerbrayy.anull.cloud',
    ctaLabel: { id: 'GABUNGKAN PDF ➔', en: 'MERGE PDF ➔' },
    ctaUrl: 'https://lokerbrayy.anull.cloud/doc-merger',
    ctaBg: '#4ECDC4',
  },
  {
    id: 'qr-studio',
    categories: ['web', 'media'],
    badge: 'GRAPHIC STUDIO',
    badgeBg: '#FF6B6B',
    runtimeLabel: 'LIVE PRODUCTION',
    title: 'QR Code Generator & Branded Studio (4000px Ultra HD)',
    description: {
      id: 'Studio generator QR Code kustom beresolusi hingga 4000x4000px (300 DPI siap cetak kemasan). Dilengkapi pola dots kustom, eye frame, gradasi warna HEX, logo tengah dengan Error Correction Level H (30%), export PNG HD & SVG vektor.',
      en: 'Branded QR code studio outputting up to 4000x4000px PNG & vector SVG with custom dot patterns, HEX gradients, and centered logos.',
    },
    tags: ['Canvas 2D', 'qrcode.react', 'React', 'SVG Vector', 'Level H (30%)'],
    footerDomain: 'qr.anull.cloud',
    ctaLabel: { id: 'GENERATE QR HD ➔', en: 'OPEN STUDIO ➔' },
    ctaUrl: 'https://qr.anull.cloud/',
    ctaBg: '#FF6B6B',
  },
  {
    id: 'test-brayy',
    categories: ['web'],
    badge: 'TESTING PLATFORM',
    badgeBg: '#FFE66D',
    runtimeLabel: 'LIVE PRODUCTION',
    title: 'Test Brayy - Platform Psikotes Karir',
    description: {
      id: 'Platform latihan simulasi psikotes industri kerja (12 modul termasuk Tes Koran Kraepelin 50 baris SVG kurva, PAPI Kostick 20 dimensi kerja, DISC, logika spasial, & leaderboard live).',
      en: 'Interactive industrial psychotest simulator covering Kraepelin curves, PAPI Kostick radar, DISC, spatial logic, and real-time leaderboards.',
    },
    tags: ['React', 'SVG Charts', 'Firebase', 'TailwindCSS'],
    footerDomain: 'testbrayy.anull.cloud',
    ctaLabel: { id: 'SIMULASI PSIKOTES ➔', en: 'START TEST ➔' },
    ctaUrl: 'https://testbrayy.anull.cloud/',
    ctaBg: '#FFE66D',
  },
];

export const CERTIFICATES: CertificateItem[] = [
  {
    id: 'preshion',
    badge: 'PKL INDUSTRI',
    badgeBg: '#FFE66D',
    title: 'PT. PRESHION ENGPLAS',
    period: 'Sep 2022 – Des 2022',
    description: {
      id: 'Praktik industri manufaktur plastik presisi, standar 5R, dan operasional pabrik.',
      en: 'Industrial internship in precision plastic manufacturing, 5R discipline, and factory operations.',
    },
    imageUrl:
      'https://res.cloudinary.com/s6fg76lj/image/upload/f_auto,q_auto:good,w_1200,c_limit/nullsanz-portfolio/certificates/sertifikat',
    lightboxTitle: 'Sertifikat PKL PT Preshion Engplas',
  },
  {
    id: 'osis',
    badge: 'KEPEMIMPINAN IT',
    badgeBg: '#FF6B6B',
    title: 'OSIS SMKN 1 JATISARI',
    period: '2022 – 2024 (2 Periode)',
    description: {
      id: 'Ketua Divisi Teknik Informasi Telekomunikasi: live broadcasting & multimedia.',
      en: 'Head of Information & Telecommunications Division: live event broadcasting and school multimedia.',
    },
    imageUrl:
      'https://res.cloudinary.com/s6fg76lj/image/upload/f_auto,q_auto:good,w_1200,c_limit/nullsanz-portfolio/certificates/sertifikat2',
    lightboxTitle: 'Sertifikat Ketua Divisi TIT OSIS SMKN 1 Jatisari',
  },
  {
    id: 'ukk-front',
    badge: 'STANDAR NASIONAL',
    badgeBg: '#4ECDC4',
    title: 'SERTIFIKAT UKK (DEPAN)',
    period: 'Desember 2024',
    description: {
      id: 'Sertifikasi kelayakan kompetensi desain grafis, editing audio visual & animasi.',
      en: 'National Vocational Competency Certification in graphic design, audiovisual editing, and animation.',
    },
    imageUrl:
      'https://res.cloudinary.com/s6fg76lj/image/upload/f_auto,q_auto:good,w_1200,c_limit/nullsanz-portfolio/certificates/sertifikat3',
    lightboxTitle: 'Sertifikat Uji Kompetensi Keahlian (Depan)',
  },
  {
    id: 'ukk-back',
    badge: 'TRANSKRIP NILAI',
    badgeBg: '#C4B5FD',
    title: 'TRANSKRIP UKK (BELAKANG)',
    period: 'Desember 2024',
    description: {
      id: 'Lembar penilaian teknis resmi dari penguji asesor industri independen.',
      en: 'Official technical evaluation transcript graded by independent industry assessors.',
    },
    imageUrl:
      'https://res.cloudinary.com/s6fg76lj/image/upload/f_auto,q_auto:good,w_1200,c_limit/nullsanz-portfolio/certificates/sertifikat4',
    lightboxTitle: 'Transkrip Nilai Uji Kompetensi Keahlian (Belakang)',
  },
];

export const TERMINAL_COMMANDS: Record<string, string[]> = {
  help: [
    'Daftar perintah yang tersedia:',
    '  about    - Ringkasan profil Lukmanul Hakim',
    '  skills   - Matriks keahlian & stack teknologi',
    '  projects - Ekosistem 8+ software & bot WhatsApp unggulan',
    '  media    - Koleksi 43 karya multimedia & video',
    '  vps      - Status server cloud Linux VPS (PM2 Cluster)',
    '  contact  - Hubungi langsung via WhatsApp / Email / GitHub',
    '  clear    - Bersihkan layar terminal',
  ],
  about: [
    '[PROFILE] Lukmanul Hakim (Nullsanz)',
    '• Fullstack Developer & AI Systems Engineer berbasis di Karawang.',
    '• Spesialis Baileys WebSocket, Google GenAI + Cloudflare Failover, FFmpeg 60fps & Interactive 3D Web.',
  ],
  skills: [
    '[STACK] Technical Capabilities:',
    '• Frontend : React 19, TypeScript, Three.js / R3F, Vite, Next.js, TailwindCSS, pdf-lib',
    '• Backend  : Node.js, Express, Baileys, Puppeteer, FFmpeg Ultra HD',
    '• Cloud/DB : Linux VPS (PM2), Firebase RTDB, Vercel, Cloudinary CDN',
    '• AI/Intel : Google GenAI Cascade, Cloudflare Workers AI, Truecaller + GetContact Intel',
  ],
  projects: [
    '[PROJECTS] 8 Flagship Production Systems:',
    '1. [Bot WA & Saluran] Bot Loker Bray v2.0 (Gemini AI + Cloudflare + Phone Intel)',
    '2. [Platform] Shortlink Studio qr.anull.cloud/link',
    '3. [SaaS] CV Builder ATS-Friendly (14 Templates + AI Auto-Fill)',
    '4. [App] Anull Streaming Smart TV (Expo TV APK & D-Pad Remote)',
    '5. [Video Suite] Video Compressor (VPS Bot + Web WASM + EXE + APK)',
    '6. [Utility] Document Merger PDF (100% Client-Side pdf-lib)',
    '7. [Studio] QR Code Generator (4000px Ultra HD, SVG & PNG)',
    '8. [Testing] Test Brayy (Simulasi Psikotes Kraepelin, PAPI Kostick & Matematika)',
  ],
  media: [
    '[MEDIA] Multimedia Portfolio (43 Works):',
    '• 16 Videografi (2 YouTube HD Landscape + 14 Google Drive Vertical Shorts)',
    '• 9 Desain Banner Kuliner & Promosi',
    '• 6 Desain Name Tag & Kalender Cetak',
    '• 12 Fotografi Studio & Outdoor Portrait',
  ],
  vps: [
    '[VPS] Linux Cloud Infrastructure:',
    '• Node: Ubuntu Server LTS + Nginx SSL',
    '• PM2 Services: bot-loker-bray (ID 2), bot-saluran (ID 3), figcraft-server (ID 4), github-mcp (ID 1), vps-panel (ID 0)',
    '• Status: [ONLINE] 24/7 (Zero Error Log & Controlled Memory)',
  ],
  contact: [
    '[CONTACT] Kontak Resmi:',
    '• WhatsApp : +62 857-1853-2060 (https://wa.me/6285718532060)',
    '• Email    : tsanlikar701@gmail.com',
    '• GitHub   : https://github.com/nullsanz',
    '• LinkedIn : https://www.linkedin.com/in/lukmanul-hakim-586658309',
  ],
};
