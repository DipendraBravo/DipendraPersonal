export interface ExperienceItem {
  role: string;
  company: string;
  location: string;
  period: string;
  note?: string;
  highlights: string[];
  tags: string[];
}

export interface ProjectItem {
  index: string;
  title: string;
  category: string;
  year: string;
  description: string;
  tech: string[];
  github?: string;
  internalRoute?: string;
  internalLabel?: string;
}

export interface SkillGroup {
  title: string;
  items: string[];
}

export interface CertificationItem {
  title: string;
  issuer: string;
}

export interface EducationItem {
  degree: string;
  institution: string;
  location: string;
  period: string;
  score: string;
  coursework?: string;
}

export const PROFILE = {
  name: 'Dipendra Tamang',
  role: 'Lead Monitoring Engineer — Java & SRE',
  location: 'Kathmandu / Jhapa, Nepal',
  phone: '+977-9761726554',
  email: 'dipendraistamang@gmail.com',
  linkedin: 'https://www.linkedin.com/in/dipendratamang/',
  github: 'https://github.com/DipendraBravo',
  cvUrl: '/Dipendra-Tamang-CV.pdf',
  cvFileName: 'Dipendra-Tamang-CV.pdf',
  intro:
    'I keep production Java systems calm, observable, and reliable. Currently leading monitoring, incident response, and root-cause analysis for US healthcare platforms at Smart Data Solution. Friends and colleagues also call me Dipen.',
  about:
    'Over the past four years I have worked across backend Java microservices (Spring Boot, Micronaut), fintech protocols (MQTT, AES, dynamic QR), WordPress engineering, and full-scale observability using Graylog, Dynatrace, Observium, and Grafana. I also build free, privacy-first browser utilities anyone can use.',
};

export const SKILL_GROUPS: SkillGroup[] = [
  {
    title: 'Languages',
    items: ['Java', 'C', 'Python (Foundational)', 'JavaScript', 'SQL', 'JSON'],
  },
  {
    title: 'Observability & SRE',
    items: ['Graylog', 'Dynatrace', 'Observium', 'Grafana Dashboards', 'Incident Management', 'RCA', 'SLA Management'],
  },
  {
    title: 'Backend & Architecture',
    items: ['Spring Boot', 'Micronaut', 'Django', 'Microservices', 'MQTT', 'Clean Architecture', 'SOLID Principles'],
  },
  {
    title: 'Databases & Tooling',
    items: ['PostgreSQL', 'MySQL', 'Linux CLI / PuTTY', 'Git / GitHub / Bitbucket', 'Jira & Confluence', 'Postman'],
  },
  {
    title: 'Web Technologies',
    items: ['HTML', 'CSS', 'Tailwind', 'Bootstrap', 'React & TypeScript'],
  },
];

export const EXPERIENCES: ExperienceItem[] = [
  {
    role: 'Lead Monitoring Engineer — Java',
    company: 'Smart Data Solution Pvt Ltd',
    location: 'Kathmandu, Nepal',
    period: 'Mar 2025 — Present',
    note: 'Current',
    highlights: [
      'Own end-to-end escalation of critical production incidents for US healthcare clients from triage through permanent remediation.',
      'Conduct deep Root Cause Analysis across application, database, and infrastructure layers to eliminate recurring failures.',
      'Build Grafana dashboards and monitor system health via Graylog, Dynatrace, and Observium.',
      'Ship permanent Java defect fixes, review test-branch pull requests, mentor junior engineers, and support AI-assisted SRE initiatives.',
    ],
    tags: ['Java', 'Grafana', 'Graylog', 'Dynatrace', 'Observium', 'SQL', 'Linux'],
  },
  {
    role: 'Monitoring Engineer — Java',
    company: 'Smart Data Solution Pvt Ltd',
    location: 'Kathmandu, Nepal',
    period: 'Apr 2024 — Feb 2025',
    highlights: [
      'Performed continuous production monitoring for assigned US healthcare accounts before every US workday.',
      'Resolved aging transactions and Java defects to maintain strict turnaround times and SLA compliance.',
      'Communicated technical incident updates directly with clients and internal leads.',
    ],
    tags: ['Java', 'Production Support', 'SLA'],
  },
  {
    role: 'Support Engineer — Full Stack',
    company: 'Fortrea',
    location: 'USA (Remote · Part-Time)',
    period: 'Sep 2024 — Oct 2024',
    highlights: [
      'Guided a remote engineer through Jira Atlassian Plugin Development best practices.',
      'Implemented Java backend logic alongside SOY and VM template front-end interfaces.',
    ],
    tags: ['Java', 'Jira Plugins', 'SOY / VM'],
  },
  {
    role: 'Software Engineer — Java',
    company: 'Citytech Pvt Ltd',
    location: 'Kamaladi, Kathmandu',
    period: 'Aug 2023 — Mar 2024',
    highlights: [
      'Contributed to a fintech dynamic QR code generation platform using Java microservices.',
      'Implemented MQTT for secure device-to-backend communication and AES payload encryption/decryption.',
      'Built SaaS modules using Micronaut following Clean Architecture and explored ISO 8583 NFC Tap & Pay standards.',
    ],
    tags: ['Java', 'Micronaut', 'MQTT', 'AES', 'FinTech'],
  },
  {
    role: 'WordPress Developer',
    company: 'Smartlyyours Pvt Ltd',
    location: 'Thamel, Kathmandu',
    period: 'Jul 2022 — Jul 2023',
    highlights: [
      'Developed reusable theme libraries, custom post types for trekking/tours, and converted designs to HTML/CSS/JS.',
      'Hardened production sites with SSL, security plugins, and routine maintenance.',
    ],
    tags: ['WordPress', 'HTML / CSS', 'JavaScript'],
  },
  {
    role: 'Python Django Intern',
    company: 'Treeleaf.ai Pvt Ltd',
    location: 'Sankhamul, Lalitpur',
    period: 'Feb 2022 — Mar 2022',
    highlights: [
      'Trained on backend workflows and built foundational CRUD API concepts with Python and Django.',
    ],
    tags: ['Python', 'Django'],
  },
];

