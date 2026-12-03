export type ProjectCategory = 'all' | 'web' | 'mobile' | 'backend';

export interface ProjectItem {
  id: string;
  index: string;
  title: string;
  repoName: string;
  category: Exclude<ProjectCategory, 'all'>;
  categoryLabel: string;
  stack: string;
  year: string;
  client: string;
  role: string;
  image: string;
  imageAlt: string;
  summary: string;
  architecture: string;
  outcome: string;
  repoUrl: string;
  liveUrl?: string;
  featured?: boolean;
}

export const OWNER_INFO = {
  name: 'M S Vignesh',
  title: 'AI-Native Product Builder · Freelancer Open to Work',
  availability: 'Freelancer Open to Work',
  degree: 'B.E. Mechatronics Engineering',
  institution: 'MITE, Moodabidri',
  graduationYear: '2030',
  email: 'msvignesh5193@gmail.com',
  githubUsername: 'msvignesh08',
  githubUrl: 'https://github.com/msvignesh08',
};

export const DEFAULT_PORTRAIT_SRC =
  '/src/assets/images/user_suit_specs_db36_1796291894350.jpg';

export const HERO_METRICS = [
  { value: '02', label: 'Live Backend Servers on Render' },
  { value: '05', label: 'Public GitHub Repositories' },
  { value: '2030', label: 'B.E. Mechatronics · MITE, Moodabidri' },
  { value: 'Open', label: 'Freelancer Open to Work' },
];

