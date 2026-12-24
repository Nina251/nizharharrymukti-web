/* Data proyek. Urutan di sini = urutan di halaman projects.html.
   - featured: true  → tampil di beranda (maks. 3; kalau kurang, diisi proyek berikutnya)
   - liveUrl         → tombol "Live Demo" + tautan di deskripsi (untuk proyek yang sudah di Vercel)
   - video           → tombol "Watch demo" + pemutar video saat sampul diklik (untuk proyek tanpa Vercel)
   - cover / coverPhone / coverPhone2 → tangkapan layar asli dari aplikasinya (assets/projects/)
   - repo            → nama repo di github.com/<GITHUB_USER>/ ; tanggal update dibaca langsung dari GitHub */
window.GITHUB_USER = 'Nina251';

window.PROJECTS = [
  {
    id: 'rujukku',
    title: 'RujukKu',
    kind: 'Web + Mobile',
    context: 'Solo build',
    role: 'Fullstack developer',
    featured: true,
    summary: 'A health-referral system linking clinics, hospitals and patients: a Laravel web dashboard for staff and a Flutter app for patients.',
    description: [
      'RujukKu digitises the referral flow between healthcare facilities. Clinic and hospital staff work in a Laravel web dashboard where they register patients, send referrals to a destination hospital with a specialty and priority, review incoming referrals, upload referral documents and read reports per period.',
      'Patients use a Flutter app on their phone. They activate their account with a one-time code from their clinic, then follow each referral\'s status and visit schedule, find hospitals and clinics on an OpenStreetMap map, keep their documents in one place and manage their BPJS details. Both sides share one REST API.'
    ],
    features: [
      'Incoming and outgoing referrals with status, priority and visit scheduling',
      'Patient accounts unlocked by a one-time activation code',
      'Facility search with filters and an OpenStreetMap map',
      'Document uploads, verification and per-period reports'
    ],
    stack: ['Laravel 13', 'Flutter', 'MySQL', 'REST API', 'Dart', 'PHP 8.4'],
    language: 'Dart', langColor: '#00B4AB',
    repo: 'RujukKu',
    cover: 'assets/projects/rujukku-web.webp',
    coverPhone: 'assets/projects/rujukku-app.webp',
    tone: 't2',
    video: 'assets/projects/rujukku-demo.webm',
    videoPoster: 'assets/projects/rujukku-poster.webp',
    videoLength: '1:30',
    videoCaption: 'Narrated walkthrough, recorded from the running app: the staff dashboard first, then the patient app on Android.'
  },
  {
    id: 'posyanducare',
    title: 'PosyanduCare',
    kind: 'Web app',
    context: 'Solo build',
    role: 'Fullstack developer',
    featured: true,
    summary: 'A multi-Posyandu information system where parents find schedules, services and health articles, and staff manage each Posyandu.',
    description: [
      'PosyanduCare helps parents keep up with their local Posyandu (community child-health post). Without signing in, visitors can search Posyandu locations, check the monthly schedule on a calendar, see the services offered, read health-education articles and use a visit checklist.',
      'Behind the public site, admins and kader (health volunteers) sign in to manage schedules, services and articles for their own Posyandu. It is a Laravel 13 monolith with Blade views and MySQL, documented from system analysis and database design through to backend tests.'
    ],
    features: [
      'Posyandu search, monthly schedule calendar and service list',
      'Health-education articles and a visit checklist for parents',
      'Separate admin and kader roles, each scoped to their Posyandu',
      'Sanitised rich-text content and a PHPUnit test suite'
    ],
    stack: ['Laravel 13', 'PHP 8.4', 'MySQL', 'Blade', 'Bootstrap 5', 'PHPUnit'],
    language: 'Blade', langColor: '#F7523F',
    liveUrl: 'https://e-posyanducare.vercel.app',
    repo: 'posyanducare',
    cover: 'assets/projects/posyanducare-web.webp',
    tone: 't1'
  },
  {
    id: 'skinara-dashboard',
    title: 'Skinara Dashboard',
    kind: 'Data dashboard',
    context: 'Digital Marketing course',
    role: 'Data analyst & web developer',
    featured: true,
    summary: 'A web portal for a digital-marketing analysis of Skinara, a fictional skincare brand, built around a Looker Studio report.',
    description: [
      'Skinara Dashboard presents a digital-marketing analysis of Skinara, a fictional skincare brand with simulated data. The portal walks through six report pages embedded from Google Looker Studio: executive summary and profitability, campaigns and channels, promos and discounts, product categories, product detail, and key findings with recommended actions.',
      'An "About the data" page explains the scenario, data flow, sources, metric definitions, assumptions and cleaning steps, extracted straight from the project dataset. The site is a static Vite + TypeScript build with hash routing, unit tests and Playwright end-to-end tests, deployed on Vercel.'
    ],
    features: [
      'Six dashboard pages embedded from Google Looker Studio',
      'Data documentation: scenario, sources, metrics and cleaning',
      'Fallback card when the report cannot be embedded',
      'Unit and Playwright end-to-end tests on desktop and mobile'
    ],
    stack: ['TypeScript', 'Vite', 'Looker Studio', 'Playwright', 'Vercel'],
    language: 'TypeScript', langColor: '#3178C6',
    liveUrl: 'https://skinara-dashboard.vercel.app',
    repo: 'skinara-dashboard',
    cover: 'assets/projects/skinara-web.webp',
    tone: 't3'
  },
  {
    id: 'kopika',
    title: 'KOPIKA',
    kind: 'Mobile app',
    context: 'University project',
    role: 'Mobile & backend developer',
    featured: false,
    summary: 'A coffee-shop app built with Flutter, with menu, promos and stores served by a PHP + MySQL REST API.',
    description: [
      'KOPIKA is a coffee-shop app made for a university course. Customers move from a branded splash screen and sign-in to a home screen with categories and popular drinks, browse the full menu with search and category filters, open a drink to pick its size, and check the day\'s promos.',
      'Products, categories, promos and store locations come from a small REST API written in PHP with a MySQL database, so the menu can change without updating the app. A profile area collects orders, favourites, points and the nearest store\'s opening hours.'
    ],
    features: [
      'Menu with search and coffee / non-coffee / snack filters',
      'Product detail with size options and add to bag',
      'Promos and store locations loaded from the API',
      'Profile with orders, favourites and points'
    ],
    stack: ['Flutter', 'Dart', 'PHP', 'MySQL', 'REST API'],
    language: 'Dart', langColor: '#00B4AB',
    repo: 'Nizhar-Kopika',
    coverPhone: 'assets/projects/kopika-app.webp',
    coverPhone2: 'assets/projects/kopika-app-2.webp',
    tone: 't1',
    video: 'assets/projects/kopika-demo.webm',
    videoPoster: 'assets/projects/kopika-poster.webp',
    videoLength: '0:53',
    videoCaption: 'Narrated walkthrough, recorded from the running app on Android, with data served by the PHP + MySQL API.'
  }
];