export const PROJECTS: ProjectItem[] = [
  {
    index: '01',
    title: 'PDF to Word Converter',
    category: 'Free Browser Utility',
    year: 'Live',
    description:
      'Upload any PDF and convert it into an editable Microsoft Word (.docx) document directly in your browser. Free for everyone, zero uploads to any server, instant download.',
    tech: ['PDF.js', 'docx', 'TypeScript', '100% Client-Side'],
    internalRoute: '/utilities/pdf-to-word',
    internalLabel: 'Open Converter',
  },
  {
    index: '02',
    title: 'Image Compressor',
    category: 'Free Browser Utility',
    year: 'Live',
    description:
      'Compress and shrink JPG, PNG, and WebP images right inside your browser with live quality control, optional resize, before/after size comparison, and instant download.',
    tech: ['HTML5 Canvas', 'JPEG / WebP / PNG', '100% Client-Side'],
    internalRoute: '/utilities/image-compressor',
    internalLabel: 'Open Compressor',
  },
  {
    index: '03',
    title: 'Desktop Based Billing Application',
    category: 'Research Project',
    year: '2021',
    description:
      'Automated desktop billing system managing customers, orders, inventory, pricing, invoices, and employee records with a normalized relational database schema.',
    tech: ['Java', 'Database Design', 'Desktop'],
    github: 'https://github.com/DipendraBravo/Billing-desktop',
  },
  {
    index: '04',
    title: 'Online Examination System',
    category: 'Hackathon Project',
    year: '2021',
    description:
      'Web-based examination platform engineered with security controls to preserve exam integrity, confidentiality, and clean record retrieval.',
    tech: ['Web Stack', 'Security', 'SQL'],
    github: 'https://github.com/DipendraBravo/onlineexam',
  },
  {
    index: '05',
    title: 'Stock Invent',
    category: 'Internship Project',
    year: '2022',
    description:
      'Inventory management backend modeling products, categories, suppliers, and stock transactions with full Django CRUD views and APIs.',
    tech: ['Python', 'Django', 'ORM'],
  },
  {
    index: '06',
    title: 'AI Portfolio Copilot',
    category: 'Free Browser Utility',
    year: 'Live',
    description:
      'Chat with a free AI model about Dipendra (Dipen), his Java/SRE career, skills, projects, and contact details — no signup or API key needed.',
    tech: ['AI Chat', 'Free Model', 'English'],
    internalRoute: '/utilities/ai-chat',
    internalLabel: 'Open AI Chat',
  },
  {
    index: '07',
    title: 'Free Browser Toolkit',
    category: 'Free Browser Utilities',
    year: 'Live',
    description:
      'PDF toolkit (merge, split, organize/rotate, watermark, PDF ↔ images), photo studio (passport photo maker + A4 sheets, bulk convert & EXIF strip), screenshot beautifier, QR code generator, Nepali date converter, Nepal Hub (land converter, Romanized Nepali typing, EMI & tax estimator), and a 12-tool developer toolbox — all in-browser.',
    tech: ['PDF Toolkit', 'Photo Studio', 'Screenshot Beautifier', 'Nepal Hub', 'Dev Toolbox'],
    internalRoute: '/utilities/pdf-toolkit',
    internalLabel: 'Open Toolkit',
  },
];

export const CERTIFICATIONS: CertificationItem[] = [
  { title: 'AWS Cloud Practitioner', issuer: 'AWS Training & Certification' },
  { title: 'Java Intermediate', issuer: 'Sololearn' },
  { title: 'Introduction to Java', issuer: 'Sololearn' },
];

export const EDUCATION: EducationItem[] = [
  {
    degree: 'Bachelors in Information Management (BIM)',
    institution: 'Tribhuvan University · National College of Computer Studies',
    location: 'Kathmandu, Nepal',
    period: '2017 — 2022',
    score: 'First Division · 3.56 CGPA',
    coursework:
      'C, OOP, Java, Data Structures & Algorithms, Statistics, Software Engineering, AI, DBMS, Computer Security & Cyber Law',
  },
  {
    degree: 'Intermediate Education (10+2) — Management',
    institution: 'Morgan International College',
    location: 'Kathmandu, Nepal',
    period: '2014 — 2016',
    score: 'Distinction · 80%',
  },
  {
    degree: 'High School Diploma (SLC)',
    institution: 'Mount Glory International Boarding High School',
    location: 'Kathmandu, Nepal',
    period: '2014',
    score: 'Distinction · 85%',
  },
];
