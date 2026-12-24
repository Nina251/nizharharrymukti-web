/* ============================================================
   DATA SERTIFIKAT
   ------------------------------------------------------------
   Satu objek = satu sertifikat. Urutkan dari yang terbaru.
   - featured: true  → tampil di halaman utama (maksimal 3).
     Kalau kurang dari 3 yang ditandai, sisanya diambil dari atas.
   - image: gambar sertifikat (simpan di assets/certificates/,
     contoh 'assets/certificates/nama-sertifikat.webp').
     Kosongkan ('') bila belum ada: kartu akan memakai desain
     sertifikat bawaan yang dibuat otomatis.
   - pages: (opsional) halaman tambahan, misalnya halaman daftar
     topik. Bisa digeser di penampil gambar.
   - validUntil: (opsional) masa berlaku, contoh 'Oct 2029'.
   - url: tautan verifikasi (Dicoding, Coursera, LinkedIn, dll).
     Kosongkan bila tidak ada.
   - description: boleh 1 atau beberapa paragraf (array).
   - skills: kata kunci yang dipelajari.
   ============================================================ */
window.CERTIFICATES = [
  {
    id: 'ggsn-future-leaders-academy',
    title: 'GGSN Future Leaders Academy Batch #1: Selected Participant',
    issuer: 'GGSN Academy',
    issued: 'Oct 2026',
    category: 'Leadership',
    credentialId: '010/SRT/GGSN-Academy/Future-Leaders/X/2026',
    url: '',
    image: 'assets/certificates/ggsn-future-leaders-academy.webp',
    featured: false,
    description: [
      'Selected as a participant in the GGSN Future Leaders Academy Batch #1 selection program organized by GGSN Academy.',
      'This opportunity represents a step toward personal growth, broadening my understanding of leadership, and strengthening my readiness to contribute and collaborate in an environment focused on developing future leaders.'
    ],
    skills: ['Leadership', 'Personal Growth', 'Collaboration']
  },
  {
    id: 'aiesec-global-volunteer',
    title: 'AIESEC Global Volunteer: Leadership Development Experience',
    issuer: 'AIESEC',
    issued: 'Oct 2026',
    category: 'Leadership',
    credentialId: '7101362',
    url: '',
    image: 'assets/certificates/aiesec-global-volunteer.webp',
    featured: true,
    description: [
      'Completed the AIESEC Global Volunteer program as part of an international leadership development experience through volunteering.',
      'This experience provided an opportunity to broaden my global perspective, interact with individuals from diverse cultural backgrounds, and develop cross-cultural communication, adaptability, collaboration, and leadership skills in a multicultural environment.'
    ],
    skills: ['Cross-cultural Communication', 'Adaptability', 'Collaboration', 'Leadership']
  },
  {
    id: 'gemini-certified-student',
    title: 'Gemini Certified Student – University',
    issuer: 'Google for Education',
    issued: 'Oct 2026',
    validUntil: 'Oct 2029',
    category: 'Artificial Intelligence',
    credentialId: '',
    url: '',
    image: 'assets/certificates/gemini-certified-student.webp',
    featured: false,
    description: [
      'Earned the Gemini Certified Student – University credential from Google for Education by demonstrating foundational knowledge, skills, and competencies in using Google AI within educational environments.',
      'This certification strengthened my understanding of how artificial intelligence can support learning, improve productivity, and enable the exploration of AI applications in academic activities.'
    ],
    skills: ['Google Gemini', 'AI in Education', 'Productivity']
  },
  {
    id: 'aws-cloud-practitioner-essentials',
    title: 'AWS Cloud Practitioner Essentials',
    issuer: 'Amazon Web Services (AWS Training & Certification)',
    issued: 'Jul 2026',
    category: 'Cloud Computing',
    credentialId: '',
    url: '',
    image: 'assets/certificates/aws-cloud-practitioner.webp',
    featured: true,
    description: [
      'Successfully completed AWS Cloud Practitioner Essentials, a foundational training program offered by Amazon Web Services (AWS). The program introduced key concepts of cloud computing, AWS infrastructure, core AWS services, cloud security, and AWS pricing and support models.',
      'Through this training, I gained foundational knowledge of cloud computing and its role in building and managing scalable technology solutions.'
    ],
    skills: ['Cloud Computing', 'AWS Infrastructure', 'Cloud Security', 'AWS Pricing & Support']
  },
  {
    id: 'big-class-program-2026',
    title: 'Big Class Program 2026',
    issuer: 'StudentsXCEOs Jakarta × Strativate',
    issued: 'Jul 2026',
    category: 'Personal Development',
    credentialId: '',
    url: '',
    image: 'assets/certificates/big-class-program-2026.webp',
    featured: false,
    description: [
      'Participated in the Big Class Program 2026, organized by StudentsXCEOs Jakarta in collaboration with Strativate, as a BPC Class Participant.',
      'This program provided an opportunity to broaden my knowledge, explore personal development, and actively engage in a collaborative learning environment. Through this experience, I further developed my communication, collaboration, and commitment to continuous learning.'
    ],
    skills: ['Communication', 'Collaboration', 'Continuous Learning']
  },
  {
    id: 'myskill-uiux-bootcamp',
    title: 'UI/UX Research and Design: Fullstack Intensive Bootcamp',
    issuer: 'MySkill · Intensive Bootcamp Batch 26',
    issued: 'Apr 2026',
    category: 'UI/UX Design',
    credentialId: '',
    url: '',
    image: 'assets/certificates/myskill-uiux-bootcamp-1.webp',
    pages: ['assets/certificates/myskill-uiux-bootcamp-2.webp'],
    featured: true,
    description: [
      'Successfully completed the MySkill Intensive Bootcamp – UI/UX Research and Design: Fullstack Intensive Bootcamp (Batch 26), an intensive learning program focused on user experience and user interface design.',
      'Throughout the program, I explored UI/UX fundamentals, user research, customer journey mapping, problem definition, ideation, wireframing, information architecture, and UI design using Figma. I also developed practical knowledge of prototyping, component design, UX writing, and usability testing to create more intuitive and user-centered digital experiences.'
    ],
    skills: ['User Research', 'Customer Journey Map', 'Wireframing', 'Information Architecture', 'Figma', 'Prototyping', 'UX Writing', 'Usability Testing']
  }
];