export const PROJECTS: ProjectItem[] = [
  {
    id: 'evolve-webpage',
    index: '01',
    title: 'Evolve. — Android Focus Timer & App Blocker',
    repoName: 'Evolve.-Webpage',
    category: 'web',
    categoryLabel: 'Live Web & Mobile Product',
    stack: 'TypeScript · Android App · Render Server',
    year: '2026',
    client: 'Evolve. Product Release',
    role: 'AI-Native Product Builder & UI/UX Engineer',
    image: '/src/assets/images/project_evolve_clean.png',
    imageAlt:
      'Evolve Android Focus Timer and App Blocker dark mode landing page with interactive 25 minute timer demo',
    summary:
      'Android focus timer and app blocker built to keep social feeds out of reach—featuring 5 interactive buddies in 2D/3D, 10 themes, 4 timer dials, voice packs, and an interactive web demo.',
    architecture:
      'TypeScript frontend paired with a dedicated JavaScript backend server for Rooms QR login and synchronization, deployed live on Render.',
    outcome:
      'Shipped live on Render with downloadable Android distribution, interactive browser demo, and multi-theme dark/light support.',
    repoUrl: 'https://github.com/msvignesh08/Evolve.-Webpage',
    liveUrl: 'https://evolve-buxq.onrender.com',
    featured: true,
  },
  {
    id: 'sms2-idos-project',
    index: '02',
    title: 'SMS-2 IDOS — Steel Plant Digital MES Server',
    repoName: 'SMS2IDOSproject',
    category: 'backend',
    categoryLabel: 'Backend Server & Automation Concept',
    stack: 'Python · Live Render Server · MES Tracking',
    year: '2026',
    client: 'Independent Concept (JSW BPSL / Steel Workflow Brief)',
    role: 'Backend Architecture & Full-Stack Builder',
    image: '/src/assets/images/project_sms2_idos_clean.png',
    imageAlt:
      'SMS-2 IDOS Steel Plant Digital MES System sign-in portal showing Hot Metal, EAF, ZPF, LRF, VD, Caster, Quality, and Review stages',
    summary:
      'Live Manufacturing Execution System (MES) and heat-tracking server built around steelmaking stages (Hot Metal, EAF, ZPF, LRF, VD, Caster, Quality, Review) from an unofficial industry brief.',
    architecture:
      'Python backend server managing plant personnel authentication, stage telemetry, and heat-tracking state, hosted live on Render.',
    outcome:
      'Deployed as a working live backend server on Render; built independently to demonstrate industrial MES workflow automation.',
    repoUrl: 'https://github.com/msvignesh08/SMS2IDOSproject',
    liveUrl: 'https://sms2-idos.onrender.com',
  },
  {
    id: 'minecraft-ore-calculator',
    index: '03',
    title: 'ORE ATLAS — Minecraft Seed Explorer',
    repoName: 'Minecraftorecalculator',
    category: 'mobile',
    categoryLabel: 'Mobile-First PWA & WASM App',
    stack: 'TypeScript · cubiomes-wasm · Vercel',
    year: '2026',
    client: 'Mobile-First Web App',
    role: 'UI/UX Design & Frontend Engineering',
    image: '/src/assets/images/project_ore_atlas_clean.png',
    imageAlt:
      'ORE ATLAS Minecraft Seed Explorer interactive map interface showing Overworld seed coordinates and ore selection panel',
    summary:
      'Mobile-first Minecraft ore finder running an on-device cubiomes-wasm seed engine across Overworld, Nether, and End for Java and Bedrock editions with offline PWA/Capacitor support.',
    architecture:
      'On-device WebAssembly seed solver paired with a responsive interactive coordinate canvas, mining depth slider, and expedition pin log.',
    outcome:
      'Live on Vercel as an installable offline-capable PWA ready for mobile Capacitor packaging.',
    repoUrl: 'https://github.com/msvignesh08/Minecraftorecalculator',
    liveUrl: 'https://minecraftorecalculator.vercel.app',
  },
  {
    id: 'evolve-backend',
    index: '04',
    title: 'Evolve. — Rooms Configuration Backend Server',
    repoName: 'Evolve.-Backend',
    category: 'backend',
    categoryLabel: 'Backend Server & API',
    stack: 'JavaScript · REST API · Render',
    year: '2026',
    client: 'Evolve. Focus Platform',
    role: 'Backend Server Development',
    image: '/src/assets/images/project_uiux_showcase_1796244019154.jpg',
    imageAlt:
      'Dark slate desk featuring laptop and mobile phone running synchronized dashboard interfaces',
    summary:
      'Dedicated backend server powering Evolve. Rooms QR login and room configuration synchronization between web and Android app clients.',
    architecture:
      'JavaScript REST server handling room state payloads, configuration validation, and cross-device pairing endpoints.',
    outcome:
      'Runs as one of two live AI-assisted production backend servers supporting active client apps.',
    repoUrl: 'https://github.com/msvignesh08/Evolve.-Backend',
    liveUrl: 'https://evolve-buxq.onrender.com',
  },
  {
    id: 'scientific-calculator',
    index: '05',
    title: 'Scientific Calculator — Backend & Android APK',
    repoName: 'Scientific-Calculator',
    category: 'mobile',
    categoryLabel: 'Mobile Application (APK)',
    stack: 'Android APK · Backend Engine',
    year: '2026',
    client: 'Mobile Utility Build',
    role: 'App Development & APK Packaging',
    image: '/src/assets/images/project_spatial_audio_1796242305028.jpg',
    imageAlt:
      'Matte anodized black precision controller hardware representing computational tools',
    summary:
      'Scientific calculator combining a dedicated computational backend with a packaged installable Android APK mobile application.',
    architecture:
      'Separated backend expression evaluation engine paired with a compiled Android APK release.',
    outcome:
      'Packaged and published with full source and Android APK bundle on GitHub.',
    repoUrl: 'https://github.com/msvignesh08/Scientific-Calculator',
  },
];

export const CAPABILITIES = [
  {
    number: '01.',
    title: 'Websites, Dashboards & Motion UI/UX',
    description:
      'Designing high-craft websites and professional real-time dashboards where light, data hierarchy, and responsive micro-interactions speak before any sales pitch—engineered cleanly with Claude.',
    deliverables: 'Professional Dashboards · Claude · TypeScript · React · Tailwind CSS',
  },
  {
    number: '02.',
    title: 'Engineered Backends, Encryption & Mobile',
    description:
      'Built and architected cleanly rather than merely vibecoded—pairing strong working knowledge of encryption, secure authentication, and API integrity with mobile PWAs, Android APKs, and live Render servers.',
    deliverables: 'Encryption & Auth · 2 Live Render Servers · Python · Node/JS · Android APK',
  },
  {
    number: '03.',
    title: 'Mechatronics Foundation (2030)',
    description:
      'Pursuing B.E. in Mechatronics Engineering at MITE, Moodabidri—bringing structured systems thinking, automation concepts, and engineering rigor into software.',
    deliverables: 'B.E. Mechatronics · Automation Concepts · Systems Thinking',
  },
];

export const RECOGNITIONS = [
  {
    year: 'Open',
    honor: 'Freelancer Open to Work — Websites, Dashboards & Apps',
    work: 'AI-Native Product Builder',
  },
  {
    year: 'Live',
    honor: '2 Engineered Backend Servers (Evolve. & SMS-2 IDOS)',
    work: 'Render · Encryption, Auth & REST APIs',
  },
  {
    year: 'Live',
    honor: 'ORE ATLAS — On-Device Seed Explorer (Vercel PWA)',
    work: 'TypeScript + cubiomes-wasm',
  },
  {
    year: '2026–2030',
    honor: 'B.E. in Mechatronics Engineering (Pursuing)',
    work: 'MITE, Moodabidri · Graduating 2030',
  },
];

export interface OpenSourceLicenseItem {
  name: string;
  license: string;
  copyright: string;
  url: string;
  notice: string;
}

export const OPEN_SOURCE_LICENSES: OpenSourceLicenseItem[] = [
  {
    name: 'React & React DOM',
    license: 'MIT License',
    copyright: 'Copyright (c) Meta Platforms, Inc. and affiliates.',
    url: 'https://opensource.org/licenses/MIT',
    notice:
      'Permission is hereby granted, free of charge, to any person obtaining a copy of this software and associated documentation files, to deal in the Software without restriction, including without limitation the rights to use, copy, modify, merge, publish, distribute, sublicense, and/or sell copies of the Software.',
  },
  {
    name: 'Motion (motion/react)',
    license: 'MIT License',
    copyright: 'Copyright (c) 2018 Framer B.V.',
    url: 'https://opensource.org/licenses/MIT',
    notice:
      'Permission is hereby granted, free of charge, to any person obtaining a copy of this software and associated documentation files, to deal in the Software without restriction under the MIT License.',
  },
  {
    name: 'Tailwind CSS',
    license: 'MIT License',
    copyright: 'Copyright (c) Tailwind Labs, Inc.',
    url: 'https://opensource.org/licenses/MIT',
    notice:
      'Permission is hereby granted, free of charge, to any person obtaining a copy of this software and associated documentation files, to deal in the Software without restriction under the MIT License.',
  },
  {
    name: 'Lucide Icons',
    license: 'ISC License',
    copyright: 'Copyright (c) Lucide Contributors.',
    url: 'https://opensource.org/licenses/ISC',
    notice:
      'Permission to use, copy, modify, and/or distribute this software for any purpose with or without fee is hereby granted, provided that the above copyright notice and this permission notice appear in all copies.',
  },
  {
    name: 'Vite',
    license: 'MIT License',
    copyright: 'Copyright (c) 2019–present VoidZero Inc. & Evan You.',
    url: 'https://opensource.org/licenses/MIT',
    notice:
      'Permission is hereby granted, free of charge, to any person obtaining a copy of this software and associated documentation files, to deal in the Software without restriction under the MIT License.',
  },
  {
    name: 'Inter & JetBrains Mono',
    license: 'SIL OFL 1.1',
    copyright: 'Rasmus Andersson (Inter) · JetBrains s.r.o. (JetBrains Mono).',
    url: 'https://scripts.sil.org/OFL',
    notice:
      'Licensed under the SIL Open Font License, Version 1.1. Free to use, study, modify, and redistribute embedded in web applications without selling the font software standalone.',
  },
];
