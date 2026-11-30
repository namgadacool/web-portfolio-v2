import React, {
  useState,
  useEffect,
  useRef,
  useMemo,
  useCallback,
} from 'react';
import {
  Download,
  Mail,
  Phone,
  MapPin,
  ArrowUpRight,
  ArrowDown,
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  X,
  Check,
  Copy,
  GraduationCap,
  Award,
  Printer,
  Tag,
  RotateCcw,
  Search,
  Zap,
  Sparkles,
  Flame,
  Palette,
  Layers,
  Maximize2,
  ExternalLink,
  FileText,
  BookOpen,
  Play,
  Film,
  Lock,
  ZoomIn,
  ZoomOut,
  Loader2,
} from 'lucide-react';

// ============================================================================
// 1. DATA LAYER (ORIGINAL BUSINESS MINIMAL DATA — 100% PRESERVED)
// ============================================================================

const PROFILE = {
  name: 'Lê Hoàng Nam',
  upperName: 'LÊ HOÀNG NAM',
  initials: 'LN',
  title: 'Digital Marketing & Recruitment Marketing',
  location: 'Ngõ Trạm, Hoàn Kiếm, Hà Nội',
  // Liên kết trực tiếp với file public/Resume_HoangNamLe.pdf trên máy bạn.
  // Khi chạy trên máy/Vercel sẽ tải thẳng bản CV gốc; ở chế độ sandbox tự fallback sang PDF A4.
  resumePdfUrl: '/Resume_HoangNamLe.pdf',
  resumeFileName: 'Resume_HoangNamLe.pdf',
  summary:
    'Digital Marketing student at Foreign Trade University with experience in social media content execution, campaign planning, editorial development, and event communications. Combines creative production with cross-functional coordination to deliver integrated marketing communications.',
  contact: {
    email: 'namlehoang.work@gmail.com',
    phone: '(+84) 963 276 885',
    address: 'Ngõ Trạm, Hoàn Kiếm, Hà Nội',
    linkedin: 'https://www.linkedin.com/in/namhoang-in',
    linkedinLabel: 'linkedin.com/in/namhoang-in',
  },
  education: [
    {
      school: 'Foreign Trade University',
      degree: 'Major in Digital Marketing',
      period: 'Aug 2023 – Present',
      note: 'Expected Graduation 2027',
      scoreLabel: 'CGPA',
      scoreValue: '3.82 / 4.0',
    },
    {
      school: 'Nguyen Trai High School for the Gifted',
      degree: 'High School Diploma, English Major',
      period: 'Aug 2020 – June 2023',
      note: 'English Specialized Track',
      scoreLabel: 'GPA',
      scoreValue: '9.0 / 10',
    },
  ],
  credentials: [{ label: 'English Proficiency', value: 'IELTS 8.0' }],
};

// Competency tags linked to experience IDs (read-only on UI — manage here or via backend)
const COMPETENCY_TAGS = [
  {
    id: 'employer-branding',
    label: 'Employer branding & communications',
    roleIds: ['viettel-group'],
  },
  {
    id: 'recruitment-campaigns',
    label: 'Recruitment campaign execution',
    roleIds: ['viettel-group'],
  },
  {
    id: 'social-media-content',
    label: 'Social media content',
    roleIds: ['viettel-group', 'ftu-admissions', 'ftu-community-forum'],
  },
  {
    id: 'event-marketing',
    label: 'Event marketing & communications',
    roleIds: ['viettel-group', 'ftu-admissions'],
  },
  {
    id: 'content-planning',
    label: 'Content planning & development',
    roleIds: ['viettel-group', 'ftu-admissions', 'ftu-community-forum'],
  },
];

// Core Work Experiences strictly from CV
const EXPERIENCES = [
  {
    id: 'viettel-group',
    company: 'Viettel Group',
    subUnit: 'Employer Branding & Talent Acquisition',
    role: 'Employer Branding Intern',
    period: 'Mar 2026 – Oct 2026',
    accentGlow:
      'radial-gradient(circle at 82% 18%, rgba(56, 189, 248, 0.34) 0%, rgba(79, 70, 229, 0.24) 42%, transparent 72%)',
    spotlightColor: 'rgba(99, 102, 241, 0.24)',
    previewSummary:
      'Executed multi-channel recruitment content and end-to-end event communications for Viettel Talent 2026 and Viettel AI Race 2026.',
    channels: ['Facebook', 'LinkedIn', 'YouTube'],
    highlights: ['Viettel Talent 2026', 'Viettel AI Race 2026'],
    whoIWorkFor: {
      organization: 'Viettel Group',
      sector: 'Telecommunications, Technology & Digital Services',
      context:
        'Viettel Group is Vietnam’s leading telecommunications and technology corporation, running flagship national talent acquisition initiatives—including Viettel Talent 2026 and Viettel AI Race 2026—to attract top young tech and business talent.',
    },
    whatIDid: {
      overview:
        'Supported integrated employer branding across social media calendars, creative asset production, and full-cycle event communications.',
      responsibilities: [
        {
          title: 'Recruitment campaign execution',
          detail:
            'Supported content execution for recruitment campaigns and contributed to content calendar planning across major programs, including Viettel Talent 2026 and Viettel AI Race 2026 (Facebook, LinkedIn, and YouTube).',
        },
        {
          title: 'Event marketing & communications',
          detail:
            'Supported the planning and execution of major events within Viettel Talent 2026 and Viettel AI Race 2026, covering pre-event communications, participant coordination, on-site event support, and post-event communications.',
        },
        {
          title: 'Creative content production',
          detail:
            'Produced visual and video assets as needed and collaborated with internal teams to deliver campaign and event materials across digital channels.',
        },
      ],
      deliverables: [
        'Content Calendar Planning',
        'Recruitment Social Assets',
        'Event Comms (Pre / On-site / Post)',
        'Visual & Video Production',
      ],
    },
    whatIsMyImpact: {
      metrics: [
        { value: '2', label: 'Flagship National Programs' },
        { value: '3', label: 'Digital Channels Managed' },
        { value: '[Update]', label: 'Campaign Reach / Applicants' },
      ],
      qualitative:
        'Ensured cohesive brand messaging and reliable cross-functional delivery across recruitment campaigns and live events for Viettel’s flagship youth programs.',
    },
  },
  {
    id: 'ftu-admissions',
    company: 'Foreign Trade University',
    subUnit: 'Office of Training Management',
    role: 'Campus Communications & Event Collaborator',
    period: 'Nov 2024 – Oct 2025',
    accentGlow:
      'radial-gradient(circle at 82% 18%, rgba(99, 102, 241, 0.36) 0%, rgba(168, 85, 247, 0.22) 45%, transparent 72%)',
    spotlightColor: 'rgba(129, 140, 248, 0.24)',
    previewSummary:
      'Coordinated university admissions campaigns, prospective student outreach events, and multimedia promotional content across Facebook, YouTube, and Zalo.',
    channels: ['Facebook', 'YouTube', 'Zalo'],
    highlights: ['Admissions Outreach', 'Multimedia Campaigns'],
    whoIWorkFor: {
      organization: 'Foreign Trade University | Office of Training Management',
      sector: 'Higher Education & Academic Administration',
      context:
        'The Office of Training Management oversees undergraduate admissions, academic information, and official outreach communications connecting Foreign Trade University with prospective students and parents nationwide.',
    },
    whatIDid: {
      overview:
        'Combined on-ground event coordination with official multimedia production to deliver clear, timely admissions communications.',
      responsibilities: [
        {
          title: 'Admissions & outreach',
          detail:
            'Supported university admissions campaigns and outreach events, coordinating event operations and communications to engage prospective students.',
        },
        {
          title: 'Multimedia content',
          detail:
            'Produced visual and video content for university promotional campaigns across official channels (Facebook, YouTube, and Zalo).',
        },
        {
          title: 'Campaign coordination',
          detail:
            'Aligned messaging and coordinated event activities with team members to ensure consistent communications and smooth execution.',
        },
      ],
      deliverables: [
        'Admissions Outreach Events',
        'Promotional Visuals & Videos',
        'Multi-Channel Messaging Alignment',
        'On-site Operations Support',
      ],
    },
    whatIsMyImpact: {
      metrics: [
        { value: '12 mo', label: 'Full Admissions Cycle' },
        { value: '3', label: 'Official University Platforms' },
        { value: '[Update]', label: 'Prospective Students Reached' },
      ],
      qualitative:
        'Maintained consistent official messaging and smooth on-ground operations throughout key university admissions outreach milestones.',
    },
  },
  {
    id: 'ftu-community-forum',
    company: 'FTU Community Forum',
    subUnit: 'Media Department',
    role: 'Deputy of Media Department',
    period: 'Nov 2024 – Oct 2025',
    accentGlow:
      'radial-gradient(circle at 82% 18%, rgba(14, 165, 233, 0.34) 0%, rgba(16, 185, 129, 0.2) 45%, transparent 72%)',
    spotlightColor: 'rgba(14, 165, 233, 0.24)',
    previewSummary:
      'Led content planning, visual/video creative coordination, and cross-team publishing schedules for student community engagement campaigns.',
    channels: ['Facebook', 'YouTube'],
    highlights: ['Media Leadership', 'Community Campaigns'],
    whoIWorkFor: {
      organization: 'Foreign Trade University Community Forum',
      sector: 'Student Media & Digital Community',
      context:
        'Foreign Trade University Community Forum is an active student-run communication platform connecting FTU students through campus news, community engagement initiatives, and promotional campaigns.',
    },
    whatIDid: {
      overview:
        'Stepped into a leadership role coordinating editorial calendars, creative asset development, and cross-team media execution.',
      responsibilities: [
        {
          title: 'Social media campaigns',
          detail:
            'Coordinated content planning and execution for community engagement and promotional campaigns across Facebook and YouTube.',
        },
        {
          title: 'Creative production',
          detail:
            'Coordinated the development of visual and video content to support campaign objectives and core messaging.',
        },
        {
          title: 'Team coordination',
          detail:
            'Worked across teams to manage content delivery, creative assets, and consistent publication schedules.',
        },
      ],
      deliverables: [
        'Social Campaign Roadmaps',
        'Visual & Video Direction',
        'Asset & Schedule Management',
        'Cross-Team Media Coordination',
      ],
    },
    whatIsMyImpact: {
      metrics: [
        { value: '1 yr', label: 'Department Leadership' },
        { value: '2', label: 'Core Social Platforms' },
        { value: '[Update]', label: 'Engagement / Views Growth' },
      ],
      qualitative:
        'Streamlined cross-team creative delivery and maintained consistent publication cadences to strengthen student community engagement.',
    },
  },
];

// ============================================================================
// 1B. REAL DESIGN PORTFOLIO DATA — NAM HOANG (2024–2025 CURATED ARCHIVE)
// Includes the 4 new final KV files:
//   bullseye-kv-back.jpg, bullseye-kv-avt.jpg, nhts2025-kv-back.jpg, nhts2025-kv-avt.jpg
// All 4 project preview covers are consistently full-bleed 16:9!
// ============================================================================

const DESIGN_PROFILE = {
  studioTag: 'NAM HOANG // 24–25',
  philosophyLine1: 'CREATIVE BUT INTENTIONAL.',
  philosophyLine2: 'PLAYFUL BUT PROFESSIONAL.',
  about:
    "I'm Nam, a third-year Digital Marketing student at FTU. Curious by nature, creative by habit, and always up for ideas that are anything but boring.",
  attitudes: ['COMMITMENT', 'OPEN-MINDEDNESS', 'ADAPTABILITY'],
  tools: [
    {
      code: 'Ai',
      name: 'Illustrator',
      role: 'Vector Key Visuals, Custom Typography & Print POSM',
      accent: '#FF9A00',
    },
    {
      code: 'Ps',
      name: 'Photoshop',
      role: 'Compositing, Lighting Polish & Physical Mockups',
      accent: '#31A8FF',
    },
    {
      code: 'Ae',
      name: 'After Effects',
      role: 'Motion Graphics, Social Reels & Campaign Teasers',
      accent: '#9999FF',
    },
    {
      code: '3D',
      name: 'Blender',
      role: 'Experimental 3D Key Visuals & Spatial Assets',
      accent: '#F5792A',
    },
  ],
};

const DESIGN_FILTER_CATEGORIES = [
  { id: 'all', label: 'ALL WORKS' },
  { id: 'branding-kv', label: 'BRANDING & KV' },
  { id: 'social', label: 'SOCIAL SYSTEMS' },
  { id: 'posm-print', label: 'POSM & EDITORIAL' },
  { id: 'decks-editorial', label: 'SLIDES & HANDBOOKS' },
];

const CREATIVE_PROJECTS = [
  {
    id: 'viettel-ai-race-2026',
    number: '01',
    orgBadge: 'VIETTEL GROUP',
    title: 'VIETTEL AI RACE 2026',
    subtitle: 'National AI Competition — Key Visual, Social Suite & Press Deck',
    client: 'Viettel Group · Employer Branding & Talent Acquisition',
    role: 'Key Visual · Social Media Design · Press Deck Layout',
    year: '2026',
    categories: ['branding-kv', 'social', 'decks-editorial'],
    accent: '#EE0033',
    accentSecondary: '#FF8A80',
    coverSrc: '/viettel/viettelairace2026-kv.png',
    coverFit: 'cover',
    coverBg: '#120306',
    coverLabel: 'Viettel AI Race 2026 — Official Campaign Key Visual',
    summary:
      'High-octane key visual, social suite, and 6-slide press conference deck for Viettel AI Race 2026 ("Together we can change")—mobilizing 2,893 contestants and 1,628 teams across 14 countries around a 780M VND prize pool.',
    conceptNote:
      'Built around kinetic race-track perspective, crimson telemetry lighting, and a human-meets-AI gesture motif. Every social format—from performance ads and NVIDIA H200 benefit breakdowns to technical notices and post-preliminary impact recaps—stays instantly legible under dense technical information.',
    deliverables: [
      'Campaign Key Visual',
      'Performance Ads',
      'Social Info-Graphics',
      'Impact Recap Card',
      '6-Slide Press Deck (PDF)',
    ],
    palette: ['#EE0033', '#99001F', '#FF4D6D', '#FFFFFF', '#0D0406'],
    chapters: [
      {
        index: '01',
        title: 'Hero Key Visual & Social Campaign Suite',
        description:
          'Leading with the official widescreen key visual, followed by six digital touchpoints guiding AI engineers from acquisition ads through finalist perks, Q&A channels, and preliminary impact recaps.',
        layout: 'featured-grid',
        assets: [
          {
            src: '/viettel/viettelairace2026-kv.png',
            title: 'Official Campaign Key Visual — Together We Can Change',
            caption:
              'Widescreen hero key visual uniting the human-AI touchpoint motif, binary telemetry tunnel, and young AI builders crossing the finish line.',
            fit: 'cover',
            bg: '#120306',
            span: 'sm:col-span-2',
            aspect: 'aspect-[16/9]',
          },
          {
            src: '/viettel/viettelairace2026-ads_post.jpg',
            title: 'Acquisition Hero Ad — 780M VND Prize Pool',
            caption:
              'Conversion-focused square ad highlighting NLP, CV, and LLM tracks alongside QR registration and 30/07/2026 deadline.',
            fit: 'cover',
            bg: '#120306',
            aspect: 'aspect-square',
          },
          {
            src: '/viettel/viettelairace2026-post1.jpg',
            title: 'Team Benefits — Semi-Finals & Da Nang Finals',
            caption:
              'Dual-column benefit infographic spotlighting dedicated NVIDIA H200 GPU allocation, real Viettel datasets, and fully sponsored Da Nang hackathon travel.',
            fit: 'cover',
            bg: '#120306',
            aspect: 'aspect-square',
          },
          {
            src: '/viettel/viettelairace2026-post5.jpg',
            title: 'Journey Recap — From The Start',
            caption:
              'Data-driven milestone visual celebrating 2,893 contestants, 1,628 teams, 138 national/international awardees, and 14 participating countries.',
            fit: 'cover',
            bg: '#120306',
            aspect: 'aspect-square',
          },
          {
            src: '/viettel/viettelairace2026-post4.jpg',
            title: 'Weekly Top-1 Milestone Reward Card',
            caption:
              'Bold 3D extruded Vietnamese display typography energizing mid-round leaderboard momentum during Week 02 & Week 03.',
            fit: 'cover',
            bg: '#120306',
            aspect: 'aspect-square',
          },
          {
            src: '/viettel/viettelairace2026-post3.jpg',
            title: 'Official Q&A & Community Channels',
            caption:
              'Widescreen directional card routing contestants cleanly across the Competition Forum, Facebook Group, and Viettel Careers Fanpage.',
            fit: 'cover',
            bg: '#120306',
            span: 'sm:col-span-2',
            aspect: 'aspect-[16/9]',
          },
          {
            src: '/viettel/viettelairace2026-post2.jpg',
            title: 'Official Competition Integrity Notice',
            caption:
              'High-contrast clean white modal card framed by the signature human-robot visual motif for rapid formal announcements.',
            fit: 'cover',
            bg: '#120306',
            span: 'sm:col-span-2',
            aspect: 'aspect-[16/9]',
          },
        ],
      },
      {
        index: '02',
        title: 'Press Conference Presentation Deck (6 Slides)',
        description:
          'Interactive multi-slide deck crafted for media briefings and launch announcements—open the built-in Slide Studio or jump straight to any section below.',
        layout: 'single',
        assets: [
          {
            type: 'pdf',
            docKind: 'PRESS SLIDE DECK',
            pageCount: 6,
            src: '/viettel/viettelairace2026-slides_show_hopbao.pdf',
            title: 'Viettel AI Race 2026 — Official Press Conference Deck',
            caption:
              '6-slide widescreen presentation covering global eligibility, 3 flagship AI problem tracks (3D BTS Digital Twin, Medical AI Reasoning, LLM GPU Optimization), timeline, and 780M VND prize tiers.',
            span: 'sm:col-span-2',
            aspect: 'aspect-[16/9]',
            bookmarks: [
              {
                page: 1,
                label: 'Cover KV',
                note: 'Viettel AI Race 2026 — Together we can change opening title slide.',
              },
              {
                page: 2,
                label: 'Eligibility',
                note: 'Open globally to Individuals, Research Groups, and Organizations.',
              },
              {
                page: 3,
                label: '3 AI Tracks',
                note: '01 3D BTS Digital Twin · 02 Medical Knowledge AI · 03 LLM Infrastructure Optimization.',
              },
              {
                page: 4,
                label: 'Timeline',
                note: 'Full milestone roadmap from Registration (26/06) to Award Gala (11/09).',
              },
              {
                page: 5,
                label: '780M Prizes',
                note: '3 First Prizes (200M VND each) & 9 Consolation Prizes (20M VND each).',
              },
              {
                page: 6,
                label: 'Register & QR',
                note: '2-step team registration guide with scannable QR to competition.viettel.vn.',
              },
            ],
          },
        ],
      },
    ],
  },
  {
    id: 'viettel-talent-ecosystem',
    number: '02',
    orgBadge: 'VIETTEL GROUP',
    title: 'VIETTEL TALENT 2026',
    subtitle: 'Innovate at the Core — Key Visual, 30-Page Handbook & VFC Deck',
    client: 'Viettel Group · Viettel Talent 2026 (VDT & VFC)',
    role: 'Campaign Key Visual · Editorial Publication · Stage Presentation',
    year: '2026',
    categories: ['branding-kv', 'posm-print', 'decks-editorial'],
    accent: '#E11D48',
    accentSecondary: '#FDA4AF',
    coverSrc: '/viettel/vietteltalent2026-kv.jpg',
    coverFit: 'cover',
    coverBg: '#FFFFFF',
    coverLabel: 'Viettel Talent 2026 — Innovate at the Core Key Visual',
    summary:
      'Unified brand visuals, long-form editorial publication, and executive stage presentation for Viettel’s flagship talent ecosystem—spanning the launch key visual, a 30-page Official Handbook, and the VFC Closing Ceremony LED deck.',
    conceptNote:
      'Anchored by concentric orbital geometry ("Innovate at the core") connecting Viettel Digital Talent and Viettel Future Changemakers under one ecosystem. Clean white-and-crimson corporate grids elevate dense curricula, global speaker rosters (Google, Amazon, Microsoft, Adobe), and multi-year impact data (~21,000 VDT applications).',
    deliverables: [
      'Ecosystem Key Visual',
      '30-Page Editorial Handbook',
      'Closing Ceremony LED Slides',
      'Infographic & Data Tables',
    ],
    palette: ['#EE0033', '#E11D48', '#1F2937', '#F3F4F6', '#FFFFFF'],
    chapters: [
      {
        index: '01',
        title: 'Campaign Key Visual — Innovate at the Core',
        description:
          'Widescreen recruitment key visual uniting Viettel Digital Talent (VDT) and Viettel Future Changemakers (VFC) around a clean concentric tech orbit.',
        layout: 'single',
        assets: [
          {
            src: '/viettel/vietteltalent2026-kv.jpg',
            title: 'Viettel Talent 2026 — Official Launch Key Visual',
            caption:
              'One ecosystem, two talent pathways: spotlighting real alumni portraits, domain badges, QR application trigger, and the 15.03.2026 deadline.',
            fit: 'cover',
            bg: '#FFFFFF',
            span: 'sm:col-span-2',
            aspect: 'aspect-[16/9]',
          },
        ],
      },
      {
        index: '02',
        title: 'Flagship Publication — Viettel Talent 2026 Handbook (30 Pages)',
        description:
          'Complete multi-section editorial guidebook uniting Viettel Digital Talent (VDT) and Viettel Future Changemakers (VFC). Use the quick-jump bookmarks to inspect key spreads instantly.',
        layout: 'single',
        assets: [
          {
            type: 'pdf',
            docKind: 'OFFICIAL HANDBOOK',
            pageCount: 30,
            src: '/viettel/vietteltalent-handbook.pdf',
            title: 'Viettel Talent 2026 — Official Program Handbook',
            caption:
              '30-page comprehensive publication covering executive vision, 8 deep-tech tracks (VDT), 3 management tracks (VFC), global speaker rosters, 5 years of awarded tech initiatives, and alumni stories.',
            span: 'sm:col-span-2',
            aspect: 'aspect-[16/10]',
            bookmarks: [
              {
                page: 1,
                label: 'Cover & Intro',
                note: 'Dual-pathway ecosystem map introducing VDT & VFC.',
              },
              {
                page: 4,
                label: "Chairman's Note",
                note: 'Leadership vision statement from Chairman & CEO Lt. Gen. Tào Đức Thắng.',
              },
              {
                page: 6,
                label: 'Digital Talent',
                note: 'Section 1 opener & overview of 8 core deep-tech training domains.',
              },
              {
                page: 9,
                label: 'Tech Syllabus',
                note: '1,000+ training hours curriculum matrix across AI, Cloud, 5G, Semiconductor & Aerospace.',
              },
              {
                page: 11,
                label: 'Global Speakers',
                note: 'International professors & senior engineers from Texas, Warwick, Google & TikTok.',
              },
              {
                page: 14,
                label: 'VDT Initiatives',
                note: '5-year archive (2021–2025) of breakthrough student technology initiatives.',
              },
              {
                page: 20,
                label: 'VDT Impact',
                note: '~21,000 applications, 19+ countries, ~2,000 trained talents & alumni stories.',
              },
              {
                page: 21,
                label: 'Changemakers',
                note: 'Section 2: Viettel Future Changemakers (VFC) management trainee journey.',
              },
              {
                page: 26,
                label: 'VFC Mentors',
                note: 'Product & strategy leaders from Viettel, Amazon, Adobe & Microsoft.',
              },
              {
                page: 29,
                label: 'Results & Outro',
                note: '~6,000 VFC applications, 70+ trainees & closing brand manifesto.',
              },
            ],
          },
        ],
      },
      {
        index: '03',
        title: 'Event Presentation — VFC Closing Ceremony Deck (3 Slides)',
        description:
          'Widescreen stage & LED presentation visuals designed for the Viettel Future Changemakers Closing Ceremony ("Shape the Future — Dẫn lối tương lai").',
        layout: 'single',
        assets: [
          {
            type: 'pdf',
            docKind: 'STAGE SLIDE DECK',
            pageCount: 3,
            src: '/viettel/begiangvfc2024-slides_show.pdf',
            title: 'Viettel Future Changemakers — Closing Ceremony LED Slides',
            caption:
              '3-slide high-impact visual deck pairing sliced portrait framing, typographic vision clouds, and flagship business KPI callouts (TV360, Virtual Assistant, Viettel Money).',
            span: 'sm:col-span-2',
            aspect: 'aspect-[16/9]',
            bookmarks: [
              {
                page: 1,
                label: 'Closing Hero',
                note: 'Shape the Future title lockup with 6-panel sliced trainee portrait strip.',
              },
              {
                page: 2,
                label: 'Vision Collage',
                note: 'Kinetic typographic word-cloud celebrating national digital transformation projects.',
              },
              {
                page: 3,
                label: 'Impact Metrics',
                note: 'TV360 (400K users/mo), AI Virtual Assistant (4M interactions), Viettel Money (>100B VND).',
              },
            ],
          },
        ],
      },
      {
        index: '04',
        title: 'Event Films & Stage Screenings',
        description:
          'Official video storytelling produced for Viettel Talent & Viettel Future Changemakers—spanning full end-to-end event recap production and Phase 1 Closing Ceremony stage screening direction.',
        layout: 'bento',
        assets: [
          {
            type: 'video',
            id: 'vfc-2024-changemakers-recap',
            orgBadge: 'VIETTEL GROUP',
            program: 'Viettel Future Changemakers 2024',
            ownershipBadge: '100% FULL OWNERSHIP',
            role: 'Directing · Editing · Motion · Color & Sound',
            year: '2024',
            orientation: 'landscape',
            url: 'https://youtu.be/MNxHJ_w-h0g?si=8FPaYPopqhGlsa6B',
            title: 'Changemakers Competition — Official Event Recap',
            caption:
              'High-energy event recap capturing the competitive intensity, collaboration, and defining moments of Changemakers Competition (VFC 2024)—owned 100% end-to-end from storyline and pacing to editing and final delivery.',
            deliverables: ['100% Ownership', 'Event Recap', 'Editing & Motion'],
            accent: '#EE0033',
            accentSecondary: '#FDA4AF',
          },
          {
            type: 'video',
            id: 'viettel-talent-2026-phase1-closing',
            orgBadge: 'VIETTEL GROUP',
            program: 'Viettel Talent 2026 · Phase 1 Closing',
            ownershipBadge: 'SCRIPT & POST-PROD DIRECTION',
            role: 'Scriptwriting · Post-Production Direction',
            year: '2026',
            orientation: 'landscape',
            url: 'https://youtu.be/NzCFq5sJGWA',
            title: 'Viettel Talent 2026 — Phase 1 Closing Ceremony Film',
            caption:
              'Stage screening film premiered at the Viettel Talent 2026 Phase 1 Closing Ceremony—authored the narrative script, emotional pacing, and post-production direction for the editing pipeline.',
            deliverables: [
              'Scriptwriting',
              'Post-Prod Direction',
              'Stage Screening',
            ],
            accent: '#E11D48',
            accentSecondary: '#F4EF81',
          },
        ],
      },
    ],
  },
  {
    id: 'bullseye-in-s19ht',
    number: '03',
    orgBadge: 'FTU FORUM',
    title: 'BULLSEYE IN S19HT',
    subtitle: 'FTU Forum Gen 19 Recruitment Campaign',
    client: 'Foreign Trade University Student Forum',
    role: 'Key Visual · Brand Identity · Illustration · POSM',
    year: '2024',
    categories: ['branding-kv', 'posm-print', 'social'],
    accent: '#E71024',
    accentSecondary: '#F4EF81',
    coverSrc: '/forum/bullseye-kv-back.jpg',
    coverFit: 'cover',
    coverBg: '#09090D',
    coverLabel: 'Bullseye in S19HT — Final Recruitment Key Visual Cover',
    summary:
      'High-energy mecha-meets-darts visual identity for the 19th generation recruitment of FTU Forum—translating "Bullseye" and "Triple 19" into custom hero illustration, typography, merch, and social rollout.',
    conceptNote:
      'Rooted in childhood nostalgia turned into bold club identity: an RX-78 Gundam-inspired mascot launches a missile-stylized dart that shatters the dartboard—symbolizing breakthrough determination and the relentless energy of a new generation.',
    deliverables: [
      'Mecha Key Visual',
      'Custom Gaoranger Type',
      'Tri-Fold Flyer',
      'Sticker Pack & Keychains',
      'Social Campaign & Booth',
    ],
    palette: ['#E71024', '#EEBA4C', '#F4EF81', '#1D3557', '#0A0B0E'],
    chapters: [
      {
        index: '01',
        title: 'Final Key Visuals & Craft Anatomy',
        description:
          'Complete campaign key visuals paired with every vector-illustrated component crafted from scratch—balancing Super Sentai typographic punch with dynamic mecha storytelling.',
        layout: 'featured-grid',
        assets: [
          {
            src: '/forum/bullseye-kv-back.jpg',
            title: 'Widescreen Recruitment Key Visual Cover',
            caption:
              'Final campaign banner uniting the RX-78 mecha hero, shattered dartboard, and 4-stage recruitment timeline.',
            fit: 'cover',
            bg: '#08080C',
            span: 'sm:col-span-2',
            aspect: 'aspect-[16/9]',
          },
          {
            src: '/forum/bullseye-kv-avt.jpg',
            title: 'Square Key Visual & Event Avatar',
            caption:
              'High-impact square hero lockup engineered for Facebook/Instagram announcements and mobile event feeds.',
            fit: 'cover',
            bg: '#08080C',
            aspect: 'aspect-square',
          },
          {
            src: '/forum/bullseye-kv-text.png',
            title: 'Custom Event Wordmark',
            caption:
              'Inspired by Super Sentai Gaoranger lettering with a stylized dart replacing the apostrophe in a red-orange-yellow palette.',
            fit: 'contain',
            bg: '#08080C',
            aspect: 'aspect-square',
          },
          {
            src: '/forum/bullseye-kv-nhanvat.png',
            title: 'Mecha Mascot Character',
            caption:
              'Inspired by the classic 1979 Gundam RX-78, customized with subtle FTU Forum emblem cues.',
            fit: 'contain',
            bg: '#0A0A0F',
            aspect: 'aspect-[4/5]',
          },
          {
            src: '/forum/bullseye-kv-robothead.png',
            title: 'Vector Mecha Head Emblem',
            caption:
              'Clean geometric badge version engineered to scale down crisply on stickers, avatars, and merch.',
            fit: 'contain',
            bg: '#101218',
            aspect: 'aspect-[4/5]',
          },
          {
            src: '/forum/bullseye-kv-phitieu.png',
            title: 'Missile-Inspired Dart',
            caption:
              'Motion-blurred projectile blending dart geometry with mecha weaponry to drive visual velocity.',
            fit: 'contain',
            bg: '#0A0A0F',
            aspect: 'aspect-[16/10]',
          },
          {
            src: '/forum/bullseye-kv-dartboard.png',
            title: 'Shattered Dartboard',
            caption:
              'Fractured target board symbolizing breakthrough ambition and shattering personal limits.',
            fit: 'cover',
            bg: '#08080C',
            aspect: 'aspect-[16/10]',
          },
        ],
      },
      {
        index: '02',
        title: 'Print POSM & Tactile Merch',
        description:
          'Extending the digital visual system into physical touchpoints that prospective students could hold, collect, and take home from campus booths.',
        layout: 'bento',
        assets: [
          {
            src: '/forum/bullseye-flyer.png',
            title: 'Tri-Fold Recruitment Flyer',
            caption:
              'Structured editorial timeline of club activities, 4 department profiles, and recruitment milestones.',
            fit: 'contain',
            bg: '#09090D',
            span: 'sm:col-span-2',
            aspect: 'aspect-[16/10]',
          },
          {
            src: '/forum/bullseye-sticker.png',
            title: 'Streetwear Sticker Pack',
            caption:
              'Die-cut mecha head and wordmark decals packaged in matte zip-lock sleeves.',
            fit: 'contain',
            bg: '#09090D',
            aspect: 'aspect-[4/5]',
          },
          {
            src: '/forum/bullseye-keychain.png',
            title: 'Custom Acrylic Keychains',
            caption:
              'Dual-colorway missile-dart charms (Solar Orange & Crimson) for booth giveaway rewards.',
            fit: 'contain',
            bg: '#121318',
            aspect: 'aspect-[4/5]',
          },
        ],
      },
      {
        index: '03',
        title: 'Social Rollout & On-Ground Activation',
        description:
          'Cohesive visual translation across Instagram announcements, application reminders, and live campus recruitment booth experiences.',
        layout: 'single',
        assets: [
          {
            src: '/forum/bullseye-socialpost.png',
            title: 'Social Media & Campus Booth Showcase',
            caption:
              'Integrated feed posts, interview logistics cards, deadline reminders, and real-world booth photobooth & flyer activations.',
            fit: 'contain',
            bg: '#060609',
            span: 'sm:col-span-2',
            aspect: 'aspect-[16/9]',
          },
        ],
      },
    ],
  },
  {
    id: 'nhts-ftu-2025',
    number: '04',
    orgBadge: 'FTU',
    title: 'NGÀY HỘI TUYỂN SINH FTU 2025',
    subtitle: 'Con Đường Ra Biển Lớn — Voyage to the Open Sea',
    client: 'Foreign Trade University · Admissions Counseling Day',
    role: 'Solo Key Visual · Event Branding · Editorial Layout · POSM',
    year: '2025',
    categories: ['branding-kv', 'posm-print'],
    accent: '#38BDF8',
    accentSecondary: '#F97316',
    coverSrc: '/forum/nhts2025-kv-back.jpg',
    coverFit: 'cover',
    coverBg: '#080B12',
    coverLabel: 'Ngày Hội Tuyển Sinh FTU 2025 — Final Key Visual Cover',
    summary:
      "Full event visual identity for FTU's largest annual admissions day—centered on a container ship sailing toward global horizons, spanning stage backdrops, a multi-page admissions handbook, signage, and merch.",
    conceptNote:
      'A personal milestone: my first large-scale solo key visual system. The container ship embodies FTU’s spirit of global integration, with each colorful cargo block representing the diversity of majors and FTU’s core values—Inclusion, Diversity, Integrity, Innovation, Excellence, and Resilience.',
    deliverables: [
      'Key Visual Illustration',
      'Admissions Handbook Layout',
      'Backdrop & Hanging Banner',
      'Street Flags & Gift Bags',
      'Stationery & Avatar Frame',
    ],
    palette: ['#EF4444', '#F97316', '#3B82F6', '#38BDF8', '#F8FAFC'],
    chapters: [
      {
        index: '01',
        title: 'Final Key Visuals & Architecture',
        description:
          'Bold Gotham Black typography wrapped in shimmering crystal rings paired with a custom-illustrated ocean vessel cutting across open waters.',
        layout: 'featured-grid',
        assets: [
          {
            src: '/forum/nhts2025-kv-back.jpg',
            title: 'Widescreen Event Key Visual Cover',
            caption:
              'Final panoramic key visual uniting the crimson container ship, cable-stayed bridge horizon, and 30/03/2025 event lockup.',
            fit: 'cover',
            bg: '#080B12',
            span: 'sm:col-span-2',
            aspect: 'aspect-[16/9]',
          },
          {
            src: '/forum/nhts2025-kv-avt.jpg',
            title: 'Square Key Visual & Event Avatar',
            caption:
              'Centered square key visual framed with official FTU crests for social announcements and event profile launches.',
            fit: 'cover',
            bg: '#080B12',
            aspect: 'aspect-square',
          },
          {
            src: '/forum/nhts2025-kv-text.png',
            title: '3D Crystal Ring Typography',
            caption:
              'Gotham Black title lockup energized with coral-to-orange gradients and iridescent semi-circular rings.',
            fit: 'contain',
            bg: '#080B12',
            aspect: 'aspect-square',
          },
          {
            src: '/forum/nhts2025-kv-ship.png',
            title: 'Hero Container Ship Illustration',
            caption:
              'Vector-illustrated crimson hull carrying multi-colored containers symbolizing FTU’s diverse academic faculties.',
            fit: 'contain',
            bg: '#080B12',
            aspect: 'aspect-[16/10]',
          },
          {
            src: '/forum/nhts2025-backdrop.png',
            title: 'L-Shaped Main Check-In Backdrop',
            caption:
              'Spatial wrap separating the hero vessel illustration from schedule logistics for crisp campus wayfinding and photo moments.',
            fit: 'contain',
            bg: '#080B12',
            aspect: 'aspect-[16/10]',
          },
          {
            src: '/forum/nhts2025-laptop.png',
            title: 'Digital Key Visual Showcase',
            caption:
              'High-contrast widescreen adaptation for online admissions portals, livestream backdrops, and web banners.',
            fit: 'contain',
            bg: '#080B12',
            span: 'sm:col-span-2',
            aspect: 'aspect-[16/10]',
          },
        ],
      },
      {
        index: '02',
        title: 'Editorial Publication — Cẩm Nang Tuyển Sinh 2025',
        description:
          'Complete print cover design and multi-column interior layout for FTU’s official undergraduate admissions guidebook.',
        layout: 'trio',
        assets: [
          {
            src: '/forum/nhts2025-brochure_front.png',
            title: 'Handbook Front Cover',
            caption:
              'Clean institutional header framing the hero ship illustration with crisp typographic hierarchy.',
            fit: 'contain',
            bg: '#090B11',
            aspect: 'aspect-[4/5]',
          },
          {
            src: '/forum/nhts2025-brochure_back.png',
            title: 'Handbook Back Cover',
            caption:
              'Continuous sky-and-bridge horizon artwork with editorial credits and playful FTU signature mark.',
            fit: 'contain',
            bg: '#090B11',
            aspect: 'aspect-[4/5]',
          },
          {
            src: '/forum/nhts2025-brochure_open.png',
            title: 'Interior Editorial Spread',
            caption:
              'Balanced 2-column typography, aerial campus photography, and clean blue section bars for effortless reading.',
            fit: 'contain',
            bg: '#090B11',
            span: 'sm:col-span-2',
            aspect: 'aspect-[16/10]',
          },
        ],
      },
      {
        index: '03',
        title: 'Event Space, Signage & Merch Ecosystem',
        description:
          'End-to-end brand rollout across physical campus structures, take-home bags, custom event stationery, and social avatar activations.',
        layout: 'bento',
        assets: [
          {
            src: '/forum/nhts2025-stationeryset.png',
            title: 'Complete POSM & Stationery Flatlay',
            caption:
              'Isometric campus map, stamp cards, admissions handbook, event flyer, custom NHTS packing tape, and mascot keychain.',
            fit: 'cover',
            bg: '#E5E7EB',
            span: 'sm:col-span-2',
            aspect: 'aspect-[16/10]',
          },
          {
            src: '/forum/nhts2025-banner.png',
            title: 'Suspended Overhead Venue Banner',
            caption:
              'Wide panoramic layout balancing vessel motion, event schedule, and sponsor recognition.',
            fit: 'contain',
            bg: '#090B11',
            aspect: 'aspect-[16/10]',
          },
          {
            src: '/forum/nhts2025-flagbanner.png',
            title: 'Double-Sided Street Pole Flags',
            caption:
              'Student ambassador vertical banners highlighting FTU values: Integrity, Resilience, Innovation, Excellence.',
            fit: 'contain',
            bg: '#090B11',
            aspect: 'aspect-[16/10]',
          },
          {
            src: '/forum/nhts2025-bag_front.png',
            title: 'Event Paper Gift Bag — Front',
            caption:
              'Full-bleed key visual adaptation tailored around rope handles.',
            fit: 'contain',
            bg: '#090B11',
            aspect: 'aspect-[4/5]',
          },
          {
            src: '/forum/nhts2025-bag_back.png',
            title: 'Event Paper Gift Bag — Back',
            caption:
              'Clean horizon continuation anchored by official Foreign Trade University institutional branding.',
            fit: 'contain',
            bg: '#090B11',
            aspect: 'aspect-[4/5]',
          },
          {
            src: '/forum/nhts2025-avatarframe.png',
            title: 'Community Avatar Frame Activation',
            caption:
              'Iridescent geometric frame system driving pre-event social buzz among organizing crew and volunteers.',
            fit: 'cover',
            bg: '#0A0A0D',
            span: 'sm:col-span-2',
            aspect: 'aspect-[16/10]',
          },
        ],
      },
    ],
  },
  {
    id: 'ftu-admissions-social',
    number: '05',
    orgBadge: 'FTU',
    title: 'FTU 2025 ADMISSIONS SYSTEM',
    subtitle: 'Official Brand Visuals & Social Media Suite',
    client: 'Foreign Trade University · Admissions Communications',
    role: 'Visual System · Social Media Design · Brand Typography',
    year: '2024–2025',
    categories: ['social', 'branding-kv'],
    accent: '#EF4444',
    accentSecondary: '#FCA5A5',
    coverSrc: '/forum/ftu-branding1.png',
    coverFit: 'cover',
    coverBg: '#160707',
    coverLabel: 'FTU Crimson Billboard Expression & Social Suite',
    summary:
      "A cohesive suite of social announcements, countdowns, webinar cards, and expressive brand visuals crafted for FTU's 2024–2025 enrollment cycle—balancing institutional clarity with unmistakable FTU red energy.",
    conceptNote:
      'Admissions communications must be scannable in under 2 seconds on mobile feeds while staying unmistakably Foreign Trade University. By anchoring every template in signature FTU Crimson, high-contrast glass cards, and punchy typographic hierarchy, serious announcements and student community posts share one unified voice.',
    deliverables: [
      'OOH Brand Expression',
      '3D Pop Wordmark',
      'Official Announcement Templates',
      'Countdown & Webinar Cards',
      'K64 Community Launch',
    ],
    palette: ['#DC2626', '#EF4444', '#FCA5A5', '#FFFFFF', '#18181B'],
    chapters: [
      {
        index: '01',
        title: 'Brand Expression & Typographic Craft',
        description:
          'Bold red typographic explorations translating FTU’s spirited identity across environmental OOH and playful pop-art stickers.',
        layout: 'bento',
        assets: [
          {
            src: '/forum/ftu-branding1.png',
            title: 'Environmental OOH Billboard Mockup',
            caption:
              'Layered outlined and italic display type across signature FTU crimson gradients.',
            fit: 'cover',
            bg: '#0B0606',
            aspect: 'aspect-[16/10]',
          },
          {
            src: '/forum/ftu-branding2.png',
            title: 'Pop-Burst 3D Typographic Badge',
            caption:
              'High-impact comic-extruded FTU wordmark created for energetic student outreach touchpoints.',
            fit: 'contain',
            bg: '#141418',
            aspect: 'aspect-[16/10]',
          },
        ],
      },
      {
        index: '02',
        title: '2025 Enrollment Social Media Suite',
        description:
          'Six real campaign posts spanning high-stakes official announcements, registration countdowns, live webinars, and the K64 incoming student group launch.',
        layout: 'social-grid',
        assets: [
          {
            src: '/forum/ftu-social1.png',
            title: 'K64 Incoming Group Launch — Brave The Storm',
            caption:
              'Playful textured crimson card welcoming the 2007 cohort into FTU’s official freshman community.',
            fit: 'contain',
            bg: '#09090C',
            aspect: 'aspect-[16/10]',
          },
          {
            src: '/forum/ftu-social6.png',
            title: '2025 Undergraduate Admission Methods',
            caption:
              '3D geometric crystal accents framing key admission method disclosures with bold readability.',
            fit: 'contain',
            bg: '#09090C',
            aspect: 'aspect-[16/10]',
          },
          {
            src: '/forum/ftu-social2.png',
            title: 'Portal Closing 1-Week Countdown',
            caption:
              'High-urgency frosted crimson layout spotlighting the PT 1, 3, 4 registration deadline.',
            fit: 'contain',
            bg: '#09090C',
            aspect: 'aspect-[16/10]',
          },
          {
            src: '/forum/ftu-social3.png',
            title: 'Trial Registration System Launch',
            caption:
              'High-contrast inverted pill tags drawing immediate eye focus to critical system open status.',
            fit: 'contain',
            bg: '#09090C',
            aspect: 'aspect-[16/10]',
          },
          {
            src: '/forum/ftu-social4.png',
            title: 'Official 2025 Admissions Disclosure',
            caption:
              'Clean white-centered editorial card with metallic institution pill for formal announcements.',
            fit: 'contain',
            bg: '#09090C',
            aspect: 'aspect-[16/10]',
          },
          {
            src: '/forum/ftu-social5.png',
            title: 'Admissions Consultation Webinar',
            caption:
              'Date-forward card hierarchy optimizing webinar registration clarity across Facebook and Zalo.',
            fit: 'contain',
            bg: '#09090C',
            aspect: 'aspect-[16/10]',
          },
        ],
      },
    ],
  },
  {
    id: 'ctv-nhts-station-63',
    number: '06',
    orgBadge: 'FTU',
    title: 'STATION 63 // TUYỂN CTV NHTS',
    subtitle: 'F1 Pit Stop Recruitment Key Visual',
    client: 'FTU Admissions Counseling Day 2024',
    role: 'Concept Direction · Vector Illustration · Key Visual',
    year: '2024',
    categories: ['branding-kv'],
    accent: '#FACC15',
    accentSecondary: '#EF4444',
    coverSrc: '/forum/kv-ctv_back.png',
    coverFit: 'cover',
    // Subtle zoom crops out the black margin baked inside kv-ctv_back.png so all 4 cards bleed edge-to-edge identically
    coverImgClass: 'scale-[1.24]',
    coverBg: '#09090D',
    coverLabel: 'Top-Down Formula 1 Pit Stop Recruitment Key Visual',
    summary:
      'An F1 pit-stop concept ("Station 63") designed to recruit collaborators for NHTS 2024—capturing the synchronized speed, split-second coordination, and high-octane teamwork behind running a flagship campus event.',
    conceptNote:
      'Instead of generic recruitment posters, the entire event crew is framed from a birds-eye Formula 1 pit lane perspective: every collaborator plays a mission-critical role at "Station 63" (a nod to cohort K63) to refuel and launch the main race car at peak velocity.',
    deliverables: [
      'Top-Down Vector Illustration',
      'Widescreen Event Cover',
      'Square Avatar Adaptation',
      'Custom Racing Wordmark',
    ],
    palette: ['#E11D48', '#FACC15', '#3B82F6', '#1E1B2E', '#FFFFFF'],
    chapters: [
      {
        index: '01',
        title: 'Key Visual & Multi-Format System',
        description:
          'Vector-illustrated in Adobe Illustrator and textured in Photoshop, cleanly adapted across widescreen event covers and square social avatars.',
        layout: 'bento',
        assets: [
          {
            src: '/forum/kv-ctv_back.png',
            title: 'Widescreen Event Cover Key Visual',
            caption:
              'Asymmetric racing-track composition pairing the Pit Stop Station 63 scene with clear application and interview dates.',
            fit: 'contain',
            bg: '#08080D',
            span: 'sm:col-span-2',
            aspect: 'aspect-[16/9]',
          },
          {
            src: '/forum/kv-ctv_avt.png',
            title: 'Square Event Avatar & Social Feed Visual',
            caption:
              'Centered pit-box crop accented with checkered race flags to maximize punch inside square social thumbnails.',
            fit: 'contain',
            bg: '#08080D',
            span: 'sm:col-span-2',
            aspect: 'aspect-[16/11]',
          },
        ],
      },
    ],
  },
];

// Standalone single-piece visuals, one-off banners, and side projects (easily extensible!)
const OTHER_CREATIVE_PROJECTS = [
  {
    id: 'ves-scholarship',
    orgBadge: 'VIETTEL GROUP',
    category: 'KEY VISUAL BANNER',
    year: '2026',
    title: 'VIETTEL EXCELLENCE SCHOLARSHIP',
    subtitle: 'National & International Scholarship Launch Banner',
    caption:
      'Crisp white-and-crimson architectural hero banner built for web portals and talent outreach—spotlighting 15 international and 60 domestic scholarship grants.',
    src: '/viettel/ves_scholarship-banner.jpg',
    fit: 'cover',
    bg: '#F8FAFC',
    accent: '#EE0033',
    accentSecondary: '#FDA4AF',
    deliverables: ['Web Hero Banner', 'Campaign Key Visual', 'Talent Outreach'],
  },
];

// Dedicated Video & Motion Production Archive (Supports 16:9 Landscape & 9:16 Vertical Shorts/Reels)
const CREATIVE_VIDEOS = [
  {
    id: 'vfc-2024-changemakers-recap',
    orgBadge: 'VIETTEL GROUP',
    program: 'Viettel Future Changemakers 2024',
    ownershipBadge: '100% FULL OWNERSHIP',
    role: 'End-to-End Video Production · Editing · Motion',
    year: '2024',
    orientation: 'landscape',
    url: 'https://youtu.be/MNxHJ_w-h0g?si=8FPaYPopqhGlsa6B',
    title: 'CHANGEMAKERS COMPETITION — EVENT RECAP',
    subtitle: 'Viettel Future Changemakers 2024',
    caption:
      'High-energy event recap capturing the competitive intensity, teamwork, and breakthrough moments of Changemakers Competition—handled 100% independently from narrative pacing and cutting to motion polish and final master.',
    deliverables: [
      '100% End-to-End Ownership',
      'Event Recap Film',
      'Editing & Sound Pacing',
    ],
    accent: '#EE0033',
    accentSecondary: '#FDA4AF',
  },
  {
    id: 'viettel-talent-2026-phase1-closing',
    orgBadge: 'VIETTEL GROUP',
    program: 'Viettel Talent 2026 · Phase 1 Closing Ceremony',
    ownershipBadge: 'SCRIPT & POST-PROD DIRECTION',
    role: 'Scriptwriting · Post-Production Creative Direction',
    year: '2026',
    orientation: 'landscape',
    url: 'https://youtu.be/NzCFq5sJGWA',
    title: 'VIETTEL TALENT 2026 — PHASE 1 CLOSING FILM',
    subtitle: 'Official Stage Screening Video',
    caption:
      'Featured screening film celebrating trainees at the Viettel Talent 2026 Phase 1 Closing Ceremony—leading script development, storytelling rhythm, and hands-on post-production direction for the editing team.',
    deliverables: [
      'Scriptwriting',
      'Post-Production Direction',
      'Mainstage Screening',
    ],
    accent: '#E11D48',
    accentSecondary: '#F4EF81',
  },
];

const CREATIVE_DISCIPLINES = [
  'BRAND IDENTITY',
  'KEY VISUALS',
  'VECTOR ILLUSTRATION',
  'EDITORIAL LAYOUT',
  'EVENT POSM',
  'SOCIAL SYSTEMS',
  'TYPOGRAPHY',
  'ART DIRECTION',
];

// ============================================================================
// 2. HELPERS & GLOBAL DESIGN SYSTEM STYLES
// ============================================================================

const normalizeText = (str) =>
  String(str || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim();

const formatIndex = (idx) => String(idx + 1).padStart(2, '0');

// Extracts clean 11-char YouTube video ID from youtu.be, watch?v=, shorts/, or embed/ URLs
const extractYouTubeId = (urlOrId) => {
  const raw = String(urlOrId || '').trim();
  if (!raw) return '';
  if (/^[a-zA-Z0-9_-]{11}$/.test(raw)) return raw;
  const match = raw.match(
    /(?:youtu\.be\/|youtube\.com\/(?:watch\?(?:.*&)?v=|embed\/|shorts\/|live\/))([a-zA-Z0-9_-]{11})/
  );
  return match ? match[1] : '';
};

const AppleStyleSystem = () => (
  <style>{`
    @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=JetBrains+Mono:wght@400;500;600;700&family=Syne:wght@600;700;800&display=swap');

    :root {
      --canvas: #F5F5F7;
      --ink: #1D1D1F;
      --ink-muted: #6E6E73;
      --accent: #4F46E5;
    }

    html {
      scroll-behavior: smooth;
      font-family: -apple-system, BlinkMacSystemFont, 'SF Pro Display', 'Inter', system-ui, sans-serif;
      -webkit-font-smoothing: antialiased;
      -moz-osx-font-smoothing: grayscale;
    }

    body {
      margin: 0;
      padding: 0;
      overflow-x: hidden;
    }

    .apple-glass {
      background: rgba(255, 255, 255, 0.72);
      backdrop-filter: saturate(180%) blur(24px);
      -webkit-backdrop-filter: saturate(180%) blur(24px);
      border: 1px solid rgba(255, 255, 255, 0.85);
      box-shadow:
        0 8px 32px rgba(15, 23, 42, 0.06),
        inset 0 1px 0 rgba(255, 255, 255, 0.9);
    }

    .apple-glass-card {
      background: rgba(255, 255, 255, 0.78);
      backdrop-filter: saturate(160%) blur(20px);
      -webkit-backdrop-filter: saturate(160%) blur(20px);
      border: 1px solid rgba(255, 255, 255, 0.9);
      box-shadow:
        0 10px 30px rgba(15, 23, 42, 0.05),
        inset 0 1px 0 rgba(255, 255, 255, 0.95);
    }

    /* Dynamic Expanding Experience Card (GPU-accelerated, zero layout jitter) */
    .exp-card-shell {
      position: relative;
      transform: perspective(1200px) rotateX(var(--rx, 0deg)) rotateY(var(--ry, 0deg)) translateY(var(--ty, 0px));
      transition:
        flex-grow 520ms cubic-bezier(0.22, 1, 0.36, 1),
        transform 240ms cubic-bezier(0.22, 1, 0.36, 1),
        box-shadow 420ms cubic-bezier(0.22, 1, 0.36, 1),
        border-color 360ms ease;
      will-change: flex-grow, transform;
    }

    .exp-spotlight {
      background: radial-gradient(
        340px circle at var(--mx, 50%) var(--my, 30%),
        var(--spot-color, rgba(99, 102, 241, 0.24)),
        transparent 70%
      );
    }

    @keyframes modalIn {
      from {
        opacity: 0;
        transform: translateY(18px) scale(0.985);
      }
      to {
        opacity: 1;
        transform: translateY(0) scale(1);
      }
    }

    .animate-modal-in {
      animation: modalIn 0.28s cubic-bezier(0.16, 1, 0.3, 1) forwards;
    }

    @keyframes toastSlideUp {
      from {
        opacity: 0;
        transform: translate(-50%, 14px);
      }
      to {
        opacity: 1;
        transform: translate(-50%, 0);
      }
    }

    .animate-toast {
      animation: toastSlideUp 0.24s cubic-bezier(0.16, 1, 0.3, 1) forwards;
    }

    /* ======================================================================
       CREATIVE / ENERGETIC MODE & CINEMATIC SWITCH PORTAL TRANSITION
    ====================================================================== */
    .font-syne {
      font-family: 'Syne', 'Inter', sans-serif;
    }

    .font-mono-tech {
      font-family: 'JetBrains Mono', ui-monospace, SFMono-Regular, monospace;
    }

    .creative-grid-bg {
      background-color: #08080A;
      background-image:
        linear-gradient(to right, rgba(255, 255, 255, 0.035) 1px, transparent 1px),
        linear-gradient(to bottom, rgba(255, 255, 255, 0.035) 1px, transparent 1px);
      background-size: 48px 48px;
    }

    .text-stroke-white {
      -webkit-text-stroke: 1.5px rgba(255, 255, 255, 0.85);
      color: transparent;
    }

    @keyframes marqueeTrack {
      0% { transform: translate3d(0, 0, 0); }
      100% { transform: translate3d(-50%, 0, 0); }
    }

    .animate-marquee {
      display: flex;
      width: max-content;
      will-change: transform;
      animation: marqueeTrack 22s linear infinite;
    }

    .animate-marquee:hover,
    .marquee-paused {
      animation-play-state: paused;
    }

    .perf-card {
      contain: layout style paint;
    }

    .modal-scroll-area {
      overscroll-behavior: contain;
      -webkit-overflow-scrolling: touch;
      will-change: scroll-position;
    }

    @keyframes portalClipExpand {
      0% {
        clip-path: circle(0px at var(--ox, 50%) var(--oy, 40px));
      }
      100% {
        clip-path: circle(155vmax at var(--ox, 50%) var(--oy, 40px));
      }
    }

    @keyframes portalShockwave {
      0% {
        transform: translate(-50%, -50%) scale(0.15);
        opacity: 0.95;
      }
      100% {
        transform: translate(-50%, -50%) scale(16);
        opacity: 0;
      }
    }

    @keyframes portalLabelPop {
      0% {
        opacity: 0;
        transform: translateY(16px) scale(0.92);
        letter-spacing: 0.22em;
      }
      100% {
        opacity: 1;
        transform: translateY(0) scale(1);
        letter-spacing: 0.14em;
      }
    }

    @keyframes portalProgressBar {
      0% { transform: scaleX(0); }
      100% { transform: scaleX(1); }
    }

    @keyframes modeEntrance {
      0% {
        opacity: 0;
        transform: translateY(14px) scale(0.99);
      }
      100% {
        opacity: 1;
        transform: none;
      }
    }

    @keyframes switchBtnSheen {
      0% { transform: translateX(-140%) skewX(-18deg); }
      100% { transform: translateX(240%) skewX(-18deg); }
    }

    .portal-curtain-in {
      animation: portalClipExpand 520ms cubic-bezier(0.76, 0, 0.24, 1) forwards;
    }

    .portal-curtain-out {
      clip-path: circle(155vmax at var(--ox, 50%) var(--oy, 40px));
      opacity: 0;
      transform: scale(1.04);
      transition:
        opacity 460ms cubic-bezier(0.16, 1, 0.3, 1),
        transform 460ms cubic-bezier(0.16, 1, 0.3, 1);
    }

    .portal-shockwave {
      animation: portalShockwave 640ms cubic-bezier(0.16, 1, 0.3, 1) forwards;
    }

    .portal-label-in {
      animation: portalLabelPop 360ms cubic-bezier(0.16, 1, 0.3, 1) 110ms both;
    }

    .portal-bar-fill {
      transform-origin: left center;
      animation: portalProgressBar 460ms cubic-bezier(0.22, 1, 0.36, 1) 60ms both;
    }

    /* Using backwards fill so no lingering transform creates a containing block for fixed elements */
    .animate-mode-in {
      animation: modeEntrance 540ms cubic-bezier(0.16, 1, 0.3, 1) backwards;
    }

    .switch-sheen::after {
      content: '';
      position: absolute;
      inset: 0;
      width: 45%;
      background: linear-gradient(
        90deg,
        transparent,
        rgba(255, 255, 255, 0.5),
        transparent
      );
      transform: translateX(-140%) skewX(-18deg);
      pointer-events: none;
    }

    .switch-sheen:hover::after {
      animation: switchBtnSheen 680ms ease forwards;
    }
  `}</style>
);

// ============================================================================
// 3. REAL A4 PDF GENERATOR & CLEAN IFRAME PRINT ENGINE (ORIGINAL PRESERVED)
// ============================================================================

function buildSinglePageA4Pdf(jpegBytes, imgWidth, imgHeight) {
  const encoder = new TextEncoder();
  const pageWidth = 595.28; // A4 width in pt
  const pageHeight = 841.89; // A4 height in pt

  const chunks = [];
  let byteOffset = 0;

  const pushStr = (str) => {
    const bytes = encoder.encode(str);
    chunks.push(bytes);
    byteOffset += bytes.length;
  };

  const pushBytes = (bytes) => {
    chunks.push(bytes);
    byteOffset += bytes.length;
  };

  const offsets = [0];

  pushStr('%PDF-1.4\n');
  pushBytes(new Uint8Array([0x25, 0xe2, 0xe3, 0xcf, 0xd3, 0x0a]));

  offsets.push(byteOffset);
  pushStr('1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n');

  offsets.push(byteOffset);
  pushStr('2 0 obj\n<< /Type /Pages /Kids [3 0 R] /Count 1 >>\nendobj\n');

  offsets.push(byteOffset);
  pushStr(
    `3 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${pageWidth} ${pageHeight}] /Resources << /XObject << /Im0 4 0 R >> >> /Contents 5 0 R >>\nendobj\n`
  );

  offsets.push(byteOffset);
  pushStr(
    `4 0 obj\n<< /Type /XObject /Subtype /Image /Width ${imgWidth} /Height ${imgHeight} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${jpegBytes.length} >>\nstream\n`
  );
  pushBytes(jpegBytes);
  pushStr('\nendstream\nendobj\n');

  const contentStr = `q\n${pageWidth} 0 0 ${pageHeight} 0 0 cm\n/Im0 Do\nQ\n`;
  const contentBytes = encoder.encode(contentStr);
  offsets.push(byteOffset);
  pushStr(`5 0 obj\n<< /Length ${contentBytes.length} >>\nstream\n`);
  pushBytes(contentBytes);
  pushStr('endstream\nendobj\n');

  const xrefOffset = byteOffset;
  pushStr(`xref\n0 ${offsets.length}\n`);
  pushStr('0000000000 65535 f \n');
  for (let i = 1; i < offsets.length; i += 1) {
    pushStr(`${String(offsets[i]).padStart(10, '0')} 00000 n \n`);
  }

  pushStr(
    `trailer\n<< /Size ${offsets.length} /Root 1 0 R >>\nstartxref\n${xrefOffset}\n%%EOF`
  );

  const output = new Uint8Array(byteOffset);
  let cursor = 0;
  for (const chunk of chunks) {
    output.set(chunk, cursor);
    cursor += chunk.length;
  }
  return output;
}

function generateResumePdfBlob(tags) {
  const W = 1654; // 200 DPI A4 width
  const H = 2339; // 200 DPI A4 height
  const marginX = 112;
  const contentW = W - marginX * 2;
  const fontFamily =
    '-apple-system, BlinkMacSystemFont, "Inter", "Segoe UI", Roboto, Helvetica, Arial, sans-serif';

  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Canvas 2D context unavailable');

  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(0, 0, W, H);
  ctx.textBaseline = 'top';

  const drawWrapped = (text, x, startY, maxWidth, lineHeight) => {
    const words = String(text || '').split(/\s+/);
    let line = '';
    let y = startY;
    for (let i = 0; i < words.length; i += 1) {
      const testLine = line ? `${line} ${words[i]}` : words[i];
      if (ctx.measureText(testLine).width > maxWidth && line) {
        ctx.fillText(line, x, y);
        line = words[i];
        y += lineHeight;
      } else {
        line = testLine;
      }
    }
    if (line) {
      ctx.fillText(line, x, y);
      y += lineHeight;
    }
    return y;
  };

  const drawSectionHeader = (label, startY) => {
    ctx.fillStyle = '#4F46E5';
    ctx.font = `700 19px ${fontFamily}`;
    ctx.fillText(label, marginX, startY);
    ctx.fillStyle = '#E5E7EB';
    ctx.fillRect(marginX, startY + 28, contentW, 2);
    return startY + 44;
  };

  let y = 100;

  ctx.fillStyle = '#111827';
  ctx.font = `700 48px ${fontFamily}`;
  ctx.fillText(PROFILE.upperName, marginX, y);
  y += 60;

  ctx.fillStyle = '#4F46E5';
  ctx.font = `600 24px ${fontFamily}`;
  ctx.fillText(PROFILE.title, marginX, y);
  y += 38;

  ctx.fillStyle = '#4B5563';
  ctx.font = `400 20px ${fontFamily}`;
  ctx.fillText(
    `${PROFILE.contact.email}   |   ${PROFILE.contact.phone}   |   ${PROFILE.contact.address}`,
    marginX,
    y
  );
  y += 38;

  ctx.fillStyle = '#1D1D1F';
  ctx.fillRect(marginX, y, contentW, 3);
  y += 32;

  y = drawSectionHeader('PROFESSIONAL SUMMARY', y);
  ctx.fillStyle = '#1F2937';
  ctx.font = `400 21px ${fontFamily}`;
  y = drawWrapped(PROFILE.summary, marginX, y, contentW, 32);
  y += 28;

  y = drawSectionHeader('WORK EXPERIENCE', y);

  EXPERIENCES.forEach((exp) => {
    ctx.fillStyle = '#111827';
    ctx.font = `700 23px ${fontFamily}`;
    ctx.fillText(exp.role, marginX, y);

    const roleWidth = ctx.measureText(exp.role).width;
    ctx.fillStyle = '#4B5563';
    ctx.font = `500 22px ${fontFamily}`;
    ctx.fillText(`  —  ${exp.company}`, marginX + roleWidth, y + 1);

    ctx.fillStyle = '#6B7280';
    ctx.font = `600 19px ${fontFamily}`;
    const periodWidth = ctx.measureText(exp.period).width;
    ctx.fillText(exp.period, marginX + contentW - periodWidth, y + 3);
    y += 36;

    exp.whatIDid.responsibilities.forEach((resp) => {
      const bulletX = marginX + 10;
      const textX = marginX + 32;
      const maxBulletW = contentW - 32;

      ctx.fillStyle = '#4F46E5';
      ctx.font = `700 20px ${fontFamily}`;
      ctx.fillText('•', bulletX, y);

      ctx.fillStyle = '#1F2937';
      ctx.font = `400 20px ${fontFamily}`;
      y = drawWrapped(
        `${resp.title}: ${resp.detail}`,
        textX,
        y,
        maxBulletW,
        30
      );
      y += 8;
    });

    y += 18;
  });

  y += 6;
  const colGap = 56;
  const colW = (contentW - colGap) / 2;
  const rightColX = marginX + colW + colGap;

  ctx.fillStyle = '#4F46E5';
  ctx.font = `700 19px ${fontFamily}`;
  ctx.fillText('EDUCATION', marginX, y);
  ctx.fillStyle = '#E5E7EB';
  ctx.fillRect(marginX, y + 28, colW, 2);

  let leftY = y + 44;
  PROFILE.education.forEach((edu) => {
    ctx.fillStyle = '#111827';
    ctx.font = `700 21px ${fontFamily}`;
    leftY = drawWrapped(edu.school, marginX, leftY, colW, 28);

    ctx.fillStyle = '#374151';
    ctx.font = `500 19px ${fontFamily}`;
    leftY = drawWrapped(edu.degree, marginX, leftY + 2, colW, 26);

    ctx.fillStyle = '#6B7280';
    ctx.font = `400 18px ${fontFamily}`;
    leftY = drawWrapped(
      `${edu.period}  ·  ${edu.scoreLabel}: ${edu.scoreValue}`,
      marginX,
      leftY + 2,
      colW,
      26
    );
    leftY += 18;
  });

  ctx.fillStyle = '#4F46E5';
  ctx.font = `700 19px ${fontFamily}`;
  ctx.fillText('CORE COMPETENCIES & CREDENTIALS', rightColX, y);
  ctx.fillStyle = '#E5E7EB';
  ctx.fillRect(rightColX, y + 28, colW, 2);

  let rightY = y + 44;
  const competencyItems = [...tags.map((t) => t.label), 'IELTS: 8.0'];
  competencyItems.forEach((item) => {
    ctx.fillStyle = '#4F46E5';
    ctx.font = `700 20px ${fontFamily}`;
    ctx.fillText('•', rightColX + 6, rightY);

    ctx.fillStyle = '#1F2937';
    ctx.font = `400 20px ${fontFamily}`;
    rightY = drawWrapped(item, rightColX + 28, rightY, colW - 28, 30);
    rightY += 6;
  });

  const dataUrl = canvas.toDataURL('image/jpeg', 0.95);
  const base64 = dataUrl.split(',')[1];
  const binaryStr = window.atob(base64);
  const jpegBytes = new Uint8Array(binaryStr.length);
  for (let i = 0; i < binaryStr.length; i += 1) {
    jpegBytes[i] = binaryStr.charCodeAt(i);
  }

  const pdfBytes = buildSinglePageA4Pdf(jpegBytes, W, H);
  return new Blob([pdfBytes], { type: 'application/pdf' });
}

function printCleanResumeDocument(tags) {
  const esc = (s) =>
    String(s || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;');

  const html = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8" />
<title>${esc(PROFILE.name)} — Resume</title>
<style>
  @page { size: A4; margin: 14mm; }
  * { box-sizing: border-box; }
  body {
    margin: 0;
    color: #1D1D1F;
    font-family: -apple-system, BlinkMacSystemFont, "Inter", "Segoe UI", Roboto, sans-serif;
    font-size: 10.5pt;
    line-height: 1.45;
  }
  .header { border-bottom: 1.5px solid #1D1D1F; padding-bottom: 10px; margin-bottom: 14px; }
  h1 { margin: 0; font-size: 20pt; letter-spacing: -0.02em; }
  .subtitle { margin: 2px 0 6px; color: #4F46E5; font-weight: 600; font-size: 11pt; }
  .meta { font-size: 9.5pt; color: #555; }
  h2 {
    margin: 14px 0 6px;
    font-size: 9pt;
    text-transform: uppercase;
    letter-spacing: 0.1em;
    color: #4F46E5;
    border-bottom: 1px solid #E5E7EB;
    padding-bottom: 3px;
  }
  .role-head { display: flex; justify-content: space-between; align-items: baseline; gap: 8px; margin-top: 10px; }
  .role-title { font-weight: 700; font-size: 10.5pt; }
  .role-company { font-weight: 400; color: #555; }
  .role-period { font-size: 9.5pt; color: #666; white-space: nowrap; }
  ul { margin: 4px 0 0; padding-left: 16px; }
  li { margin-bottom: 3px; }
  .grid { display: grid; grid-template-columns: 1fr 1fr; gap: 20px; margin-top: 8px; }
  .edu-item { margin-bottom: 8px; }
  .edu-school { font-weight: 700; }
  .edu-meta { color: #666; font-size: 9.5pt; }
</style>
</head>
<body>
  <div class="header">
    <h1>${esc(PROFILE.upperName)}</h1>
    <div class="subtitle">${esc(PROFILE.title)}</div>
    <div class="meta">${esc(PROFILE.contact.email)} | ${esc(PROFILE.contact.phone)} | ${esc(PROFILE.contact.address)}</div>
  </div>
  <h2>Professional Summary</h2>
  <p style="margin:0;">${esc(PROFILE.summary)}</p>
  <h2>Work Experience</h2>
  ${EXPERIENCES.map(
    (exp) => `
    <div class="role-head">
      <div class="role-title">${esc(exp.role)} <span class="role-company">— ${esc(exp.company)}</span></div>
      <div class="role-period">${esc(exp.period)}</div>
    </div>
    <ul>
      ${exp.whatIDid.responsibilities
        .map(
          (r) =>
            `<li><strong>${esc(r.title)}:</strong> ${esc(r.detail)}</li>`
        )
        .join('')}
    </ul>`
  ).join('')}
  <div class="grid">
    <div>
      <h2>Education</h2>
      ${PROFILE.education
        .map(
          (edu) => `
        <div class="edu-item">
          <div class="edu-school">${esc(edu.school)}</div>
          <div>${esc(edu.degree)}</div>
          <div class="edu-meta">${esc(edu.period)} · ${esc(edu.scoreLabel)}: ${esc(edu.scoreValue)}</div>
        </div>`
        )
        .join('')}
    </div>
    <div>
      <h2>Core Competencies &amp; Credentials</h2>
      <ul>
        ${tags.map((t) => `<li>${esc(t.label)}</li>`).join('')}
        <li>IELTS: 8.0</li>
      </ul>
    </div>
  </div>
</body>
</html>`;

  const iframe = document.createElement('iframe');
  iframe.style.position = 'fixed';
  iframe.style.right = '0';
  iframe.style.bottom = '0';
  iframe.style.width = '0';
  iframe.style.height = '0';
  iframe.style.border = '0';
  iframe.setAttribute('aria-hidden', 'true');
  document.body.appendChild(iframe);

  const doc = iframe.contentWindow?.document;
  if (!doc) {
    document.body.removeChild(iframe);
    window.print();
    return;
  }

  doc.open();
  doc.write(html);
  doc.close();

  setTimeout(() => {
    try {
      iframe.contentWindow.focus();
      iframe.contentWindow.print();
    } finally {
      setTimeout(() => {
        if (iframe.parentNode) iframe.parentNode.removeChild(iframe);
      }, 1000);
    }
  }, 150);
}

// ============================================================================
// 4. DYNAMIC HOVER-EXPANDING EXPERIENCE CARD (ORIGINAL PRESERVED)
// ============================================================================

const ExperienceCard = ({
  exp,
  displayNumber,
  isExpanded,
  isCompressed,
  isSingleResult,
  matchedTags,
  onMouseEnter,
  onMouseLeave,
  onOpen,
}) => {
  const cardRef = useRef(null);

  const handlePointerMove = (e) => {
    const node = cardRef.current;
    if (!node) return;
    const rect = node.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const px = x / rect.width - 0.5;
    const py = y / rect.height - 0.5;

    node.style.setProperty('--mx', `${x.toFixed(1)}px`);
    node.style.setProperty('--my', `${y.toFixed(1)}px`);
    node.style.setProperty('--rx', `${(-py * 4.2).toFixed(2)}deg`);
    node.style.setProperty('--ry', `${(px * 4.2).toFixed(2)}deg`);
    node.style.setProperty('--ty', '-6px');
  };

  const handlePointerLeave = () => {
    const node = cardRef.current;
    if (node) {
      node.style.setProperty('--rx', '0deg');
      node.style.setProperty('--ry', '0deg');
      node.style.setProperty('--ty', '0px');
    }
    onMouseLeave();
  };

  const flexStyle = isSingleResult
    ? { flexGrow: 1, flexBasis: '0%' }
    : {
        flexGrow: isExpanded ? 2.25 : isCompressed ? 0.85 : 1,
        flexBasis: '0%',
      };

  return (
    <article
      ref={cardRef}
      role="button"
      tabIndex={0}
      aria-label={`Open case study for ${exp.role} at ${exp.company}`}
      onMouseEnter={onMouseEnter}
      onMouseMove={handlePointerMove}
      onMouseLeave={handlePointerLeave}
      onFocus={onMouseEnter}
      onBlur={handlePointerLeave}
      onClick={onOpen}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onOpen();
        }
      }}
      style={{
        ...flexStyle,
        '--spot-color': exp.spotlightColor,
      }}
      className={`exp-card-shell group min-w-0 rounded-[28px] overflow-hidden cursor-pointer select-none focus:outline-none focus:ring-2 focus:ring-[#4F46E5] min-h-[340px] lg:h-[400px] flex flex-col justify-between p-6 sm:p-7 ${
        isExpanded
          ? 'border border-white/15 shadow-[0_28px_64px_rgba(15,23,42,0.28)]'
          : 'apple-glass-card hover:border-white'
      }`}
    >
      {/* Cross-Fading Dark Liquid Glass Layer */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 rounded-[28px] bg-[#161619] transition-opacity duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]"
        style={{ opacity: isExpanded ? 1 : 0 }}
      />

      {/* Ambient Color Glow inside Dark Glass State */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 rounded-[28px] transition-opacity duration-500"
        style={{
          background: exp.accentGlow,
          opacity: isExpanded ? 1 : 0,
        }}
      />

      {/* Cursor-Tracking Frosted Spotlight */}
      <div
        aria-hidden="true"
        className="exp-spotlight pointer-events-none absolute inset-0 rounded-[28px] transition-opacity duration-300"
        style={{ opacity: isExpanded ? 1 : 0 }}
      />

      {/* Top Row: Auto-Numbering & Period */}
      <div className="relative z-10 flex items-center justify-between gap-3">
        <span
          className={`inline-flex items-center justify-center px-2.5 py-1 rounded-full text-[11px] font-mono-tech font-semibold tracking-wider transition-colors duration-300 ${
            isExpanded
              ? 'bg-white/12 text-white border border-white/15'
              : 'bg-black/[0.05] text-[#1D1D1F]'
          }`}
        >
          {displayNumber}
        </span>

        <span
          className={`text-[11px] sm:text-xs font-medium tracking-tight truncate transition-colors duration-300 ${
            isExpanded ? 'text-white/65' : 'text-[#6E6E73]'
          }`}
        >
          {exp.period}
        </span>
      </div>

      {/* Middle & Bottom Content */}
      <div className="relative z-10 mt-6 flex flex-col justify-end flex-1">
        <p
          className={`text-xs font-semibold uppercase tracking-[0.12em] mb-1.5 transition-colors duration-300 ${
            isExpanded ? 'text-indigo-300' : 'text-[#4F46E5]'
          }`}
        >
          {exp.company}
        </p>

        <h3
          className={`text-xl sm:text-2xl font-semibold tracking-tight leading-snug transition-colors duration-300 ${
            isExpanded ? 'text-white' : 'text-[#1D1D1F]'
          }`}
        >
          {exp.role}
        </h3>

        <p
          className={`mt-1 text-xs transition-colors duration-300 ${
            isExpanded ? 'text-white/55' : 'text-[#6E6E73]'
          }`}
        >
          {exp.subUnit}
        </p>

        {/* Condensed Hover Preview Drawer */}
        <div
          className={`overflow-hidden transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
            isExpanded || isSingleResult
              ? 'max-h-[220px] opacity-100 mt-4'
              : 'max-h-0 opacity-0 mt-0 lg:max-h-0 max-lg:max-h-[160px] max-lg:opacity-100 max-lg:mt-4'
          }`}
        >
          <p
            className={`text-xs sm:text-[13.5px] leading-relaxed line-clamp-3 transition-colors duration-300 ${
              isExpanded ? 'text-white/80' : 'text-[#424245]'
            }`}
          >
            {exp.previewSummary}
          </p>

          <div className="mt-3.5 flex flex-wrap gap-1.5">
            {exp.highlights.map((item) => (
              <span
                key={item}
                className={`px-2.5 py-1 rounded-full text-[11px] font-medium transition-colors ${
                  isExpanded
                    ? 'bg-white/10 text-white/90 border border-white/15'
                    : 'bg-black/[0.04] text-[#424245]'
                }`}
              >
                {item}
              </span>
            ))}
            {exp.channels.map((ch) => (
              <span
                key={ch}
                className={`px-2.5 py-1 rounded-full text-[11px] transition-colors ${
                  isExpanded
                    ? 'bg-indigo-500/20 text-indigo-200 border border-indigo-400/20'
                    : 'bg-indigo-50 text-indigo-700'
                }`}
              >
                {ch}
              </span>
            ))}
          </div>
        </div>

        {/* Matched Custom Tags Pill Indicator */}
        {matchedTags.length > 0 && (
          <div className="mt-3 flex flex-wrap gap-1.5">
            {matchedTags.map((tag) => (
              <span
                key={tag.id}
                className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-medium ${
                  isExpanded
                    ? 'bg-emerald-400/20 text-emerald-200 border border-emerald-400/30'
                    : 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                }`}
              >
                <Tag className="w-2.5 h-2.5" />
                <span>{tag.label}</span>
              </span>
            ))}
          </div>
        )}

        {/* Footer Action Prompt */}
        <div
          className={`mt-5 pt-4 border-t flex items-center justify-between transition-colors duration-300 ${
            isExpanded ? 'border-white/12' : 'border-black/[0.07]'
          }`}
        >
          <span
            className={`text-xs font-medium transition-colors duration-300 ${
              isExpanded ? 'text-white' : 'text-[#424245]'
            }`}
          >
            {isExpanded ? 'Open full case study' : 'View details'}
          </span>
          <span
            className={`w-8 h-8 rounded-full flex items-center justify-center transition-all duration-300 ${
              isExpanded
                ? 'bg-white text-[#1D1D1F] translate-x-0.5 -translate-y-0.5'
                : 'bg-black/[0.05] text-[#1D1D1F] group-hover:bg-[#1D1D1F] group-hover:text-white'
            }`}
          >
            <ArrowUpRight className="w-4 h-4" />
          </span>
        </div>
      </div>
    </article>
  );
};

// ============================================================================
// 5. CASE STUDY MODAL (3 MANDATORY BLOCKS: WHO / WHAT / IMPACT — PORTAL)
// ============================================================================

const CaseStudyModal = ({
  experience,
  currentIndex,
  total,
  onClose,
  onNavigate,
}) => {
  const scrollRef = useRef(null);
  const contentRef = useRef(null);
  const progressBarRef = useRef(null);
  const maxScrollRef = useRef(0);
  const rafIdRef = useRef(null);

  const syncScrollMetrics = useCallback(() => {
    const el = scrollRef.current;
    if (!el) return;
    maxScrollRef.current = Math.max(0, el.scrollHeight - el.clientHeight);
    if (progressBarRef.current) {
      const ratio =
        maxScrollRef.current > 0
          ? Math.min(1, Math.max(0, el.scrollTop / maxScrollRef.current))
          : 1;
      progressBarRef.current.style.transform = `translate3d(0,0,0) scaleX(${ratio})`;
    }
  }, []);

  // Reset scroll & GPU progress bar ONLY when switching experience
  useEffect(() => {
    if (!experience) return;
    if (scrollRef.current) scrollRef.current.scrollTop = 0;
    if (progressBarRef.current) {
      progressBarRef.current.style.transform = 'translate3d(0,0,0) scaleX(0)';
    }
    const id = window.requestAnimationFrame(syncScrollMetrics);
    return () => window.cancelAnimationFrame(id);
  }, [experience?.id, syncScrollMetrics]);

  // Cache scrollable height via ResizeObserver so scroll never triggers layout reflow
  useEffect(() => {
    if (!experience) return;
    const scroller = scrollRef.current;
    const inner = contentRef.current;
    if (!scroller || typeof ResizeObserver === 'undefined') return;
    const ro = new ResizeObserver(syncScrollMetrics);
    ro.observe(scroller);
    if (inner) ro.observe(inner);
    return () => ro.disconnect();
  }, [experience?.id, syncScrollMetrics]);

  // Lock body scroll & keyboard navigation while modal is open
  useEffect(() => {
    if (!experience) return;

    const handleKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowRight' && total > 1) onNavigate(1);
      if (e.key === 'ArrowLeft' && total > 1) onNavigate(-1);
    };

    window.addEventListener('keydown', handleKeyDown);
    document.body.style.overflow = 'hidden';

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = '';
    };
  }, [Boolean(experience), total, onClose, onNavigate]);

  useEffect(() => {
    return () => {
      if (rafIdRef.current !== null) {
        window.cancelAnimationFrame(rafIdRef.current);
      }
    };
  }, []);

  const handleScroll = useCallback(() => {
    if (rafIdRef.current !== null) return;
    rafIdRef.current = window.requestAnimationFrame(() => {
      rafIdRef.current = null;
      const el = scrollRef.current;
      const bar = progressBarRef.current;
      if (!el || !bar) return;
      const max = maxScrollRef.current || Math.max(0, el.scrollHeight - el.clientHeight);
      const ratio = max > 0 ? Math.min(1, Math.max(0, el.scrollTop / max)) : 1;
      bar.style.transform = `translate3d(0,0,0) scaleX(${ratio})`;
    });
  }, []);

  if (!experience) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-label={`${experience.role} at ${experience.company}`}
    >
      {/* Clean GPU-friendly Dark Scrim (avoids per-frame backdrop invalidation during scroll) */}
      <div
        onClick={onClose}
        className="fixed inset-0 bg-black/55 transition-opacity"
      />

      {/* Apple Sheet Container */}
      <div className="relative z-10 w-full max-w-3xl max-h-[90vh] flex flex-col rounded-[30px] bg-white border border-white shadow-[0_32px_90px_rgba(15,23,42,0.28)] overflow-hidden animate-modal-in">
        {/* 120fps GPU-Accelerated Reading Progress Bar */}
        <div className="h-[3px] w-full bg-black/[0.06] shrink-0 overflow-hidden">
          <div
            ref={progressBarRef}
            className="h-full w-full origin-left will-change-transform bg-gradient-to-r from-[#4F46E5] to-[#0EA5E9]"
            style={{ transform: 'translate3d(0,0,0) scaleX(0)' }}
          />
        </div>

        {/* Sticky Modal Header */}
        <div className="flex items-center justify-between gap-4 px-6 sm:px-8 py-4 border-b border-black/[0.06] bg-white shrink-0">
          <div className="flex items-center gap-3 min-w-0">
            <span className="px-2.5 py-1 rounded-full bg-[#1D1D1F] text-white font-mono-tech text-[11px] font-semibold">
              {formatIndex(currentIndex)} / {formatIndex(Math.max(total - 1, 0))}
            </span>
            <div className="truncate">
              <p className="text-xs font-semibold text-[#1D1D1F] truncate">
                {experience.company}
              </p>
              <p className="text-[11px] text-[#6E6E73] truncate">
                {experience.period}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close case study"
            className="w-8 h-8 rounded-full bg-black/[0.06] hover:bg-black/[0.12] text-[#1D1D1F] flex items-center justify-center transition-colors cursor-pointer shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Scrollable Case Study Content */}
        <div
          ref={scrollRef}
          onScroll={handleScroll}
          className="modal-scroll-area overflow-y-auto px-6 sm:px-8 py-7"
        >
          <div ref={contentRef} className="space-y-8">
          {/* Role Banner */}
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#4F46E5] mb-2">
              {experience.subUnit}
            </p>
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#1D1D1F]">
              {experience.role}
            </h2>
            <div className="mt-3 flex flex-wrap gap-2">
              {experience.channels.map((ch) => (
                <span
                  key={ch}
                  className="px-3 py-1 rounded-full bg-[#F5F5F7] border border-black/[0.06] text-xs font-medium text-[#424245]"
                >
                  {ch}
                </span>
              ))}
            </div>
          </div>

          {/* 01 / WHO I WORK FOR */}
          <section className="rounded-2xl bg-[#F5F5F7] border border-black/[0.05] p-5 sm:p-6">
            <p className="font-mono-tech text-[11px] font-semibold uppercase tracking-[0.16em] text-[#4F46E5] mb-2">
              01 / WHO I WORK FOR
            </p>
            <h3 className="text-lg font-semibold text-[#1D1D1F]">
              {experience.whoIWorkFor.organization}
            </h3>
            <p className="text-xs font-medium text-[#6E6E73] mt-0.5 mb-3">
              {experience.whoIWorkFor.sector}
            </p>
            <p className="text-sm text-[#424245] leading-relaxed">
              {experience.whoIWorkFor.context}
            </p>
          </section>

          {/* 02 / WHAT I DID */}
          <section className="space-y-4">
            <div>
              <p className="font-mono-tech text-[11px] font-semibold uppercase tracking-[0.16em] text-[#4F46E5] mb-1.5">
                02 / WHAT I DID
              </p>
              <p className="text-sm text-[#424245] leading-relaxed">
                {experience.whatIDid.overview}
              </p>
            </div>

            <div className="space-y-3">
              {experience.whatIDid.responsibilities.map((item, idx) => (
                <div
                  key={item.title}
                  className="rounded-2xl bg-white border border-black/[0.07] p-4 sm:p-5 shadow-[0_2px_12px_rgba(15,23,42,0.03)]"
                >
                  <div className="flex items-start gap-3">
                    <span className="mt-0.5 w-6 h-6 rounded-full bg-indigo-50 text-[#4F46E5] font-mono-tech text-[11px] font-semibold flex items-center justify-center shrink-0">
                      {idx + 1}
                    </span>
                    <div>
                      <h4 className="text-sm font-semibold text-[#1D1D1F]">
                        {item.title}
                      </h4>
                      <p className="mt-1 text-xs sm:text-sm text-[#515154] leading-relaxed">
                        {item.detail}
                      </p>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <div className="flex flex-wrap gap-2 pt-1">
              {experience.whatIDid.deliverables.map((d) => (
                <span
                  key={d}
                  className="px-3 py-1 rounded-full bg-indigo-50/80 text-indigo-700 text-xs font-medium"
                >
                  {d}
                </span>
              ))}
            </div>
          </section>

          {/* 03 / WHAT IS MY IMPACT */}
          <section className="rounded-2xl bg-[#161619] text-white p-5 sm:p-6 space-y-5">
            <p className="font-mono-tech text-[11px] font-semibold uppercase tracking-[0.16em] text-indigo-300">
              03 / WHAT IS MY IMPACT
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {experience.whatIsMyImpact.metrics.map((metric) => (
                <div
                  key={metric.label}
                  className="rounded-xl bg-white/[0.06] border border-white/10 p-4"
                >
                  <p className="font-mono-tech text-xl sm:text-2xl font-bold text-white">
                    {metric.value}
                  </p>
                  <p className="mt-1 text-[11px] text-white/65 leading-snug">
                    {metric.label}
                  </p>
                </div>
              ))}
            </div>

            <p className="text-sm text-white/80 leading-relaxed border-t border-white/10 pt-4">
              {experience.whatIsMyImpact.qualitative}
            </p>
          </section>
          </div>
        </div>

        {/* Footer Navigation Between Filtered Roles */}
        {total > 1 && (
          <div className="flex items-center justify-between px-6 sm:px-8 py-3.5 border-t border-black/[0.06] bg-[#FAFAFC] shrink-0">
            <button
              type="button"
              onClick={() => onNavigate(-1)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-white hover:bg-black/[0.04] border border-black/[0.08] text-xs font-medium text-[#1D1D1F] transition-colors cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4" />
              <span>Previous Role</span>
            </button>

            <button
              type="button"
              onClick={() => onNavigate(1)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-[#1D1D1F] hover:bg-[#333336] text-xs font-medium text-white transition-colors cursor-pointer"
            >
              <span>Next Role</span>
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

// ============================================================================
// 5A. PRINTABLE RESUME PREVIEW MODAL
// ============================================================================

const ResumePreviewModal = ({ isOpen, onClose, tags, onNotify }) => {
  const [downloadState, setDownloadState] = useState('idle'); // 'idle' | 'generating' | 'done'

  useEffect(() => {
    if (!isOpen) return;
    setDownloadState('idle');
    const onEsc = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onEsc);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', onEsc);
      document.body.style.overflow = prevOverflow;
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleDownloadPdf = async () => {
    if (downloadState === 'generating') return;
    setDownloadState('generating');

    try {
      const fileName = PROFILE.resumeFileName || 'Resume_HoangNamLe.pdf';
      let usedStaticPdf = false;

      // Download original static PDF from public/Resume_HoangNamLe.pdf when deployed
      if (PROFILE.resumePdfUrl) {
        try {
          const res = await fetch(PROFILE.resumePdfUrl, { method: 'HEAD' });
          const contentType = res.headers.get('content-type') || '';
          if (res.ok && contentType.toLowerCase().includes('pdf')) {
            const link = document.createElement('a');
            link.href = PROFILE.resumePdfUrl;
            link.download = fileName;
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
            usedStaticPdf = true;
          }
        } catch {
          // Fall back cleanly to generated A4 PDF when previewed outside local/Vercel host
        }
      }

      if (!usedStaticPdf) {
        const pdfBlob = generateResumePdfBlob(tags);
        const blobUrl = URL.createObjectURL(pdfBlob);
        const link = document.createElement('a');
        link.href = blobUrl;
        link.download = fileName;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        setTimeout(() => URL.revokeObjectURL(blobUrl), 5000);
      }

      setDownloadState('done');
      if (onNotify) onNotify(`Downloaded ${fileName}`);
      setTimeout(() => setDownloadState('idle'), 2000);
    } catch {
      setDownloadState('idle');
      printCleanResumeDocument(tags);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-label="Resume Preview"
    >
      <div
        onClick={onClose}
        className="fixed inset-0 bg-black/50 backdrop-blur-md"
      />

      <div className="relative z-10 w-full max-w-3xl max-h-[90vh] flex flex-col rounded-[28px] bg-white border border-black/10 shadow-2xl overflow-hidden animate-modal-in">
        <div className="flex flex-wrap items-center justify-between gap-3 px-5 sm:px-6 py-4 border-b border-black/[0.06] bg-[#FAFAFC]">
          <div className="min-w-0">
            <p className="text-sm font-semibold text-[#1D1D1F] truncate">
              Resume — {PROFILE.name}
            </p>
            <p className="text-[11px] text-[#6E6E73]">
              A4 Single-Page PDF Ready
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleDownloadPdf}
              disabled={downloadState === 'generating'}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#1D1D1F] hover:bg-[#333336] active:scale-[0.97] disabled:opacity-60 text-white text-xs font-medium transition-all duration-150 cursor-pointer"
            >
              {downloadState === 'done' ? (
                <Check className="w-3.5 h-3.5 text-emerald-400" />
              ) : (
                <Download className="w-3.5 h-3.5" />
              )}
              <span>
                {downloadState === 'generating'
                  ? 'Creating PDF...'
                  : downloadState === 'done'
                  ? 'PDF Saved'
                  : 'Download PDF'}
              </span>
            </button>

            <button
              type="button"
              onClick={() => printCleanResumeDocument(tags)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-white hover:bg-black/[0.04] active:scale-[0.97] border border-black/[0.1] text-[#1D1D1F] text-xs font-medium transition-all duration-150 cursor-pointer"
            >
              <Printer className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Print</span>
            </button>

            <button
              type="button"
              onClick={onClose}
              aria-label="Close resume preview"
              className="w-8 h-8 rounded-full bg-black/[0.06] hover:bg-black/[0.12] active:scale-[0.95] flex items-center justify-center text-[#1D1D1F] transition-all duration-150 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div
          id="printable-resume"
          className="overflow-y-auto p-6 sm:p-10 text-[#1D1D1F] space-y-6 bg-white"
        >
          <div className="border-b border-black/15 pb-4">
            <h1 className="text-2xl font-bold tracking-tight">
              {PROFILE.upperName}
            </h1>
            <p className="text-sm font-medium text-[#4F46E5] mt-0.5">
              {PROFILE.title}
            </p>
            <p className="text-xs text-[#6E6E73] mt-2">
              {PROFILE.contact.email} | {PROFILE.contact.phone} |{' '}
              {PROFILE.contact.address}
            </p>
          </div>

          <div>
            <h2 className="text-xs font-bold uppercase tracking-widest text-[#6E6E73] mb-1.5">
              Professional Summary
            </h2>
            <p className="text-xs sm:text-[13px] leading-relaxed text-[#333336]">
              {PROFILE.summary}
            </p>
          </div>

          <div>
            <h2 className="text-xs font-bold uppercase tracking-widest text-[#6E6E73] mb-3">
              Work Experience
            </h2>
            <div className="space-y-4">
              {EXPERIENCES.map((exp) => (
                <div key={exp.id}>
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <h3 className="text-sm font-semibold">
                      {exp.role}{' '}
                      <span className="font-normal text-[#6E6E73]">
                        — {exp.company}
                      </span>
                    </h3>
                    <span className="text-xs text-[#6E6E73]">{exp.period}</span>
                  </div>
                  <ul className="mt-1.5 space-y-1 list-disc pl-4 text-xs text-[#333336] leading-relaxed">
                    {exp.whatIDid.responsibilities.map((r) => (
                      <li key={r.title}>
                        <span className="font-semibold">{r.title}:</span>{' '}
                        {r.detail}
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 pt-2 border-t border-black/10">
            <div>
              <h2 className="text-xs font-bold uppercase tracking-widest text-[#6E6E73] mb-2">
                Education
              </h2>
              <div className="space-y-2.5">
                {PROFILE.education.map((edu) => (
                  <div key={edu.school} className="text-xs">
                    <p className="font-semibold">{edu.school}</p>
                    <p className="text-[#424245]">{edu.degree}</p>
                    <p className="text-[#6E6E73]">
                      {edu.period} · {edu.scoreLabel}: {edu.scoreValue}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            <div>
              <h2 className="text-xs font-bold uppercase tracking-widest text-[#6E6E73] mb-2">
                Core Competencies &amp; Credentials
              </h2>
              <ul className="space-y-1 text-xs text-[#333336] list-disc pl-4">
                {tags.map((t) => (
                  <li key={t.id}>{t.label}</li>
                ))}
                <li>IELTS: 8.0</li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

// ============================================================================
// 5B. CINEMATIC RADIAL PORTAL OVERLAY (THE "SWITCH" TRANSITION EFFECT)
// ============================================================================

const SwitchPortalOverlay = ({ transition }) => {
  if (!transition) return null;

  const isToCreative = transition.targetMode === 'creative';
  const isOut = transition.phase === 'out';

  return (
    <div
      aria-hidden="true"
      className="fixed inset-0 z-[100] pointer-events-none overflow-hidden"
      style={{
        '--ox': `${transition.originX}px`,
        '--oy': `${transition.originY}px`,
      }}
    >
      {/* Expanding Shockwave Ring originating from the clicked SWITCH button */}
      <div
        className="portal-shockwave fixed w-28 h-28 rounded-full border-2"
        style={{
          left: `${transition.originX}px`,
          top: `${transition.originY}px`,
          borderColor: isToCreative ? '#FF3B30' : '#4F46E5',
          boxShadow: isToCreative
            ? '0 0 46px rgba(255, 59, 48, 0.85), inset 0 0 24px rgba(244, 239, 129, 0.55)'
            : '0 0 42px rgba(79, 70, 229, 0.7), inset 0 0 24px rgba(99, 102, 241, 0.45)',
        }}
      />

      {/* Fullscreen Clip-Path Wipe Curtain */}
      <div
        className={`fixed inset-0 flex items-center justify-center ${
          isOut ? 'portal-curtain-out' : 'portal-curtain-in'
        } ${
          isToCreative
            ? 'bg-[#060608] text-white'
            : 'bg-[#F5F5F7] text-[#1D1D1F]'
        }`}
      >
        <div
          className="absolute inset-0 opacity-60"
          style={{
            backgroundImage: isToCreative
              ? 'linear-gradient(to right, rgba(255,59,48,0.08) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,59,48,0.08) 1px, transparent 1px)'
              : 'linear-gradient(to right, rgba(79,70,229,0.055) 1px, transparent 1px), linear-gradient(to bottom, rgba(79,70,229,0.055) 1px, transparent 1px)',
            backgroundSize: '44px 44px',
          }}
        />

        <div
          className="absolute inset-0"
          style={{
            background: isToCreative
              ? 'radial-gradient(circle at 50% 50%, rgba(231, 16, 36, 0.22) 0%, rgba(56, 189, 248, 0.1) 42%, transparent 72%)'
              : 'radial-gradient(circle at 50% 50%, rgba(79, 70, 229, 0.14) 0%, rgba(56, 189, 248, 0.09) 38%, transparent 70%)',
          }}
        />

        <div className="relative z-10 flex flex-col items-center text-center px-6 portal-label-in">
          <div
            className={`inline-flex items-center gap-2 px-4 py-1.5 rounded-full text-[11px] font-mono-tech font-semibold uppercase tracking-[0.18em] mb-4 ${
              isToCreative
                ? 'bg-[#F4EF81] text-[#08080A] shadow-[0_0_32px_rgba(244,239,129,0.45)]'
                : 'bg-[#1D1D1F] text-white shadow-[0_10px_30px_rgba(0,0,0,0.16)]'
            }`}
          >
            {isToCreative ? (
              <Zap className="w-3.5 h-3.5 fill-current" />
            ) : (
              <Sparkles className="w-3.5 h-3.5" />
            )}
            <span>{isToCreative ? 'MODE // 02' : 'MODE // 01'}</span>
          </div>

          <p
            className={`text-2xl sm:text-4xl md:text-5xl font-extrabold tracking-tight uppercase ${
              isToCreative ? 'font-syne text-white' : 'text-[#1D1D1F]'
            }`}
          >
            {isToCreative ? 'NAM HOANG // DESIGN' : 'BUSINESS MINIMAL'}
          </p>

          <p
            className={`mt-2 text-xs font-mono-tech uppercase tracking-[0.2em] ${
              isToCreative ? 'text-white/60' : 'text-[#6E6E73]'
            }`}
          >
            {isToCreative
              ? 'CREATIVE BUT INTENTIONAL · 24–26 ARCHIVE'
              : 'RESTORING EXECUTIVE EDITORIAL VIEW...'}
          </p>

          <div
            className={`mt-6 w-48 sm:w-64 h-1 rounded-full overflow-hidden ${
              isToCreative ? 'bg-white/10' : 'bg-black/10'
            }`}
          >
            <div
              className={`h-full w-full portal-bar-fill ${
                isToCreative
                  ? 'bg-gradient-to-r from-[#E71024] via-[#F97316] to-[#F4EF81]'
                  : 'bg-[#4F46E5]'
              }`}
            />
          </div>
        </div>
      </div>
    </div>
  );
};

// ============================================================================
// 5C. SMART DESIGN ASSET DISPLAY (REAL IMAGE + BESPOKE PROJECT FALLBACK)
// ============================================================================

const DesignAssetImage = ({
  src,
  alt,
  projectId,
  accent = '#E71024',
  accentSecondary = '#F4EF81',
  fit = 'cover',
  bg = '#07070A',
  className = '',
  imgClassName = '',
}) => {
  const [candidateIdx, setCandidateIdx] = useState(0);

  // Automatically try .png -> .jpg -> .webp so mixed file extensions never break
  const candidates = useMemo(() => {
    if (!src) return [];
    const list = [src];
    if (/\.png$/i.test(src)) {
      list.push(src.replace(/\.png$/i, '.jpg'));
      list.push(src.replace(/\.png$/i, '.webp'));
    } else if (/\.jpe?g$/i.test(src)) {
      list.push(src.replace(/\.jpe?g$/i, '.png'));
      list.push(src.replace(/\.jpe?g$/i, '.webp'));
    }
    return list;
  }, [src]);

  useEffect(() => {
    setCandidateIdx(0);
  }, [src]);

  const activeSrc = candidates[candidateIdx];

  if (activeSrc) {
    return (
      <div
        className={`relative w-full h-full overflow-hidden ${className}`}
        style={{ backgroundColor: bg }}
      >
        <img
          src={activeSrc}
          alt={alt}
          loading="lazy"
          decoding="async"
          onError={() => setCandidateIdx((prev) => prev + 1)}
          className={`w-full h-full ${
            fit === 'contain' ? 'object-contain p-3 sm:p-5' : 'object-cover'
          } ${imgClassName}`}
        />
      </div>
    );
  }

  // Bespoke art-directed fallback shown ONLY when local /public/* hasn't been mounted yet
  const cleanPath = src ? src.replace(/^\//, '') : '';
  const fileName = src ? src.split('/').pop() : '';

  return (
    <div
      className={`relative w-full h-full overflow-hidden select-none flex flex-col justify-between p-5 sm:p-6 ${className}`}
      style={{
        backgroundColor: '#0A0A0E',
        backgroundImage: `radial-gradient(circle at 82% 22%, ${accent}38 0%, ${accentSecondary}16 42%, transparent 72%)`,
      }}
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-30"
        style={{
          backgroundImage:
            'linear-gradient(to right, rgba(255,255,255,0.06) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.06) 1px, transparent 1px)',
          backgroundSize: '28px 28px',
        }}
      />

      <svg
        viewBox="0 0 400 260"
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 w-full h-full opacity-35"
        preserveAspectRatio="xMidYMid slice"
      >
        {(projectId === 'viettel-ai-race-2026' ||
          projectId === 'viettel-talent-ecosystem' ||
          projectId === 'ves-scholarship') && (
          <g fill="none" stroke={accent} strokeWidth="1.6">
            <circle cx="305" cy="130" r="88" strokeDasharray="6 6" opacity="0.7" />
            <circle cx="305" cy="130" r="56" stroke={accentSecondary} strokeWidth="2" />
            <circle cx="305" cy="130" r="24" fill={accent} opacity="0.65" />
            <text
              x="305"
              y="137"
              textAnchor="middle"
              fill="#FFFFFF"
              fontFamily="Syne, sans-serif"
              fontWeight="800"
              fontSize="16"
            >
              VT
            </text>
          </g>
        )}
        {projectId === 'bullseye-in-s19ht' && (
          <g fill="none" stroke={accentSecondary} strokeWidth="1.5">
            <circle cx="300" cy="130" r="88" strokeDasharray="8 6" />
            <circle cx="300" cy="130" r="54" stroke={accent} strokeWidth="2.5" />
            <circle cx="300" cy="130" r="18" fill={accent} />
            <line x1="185" y1="130" x2="400" y2="130" opacity="0.5" />
            <line x1="300" y1="20" x2="300" y2="240" opacity="0.5" />
          </g>
        )}
        {projectId === 'nhts-ftu-2025' && (
          <g fill="none" stroke={accent} strokeWidth="1.6">
            <path d="M0 190 Q90 155 180 190 T360 185 T420 175" />
            <path
              d="M0 218 Q105 180 210 215 T420 205"
              stroke={accentSecondary}
              opacity="0.7"
            />
            <polygon
              points="210,165 345,165 365,120 225,120"
              stroke="#FFFFFF"
              opacity="0.5"
            />
          </g>
        )}
        {projectId === 'ftu-admissions-social' && (
          <g>
            <rect
              x="220"
              y="32"
              width="148"
              height="196"
              rx="18"
              fill="none"
              stroke={accent}
              strokeWidth="2"
            />
            <text
              x="294"
              y="142"
              textAnchor="middle"
              fill={accent}
              fontFamily="Syne, sans-serif"
              fontWeight="800"
              fontSize="52"
              opacity="0.55"
            >
              FTU
            </text>
          </g>
        )}
        {projectId === 'ctv-nhts-station-63' && (
          <g fill="none" stroke={accent} strokeWidth="2">
            <rect x="235" y="42" width="110" height="176" strokeDasharray="10 6" />
            <line x1="195" y1="0" x2="195" y2="260" stroke="#EF4444" strokeWidth="4" />
            <text
              x="290"
              y="144"
              textAnchor="middle"
              fill={accent}
              fontFamily="Syne, sans-serif"
              fontWeight="800"
              fontSize="48"
              opacity="0.65"
            >
              63
            </text>
          </g>
        )}
      </svg>

      <div className="relative z-10 flex items-center justify-between gap-2">
        <span
          className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-mono-tech font-semibold uppercase tracking-wider text-[#08080A]"
          style={{ backgroundColor: accentSecondary }}
        >
          READY FOR LOCAL ASSET
        </span>
        <span className="font-mono-tech text-[10px] text-white/55 truncate max-w-[190px]">
          /public/{cleanPath}
        </span>
      </div>

      <div className="relative z-10 mt-auto pt-6">
        <p className="font-syne text-base sm:text-lg font-bold text-white leading-snug max-w-md">
          {alt}
        </p>
        <p className="mt-1 font-mono-tech text-[11px] text-white/50">
          Drop <span className="text-white/80">{fileName}</span> into{' '}
          <span className="text-white/80">public/{cleanPath.split('/')[0]}/</span>{' '}
          to render HD artwork
        </p>
      </div>
    </div>
  );
};

// ============================================================================
// 5D. FULLSCREEN IMAGE LIGHTBOX INSPECTOR
// ============================================================================

const DesignLightbox = ({
  assets,
  currentIndex,
  project,
  onClose,
  onNavigate,
}) => {
  const asset =
    currentIndex !== null && assets && assets[currentIndex]
      ? assets[currentIndex]
      : null;

  useEffect(() => {
    if (!asset) return;

    const handleKey = (e) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowRight' && assets.length > 1) onNavigate(1);
      if (e.key === 'ArrowLeft' && assets.length > 1) onNavigate(-1);
    };

    window.addEventListener('keydown', handleKey);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    return () => {
      window.removeEventListener('keydown', handleKey);
      document.body.style.overflow = prevOverflow;
    };
  }, [Boolean(asset), assets?.length, onClose, onNavigate]);

  if (!asset) return null;

  return (
    <div
      className="fixed inset-0 z-[80] flex flex-col bg-black/95 text-white animate-modal-in"
      role="dialog"
      aria-modal="true"
      aria-label={asset.title}
    >
      {/* Top Bar */}
      <div className="flex items-center justify-between gap-4 px-5 sm:px-8 py-4 border-b border-white/10 shrink-0">
        <div className="min-w-0">
          <p className="font-mono-tech text-[11px] uppercase tracking-wider text-white/55 truncate">
            {project?.title} · {asset.chapterTitle}
          </p>
          <p className="text-sm sm:text-base font-semibold text-white truncate">
            {asset.title}
          </p>
        </div>

        <div className="flex items-center gap-3 shrink-0">
          <span className="px-3 py-1 rounded-full bg-white/10 font-mono-tech text-xs text-white/85">
            {currentIndex + 1} / {assets.length}
          </span>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close fullscreen image"
            className="w-9 h-9 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Center Stage */}
      <div className="relative flex-1 flex items-center justify-center p-4 sm:p-10 min-h-0">
        {assets.length > 1 && (
          <button
            type="button"
            onClick={() => onNavigate(-1)}
            aria-label="Previous image"
            className="absolute left-3 sm:left-6 z-20 w-11 h-11 rounded-full bg-white/10 hover:bg-white/20 border border-white/15 flex items-center justify-center text-white transition-all cursor-pointer"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>
        )}

        <div className="w-full max-w-5xl h-full max-h-[74vh] rounded-2xl overflow-hidden border border-white/10 bg-black flex items-center justify-center">
          <DesignAssetImage
            src={asset.src}
            alt={asset.title}
            projectId={project?.id}
            accent={project?.accent}
            accentSecondary={project?.accentSecondary}
            fit="contain"
            bg="#000000"
          />
        </div>

        {assets.length > 1 && (
          <button
            type="button"
            onClick={() => onNavigate(1)}
            aria-label="Next image"
            className="absolute right-3 sm:right-6 z-20 w-11 h-11 rounded-full bg-white/10 hover:bg-white/20 border border-white/15 flex items-center justify-center text-white transition-all cursor-pointer"
          >
            <ChevronRight className="w-5 h-5" />
          </button>
        )}
      </div>

      {/* Bottom Caption Bar */}
      <div className="px-5 sm:px-8 py-4 border-t border-white/10 bg-black/80 text-center shrink-0">
        <p className="text-xs sm:text-sm text-white/75 max-w-2xl mx-auto">
          {asset.caption}
        </p>
      </div>
    </div>
  );
};

// ============================================================================
// 5D-2. VIEW-ONLY MULTI-PAGE PDF SLIDE DECK & HANDBOOK READER (PDF.JS CANVAS)
// ============================================================================

let pdfJsLoaderPromise = null;
const pdfDocumentCache = new Map();

/**
 * Loads PDF.js UMD runtime once on demand so decks render onto a protected
 * view-only <canvas> without browser PDF download/print toolbars or iframe flicker.
 */
function loadPdfJsRuntime() {
  if (typeof window === 'undefined') {
    return Promise.reject(new Error('Window unavailable'));
  }
  if (window.pdfjsLib) {
    return Promise.resolve(window.pdfjsLib);
  }
  if (pdfJsLoaderPromise) {
    return pdfJsLoaderPromise;
  }

  const sources = [
    {
      script:
        'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js',
      worker:
        'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js',
    },
    {
      script: 'https://unpkg.com/pdfjs-dist@3.11.174/build/pdf.min.js',
      worker: 'https://unpkg.com/pdfjs-dist@3.11.174/build/pdf.worker.min.js',
    },
  ];

  const loadScript = (idx) =>
    new Promise((resolve, reject) => {
      if (idx >= sources.length) {
        reject(new Error('Failed to load PDF renderer'));
        return;
      }
      const { script, worker } = sources[idx];
      const tag = document.createElement('script');
      tag.src = script;
      tag.async = true;
      tag.onload = () => {
        if (window.pdfjsLib) {
          window.pdfjsLib.GlobalWorkerOptions.workerSrc = worker;
          resolve(window.pdfjsLib);
        } else {
          loadScript(idx + 1).then(resolve).catch(reject);
        }
      };
      tag.onerror = () => {
        tag.remove();
        loadScript(idx + 1).then(resolve).catch(reject);
      };
      document.head.appendChild(tag);
    });

  pdfJsLoaderPromise = loadScript(0).catch((err) => {
    pdfJsLoaderPromise = null;
    throw err;
  });

  return pdfJsLoaderPromise;
}

/**
 * Fetches and validates a PDF binary once (verifying %PDF magic bytes so Vite
 * SPA HTML fallbacks never crash the viewer), then caches the parsed PDF doc.
 */
async function getCachedPdfDocument(src) {
  if (pdfDocumentCache.has(src)) {
    return pdfDocumentCache.get(src);
  }

  const [pdfjsLib, response] = await Promise.all([
    loadPdfJsRuntime(),
    fetch(src, { cache: 'force-cache' }),
  ]);

  if (!response.ok) {
    throw new Error('ASSET_NOT_FOUND');
  }

  const buffer = await response.arrayBuffer();
  const header = new Uint8Array(buffer.slice(0, 4));
  // Verify "%PDF" magic header bytes (0x25 0x50 0x44 0x46)
  if (
    header.length < 4 ||
    header[0] !== 0x25 ||
    header[1] !== 0x50 ||
    header[2] !== 0x44 ||
    header[3] !== 0x46
  ) {
    throw new Error('ASSET_NOT_PDF');
  }

  const loadingTask = pdfjsLib.getDocument({
    data: new Uint8Array(buffer),
    cMapUrl: 'https://unpkg.com/pdfjs-dist@3.11.174/cmaps/',
    cMapPacked: true,
  });

  const doc = await loadingTask.promise;
  pdfDocumentCache.set(src, doc);
  return doc;
}

const DesignPdfDeckCard = ({ asset, project, onOpenReader }) => {
  const isHandbook = (asset.pageCount || 0) >= 10;

  return (
    <div
      onContextMenu={(e) => e.preventDefault()}
      className={`${
        asset.span || 'sm:col-span-2'
      } perf-card rounded-2xl overflow-hidden bg-[#0E0E14] border border-white/12 hover:border-white/28 transition-colors duration-200 flex flex-col select-none`}
    >
      {/* Top Preview Banner */}
      <div
        className="relative p-5 sm:p-7 flex flex-col sm:flex-row sm:items-center justify-between gap-5 overflow-hidden"
        style={{
          backgroundImage: `radial-gradient(circle at 86% 18%, ${project.accent}35 0%, ${project.accentSecondary}14 42%, transparent 72%)`,
        }}
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-25"
          style={{
            backgroundImage:
              'linear-gradient(to right, rgba(255,255,255,0.06) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.06) 1px, transparent 1px)',
            backgroundSize: '32px 32px',
          }}
        />

        <div className="relative z-10 space-y-2.5 max-w-2xl">
          <div className="flex flex-wrap items-center gap-2">
            <span
              className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full font-mono-tech text-[10px] font-bold uppercase tracking-wider text-[#08080A]"
              style={{ backgroundColor: project.accentSecondary }}
            >
              {isHandbook ? (
                <BookOpen className="w-3 h-3" />
              ) : (
                <FileText className="w-3 h-3" />
              )}
              <span>{asset.docKind || 'PDF PUBLICATION'}</span>
            </span>

            <span className="px-2.5 py-1 rounded-full bg-white/10 border border-white/15 font-mono-tech text-[10px] font-semibold text-white">
              {asset.pageCount} {isHandbook ? 'PAGES' : 'SLIDES'}
            </span>

            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-white/[0.06] border border-white/12 font-mono-tech text-[10px] font-medium text-white/70">
              <Lock className="w-2.5 h-2.5 text-[#F4EF81]" />
              <span>VIEW ONLY</span>
            </span>
          </div>

          <h4 className="font-syne text-lg sm:text-2xl font-extrabold text-white tracking-tight">
            {asset.title}
          </h4>

          <p className="text-xs sm:text-sm text-white/70 leading-relaxed">
            {asset.caption}
          </p>
        </div>

        {/* View-Only Primary Trigger (Downloads Intentionally Disabled) */}
        <div className="relative z-10 flex flex-col items-stretch gap-2 shrink-0">
          <button
            type="button"
            onClick={() => onOpenReader(asset, 1)}
            className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-full bg-white hover:bg-[#F4EF81] text-[#08080A] font-mono-tech text-xs font-bold tracking-wider uppercase shadow-[0_10px_28px_rgba(0,0,0,0.45)] transition-all active:scale-[0.97] cursor-pointer"
          >
            {isHandbook ? (
              <BookOpen className="w-4 h-4" />
            ) : (
              <Maximize2 className="w-4 h-4" />
            )}
            <span>{isHandbook ? 'OPEN BOOKLET READER' : 'OPEN SLIDE DECK'}</span>
          </button>

          <span className="text-center font-mono-tech text-[10px] text-white/45">
            PROTECTED PREVIEW · NO DOWNLOAD
          </span>
        </div>
      </div>

      {/* Quick-Jump Section Bookmarks */}
      {asset.bookmarks?.length > 0 && (
        <div className="px-5 sm:px-7 py-4 bg-[#0A0A0F] border-t border-white/10 space-y-2.5">
          <p className="font-mono-tech text-[10px] font-semibold uppercase tracking-[0.16em] text-white/45">
            QUICK JUMP TO SECTION (OPENS DIRECTLY AT PAGE)
          </p>
          <div className="flex flex-wrap gap-2">
            {asset.bookmarks.map((bm) => (
              <button
                key={`${asset.src}-p${bm.page}`}
                type="button"
                onClick={() => onOpenReader(asset, bm.page)}
                title={bm.note}
                className="group inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/[0.05] hover:bg-white/15 border border-white/10 hover:border-white/30 text-xs text-white/85 transition-colors cursor-pointer"
              >
                <span
                  className="font-mono-tech text-[10px] font-bold"
                  style={{ color: project.accentSecondary }}
                >
                  P.{String(bm.page).padStart(2, '0')}
                </span>
                <span className="text-[11px] font-medium">{bm.label}</span>
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

const PdfDocumentModal = ({ docState, project, onClose }) => {
  const asset = docState?.asset || null;
  const [page, setPage] = useState(docState?.initialPage || 1);
  const [numPages, setNumPages] = useState(asset?.pageCount || 1);
  const [zoom, setZoom] = useState(1);
  const [docStatus, setDocStatus] = useState('idle'); // 'idle' | 'loading' | 'ready' | 'missing' | 'error'
  const [pageRendering, setPageRendering] = useState(false);
  const [stageSize, setStageSize] = useState({ width: 0, height: 0 });

  const pdfDocRef = useRef(null);
  const renderTaskRef = useRef(null);
  const canvasRef = useRef(null);
  const stageRef = useRef(null);
  const touchStartXRef = useRef(null);

  // Sync page & zoom whenever a new deck/bookmark is opened
  useEffect(() => {
    if (!docState?.asset) return;
    setPage(docState.initialPage || 1);
    setNumPages(docState.asset.pageCount || 1);
    setZoom(1);
  }, [docState]);

  // Load & parse PDF document once per asset.src
  useEffect(() => {
    if (!asset?.src) {
      pdfDocRef.current = null;
      setDocStatus('idle');
      return;
    }

    let cancelled = false;
    setDocStatus('loading');

    getCachedPdfDocument(asset.src)
      .then((doc) => {
        if (cancelled) return;
        pdfDocRef.current = doc;
        setNumPages(doc.numPages || asset.pageCount || 1);
        setPage((prev) => Math.min(doc.numPages || 1, Math.max(1, prev)));
        setDocStatus('ready');
      })
      .catch((err) => {
        if (cancelled) return;
        pdfDocRef.current = null;
        if (
          err?.message === 'ASSET_NOT_FOUND' ||
          err?.message === 'ASSET_NOT_PDF'
        ) {
          setDocStatus('missing');
        } else {
          setDocStatus('error');
        }
      });

    return () => {
      cancelled = true;
    };
  }, [asset?.src, asset?.pageCount]);

  // Track stage container size so pages always fit crisply at Retina DPI
  useEffect(() => {
    if (!asset) return;
    const node = stageRef.current;
    if (!node) return;

    const updateSize = () => {
      setStageSize({
        width: Math.max(240, node.clientWidth - 32),
        height: Math.max(200, node.clientHeight - 32),
      });
    };

    updateSize();
    if (typeof ResizeObserver === 'undefined') {
      window.addEventListener('resize', updateSize);
      return () => window.removeEventListener('resize', updateSize);
    }

    const ro = new ResizeObserver(updateSize);
    ro.observe(node);
    return () => ro.disconnect();
  }, [Boolean(asset)]);

  // Render active page cleanly onto view-only <canvas> (cancels prior render tasks)
  useEffect(() => {
    if (docStatus !== 'ready' || !pdfDocRef.current || !canvasRef.current) {
      return;
    }
    if (!stageSize.width || !stageSize.height) return;

    let cancelled = false;
    setPageRendering(true);

    const renderPage = async () => {
      try {
        if (renderTaskRef.current) {
          try {
            renderTaskRef.current.cancel();
          } catch {
            // Ignore already-completed task cancellation
          }
          renderTaskRef.current = null;
        }

        const pdfPage = await pdfDocRef.current.getPage(page);
        if (cancelled || !canvasRef.current) return;

        const baseViewport = pdfPage.getViewport({ scale: 1 });
        const fitScale = Math.min(
          stageSize.width / baseViewport.width,
          stageSize.height / baseViewport.height
        );
        const cssScale = Math.max(0.25, fitScale * zoom);
        const dpr = Math.min(window.devicePixelRatio || 1, 2);

        const cssViewport = pdfPage.getViewport({ scale: cssScale });
        const renderViewport = pdfPage.getViewport({ scale: cssScale * dpr });

        const canvas = canvasRef.current;
        const ctx = canvas.getContext('2d', { alpha: false });
        if (!ctx) return;

        canvas.width = Math.floor(renderViewport.width);
        canvas.height = Math.floor(renderViewport.height);
        canvas.style.width = `${Math.floor(cssViewport.width)}px`;
        canvas.style.height = `${Math.floor(cssViewport.height)}px`;

        const task = pdfPage.render({
          canvasContext: ctx,
          viewport: renderViewport,
        });
        renderTaskRef.current = task;
        await task.promise;

        if (!cancelled) {
          setPageRendering(false);
        }
      } catch (err) {
        if (err?.name !== 'RenderingCancelledException' && !cancelled) {
          setPageRendering(false);
        }
      }
    };

    renderPage();

    return () => {
      cancelled = true;
      if (renderTaskRef.current) {
        try {
          renderTaskRef.current.cancel();
        } catch {
          // Safe cleanup
        }
        renderTaskRef.current = null;
      }
    };
  }, [docStatus, page, zoom, stageSize.width, stageSize.height]);

  const totalPages = numPages || asset?.pageCount || 1;

  const changePage = useCallback(
    (delta) => {
      setPage((prev) => Math.min(totalPages, Math.max(1, prev + delta)));
    },
    [totalPages]
  );

  // Declared strictly before early return (satisfies React Rules of Hooks!)
  const activeBookmark = useMemo(() => {
    if (!asset?.bookmarks?.length) return null;
    let current = asset.bookmarks[0];
    for (const bm of asset.bookmarks) {
      if (bm.page <= page) current = bm;
    }
    return current;
  }, [asset, page]);

  // Keyboard navigation + prevent Cmd/Ctrl+S or Cmd/Ctrl+P while viewing protected deck
  useEffect(() => {
    if (!asset) return;

    const handleKey = (e) => {
      if ((e.metaKey || e.ctrlKey) && (e.key.toLowerCase() === 's' || e.key.toLowerCase() === 'p')) {
        e.preventDefault();
        return;
      }
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowRight') changePage(1);
      if (e.key === 'ArrowLeft') changePage(-1);
    };

    window.addEventListener('keydown', handleKey);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    return () => {
      window.removeEventListener('keydown', handleKey);
      document.body.style.overflow = prevOverflow;
    };
  }, [Boolean(asset), changePage, onClose]);

  if (!asset) return null;

  const handleTouchStart = (e) => {
    touchStartXRef.current = e.touches?.[0]?.clientX ?? null;
  };

  const handleTouchEnd = (e) => {
    if (touchStartXRef.current === null || zoom > 1.05) return;
    const endX = e.changedTouches?.[0]?.clientX ?? touchStartXRef.current;
    const diff = endX - touchStartXRef.current;
    touchStartXRef.current = null;
    if (Math.abs(diff) > 45) {
      changePage(diff < 0 ? 1 : -1);
    }
  };

  const fileName = asset.src ? asset.src.split('/').pop() : '';

  return (
    <div
      onContextMenu={(e) => e.preventDefault()}
      className="fixed inset-0 z-[85] flex flex-col bg-[#06060A]/96 text-white select-none animate-modal-in"
      role="dialog"
      aria-modal="true"
      aria-label={asset.title}
    >
      {/* Top Studio Reader Toolbar (View-Only — No Download or Raw File Links) */}
      <div className="flex flex-wrap items-center justify-between gap-3 px-4 sm:px-7 py-3.5 border-b border-white/10 bg-[#0D0D13] shrink-0">
        <div className="flex items-center gap-3 min-w-0">
          <span
            className="px-2.5 py-1 rounded-full font-mono-tech text-[10px] font-bold uppercase text-[#08080A] shrink-0"
            style={{ backgroundColor: project?.accentSecondary || '#F4EF81' }}
          >
            {asset.docKind || 'SLIDE READER'}
          </span>
          <div className="truncate">
            <p className="text-xs sm:text-sm font-semibold text-white truncate">
              {asset.title}
            </p>
            <p className="font-mono-tech text-[10px] text-white/50 truncate">
              {project?.title} · PAGE {page} OF {totalPages}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {/* Page Stepper */}
          <div className="inline-flex items-center gap-1 rounded-full bg-white/[0.08] border border-white/12 p-1">
            <button
              type="button"
              onClick={() => changePage(-1)}
              disabled={page <= 1}
              aria-label="Previous page"
              className="w-7 h-7 rounded-full hover:bg-white/15 disabled:opacity-35 flex items-center justify-center transition-colors cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <span className="px-2 font-mono-tech text-[11px] font-semibold">
              {page} / {totalPages}
            </span>
            <button
              type="button"
              onClick={() => changePage(1)}
              disabled={page >= totalPages}
              aria-label="Next page"
              className="w-7 h-7 rounded-full hover:bg-white/15 disabled:opacity-35 flex items-center justify-center transition-colors cursor-pointer"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>

          {/* Zoom Controls */}
          <div className="hidden sm:inline-flex items-center gap-1 rounded-full bg-white/[0.08] border border-white/12 p-1">
            <button
              type="button"
              onClick={() => setZoom((z) => Math.max(0.75, +(z - 0.25).toFixed(2)))}
              disabled={zoom <= 0.75}
              aria-label="Zoom out"
              className="w-7 h-7 rounded-full hover:bg-white/15 disabled:opacity-35 flex items-center justify-center transition-colors cursor-pointer"
            >
              <ZoomOut className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() => setZoom(1)}
              className="px-2 font-mono-tech text-[10px] font-semibold text-white/80 hover:text-white cursor-pointer"
              title="Reset zoom to Fit"
            >
              {Math.round(zoom * 100)}%
            </button>
            <button
              type="button"
              onClick={() => setZoom((z) => Math.min(2.25, +(z + 0.25).toFixed(2)))}
              disabled={zoom >= 2.25}
              aria-label="Zoom in"
              className="w-7 h-7 rounded-full hover:bg-white/15 disabled:opacity-35 flex items-center justify-center transition-colors cursor-pointer"
            >
              <ZoomIn className="w-3.5 h-3.5" />
            </button>
          </div>

          <span className="hidden md:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/[0.06] border border-white/12 font-mono-tech text-[10px] font-semibold text-white/75">
            <Lock className="w-3 h-3 text-[#F4EF81]" />
            <span>VIEW ONLY</span>
          </span>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close slide reader"
            className="w-9 h-9 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Main Split Reader Body */}
      <div className="flex-1 flex flex-col lg:flex-row min-h-0 overflow-hidden">
        {/* Left Bookmark Table of Contents */}
        {asset.bookmarks?.length > 0 && (
          <aside className="lg:w-72 border-b lg:border-b-0 lg:border-r border-white/10 bg-[#0A0A10] p-3 sm:p-4 overflow-x-auto lg:overflow-y-auto shrink-0">
            <p className="font-mono-tech text-[10px] font-semibold uppercase tracking-[0.16em] text-white/45 mb-2.5 hidden lg:block">
              SECTIONS &amp; CHAPTERS
            </p>
            <div className="flex lg:flex-col gap-2">
              {asset.bookmarks.map((bm) => {
                const isCurrent = activeBookmark?.page === bm.page;
                return (
                  <button
                    key={`reader-bm-${bm.page}`}
                    type="button"
                    onClick={() => setPage(bm.page)}
                    className={`shrink-0 lg:shrink text-left px-3 py-2.5 rounded-xl border transition-colors cursor-pointer ${
                      isCurrent
                        ? 'bg-white/12 border-white/30 text-white'
                        : 'bg-white/[0.03] hover:bg-white/[0.08] border-white/[0.07] text-white/70'
                    }`}
                  >
                    <div className="flex items-center gap-2">
                      <span
                        className="font-mono-tech text-[10px] font-bold"
                        style={{
                          color: isCurrent
                            ? project?.accentSecondary || '#F4EF81'
                            : 'rgba(255,255,255,0.45)',
                        }}
                      >
                        P.{String(bm.page).padStart(2, '0')}
                      </span>
                      <span className="text-xs font-semibold truncate">
                        {bm.label}
                      </span>
                    </div>
                    {bm.note && (
                      <p className="mt-1 text-[11px] text-white/50 leading-snug hidden lg:block">
                        {bm.note}
                      </p>
                    )}
                  </button>
                );
              })}
            </div>
          </aside>
        )}

        {/* Right Protected Canvas Stage */}
        <div className="flex-1 flex flex-col bg-[#111118] p-3 sm:p-5 min-h-0">
          <div
            ref={stageRef}
            onTouchStart={handleTouchStart}
            onTouchEnd={handleTouchEnd}
            className="relative flex-1 rounded-2xl overflow-auto border border-white/12 bg-[#09090D] shadow-2xl flex items-center justify-center p-4"
          >
            {/* Floating Prev / Next Arrows */}
            {totalPages > 1 && (
              <>
                <button
                  type="button"
                  onClick={() => changePage(-1)}
                  disabled={page <= 1}
                  aria-label="Previous slide"
                  className="fixed sm:absolute left-3 sm:left-4 top-1/2 -translate-y-1/2 z-20 w-10 h-10 rounded-full bg-black/75 hover:bg-black border border-white/15 disabled:opacity-25 flex items-center justify-center text-white transition-colors cursor-pointer"
                >
                  <ChevronLeft className="w-5 h-5" />
                </button>
                <button
                  type="button"
                  onClick={() => changePage(1)}
                  disabled={page >= totalPages}
                  aria-label="Next slide"
                  className="fixed sm:absolute right-3 sm:right-4 top-1/2 -translate-y-1/2 z-20 w-10 h-10 rounded-full bg-black/75 hover:bg-black border border-white/15 disabled:opacity-25 flex items-center justify-center text-white transition-colors cursor-pointer"
                >
                  <ChevronRight className="w-5 h-5" />
                </button>
              </>
            )}

            {/* Loading State */}
            {docStatus === 'loading' && (
              <div className="flex flex-col items-center gap-3 text-center px-6">
                <Loader2 className="w-7 h-7 text-[#F4EF81] animate-spin" />
                <p className="font-mono-tech text-xs text-white/70 uppercase tracking-wider">
                  LOADING PROTECTED DECK...
                </p>
              </div>
            )}

            {/* Rendered Canvas Page (View-Only, Zero Browser Download UI) */}
            {docStatus === 'ready' && (
              <div className="relative flex items-center justify-center">
                <canvas
                  ref={canvasRef}
                  onContextMenu={(e) => e.preventDefault()}
                  draggable={false}
                  className="block rounded-lg shadow-[0_20px_60px_rgba(0,0,0,0.75)] bg-white pointer-events-none"
                />
                {pageRendering && (
                  <div className="absolute inset-0 flex items-center justify-center bg-black/35 rounded-lg">
                    <Loader2 className="w-6 h-6 text-[#F4EF81] animate-spin" />
                  </div>
                )}
              </div>
            )}

            {/* Graceful Preview State When Local PDF Isn't Mounted in Sandbox */}
            {(docStatus === 'missing' || docStatus === 'error') && (
              <div
                className="w-full max-w-2xl rounded-2xl border border-white/12 p-7 sm:p-10 text-center space-y-4"
                style={{
                  backgroundImage: `radial-gradient(circle at 80% 20%, ${
                    project?.accent || '#EE0033'
                  }28 0%, transparent 65%)`,
                }}
              >
                <span
                  className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full font-mono-tech text-[10px] font-bold uppercase text-[#08080A]"
                  style={{
                    backgroundColor: project?.accentSecondary || '#F4EF81',
                  }}
                >
                  <Lock className="w-3 h-3" />
                  <span>
                    PAGE {String(page).padStart(2, '0')} /{' '}
                    {String(totalPages).padStart(2, '0')} · VIEW-ONLY PREVIEW
                  </span>
                </span>

                <h4 className="font-syne text-xl sm:text-2xl font-extrabold text-white">
                  {activeBookmark?.label || asset.title}
                </h4>

                <p className="text-xs sm:text-sm text-white/70 leading-relaxed max-w-lg mx-auto">
                  {activeBookmark?.note || asset.caption}
                </p>

                <p className="pt-2 font-mono-tech text-[11px] text-white/45">
                  {docStatus === 'missing'
                    ? `Drop ${fileName} into public/viettel/ to render live canvas slides.`
                    : 'Unable to initialize PDF canvas renderer right now. Please refresh and try again.'}
                </p>
              </div>
            )}
          </div>

          {activeBookmark?.note && (
            <div className="mt-3 flex flex-wrap items-center justify-between gap-2 px-2 text-xs text-white/65">
              <span>
                <strong className="text-white">
                  P.{String(activeBookmark.page).padStart(2, '0')} ·{' '}
                  {activeBookmark.label}:
                </strong>{' '}
                {activeBookmark.note}
              </span>
              <span className="font-mono-tech text-[10px] text-white/40">
                USE ← → ARROWS OR SWIPE · PROTECTED VIEW-ONLY DECK
              </span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

// ============================================================================
// 5D-3. ZERO-LAG YOUTUBE THUMBNAIL, VIDEO CARD & CINEMA PLAYER MODAL
// ============================================================================

const YouTubeThumbnail = ({
  url,
  alt,
  accent = '#EE0033',
  accentSecondary = '#F4EF81',
  className = '',
}) => {
  const videoId = useMemo(() => extractYouTubeId(url), [url]);
  const [candidateIdx, setCandidateIdx] = useState(0);

  // Cascade maxres -> sd -> hq so YouTube's missing 120px gray placeholder is never shown
  const candidates = useMemo(() => {
    if (!videoId) return [];
    return [
      `https://i.ytimg.com/vi/${videoId}/maxresdefault.jpg`,
      `https://i.ytimg.com/vi/${videoId}/sddefault.jpg`,
      `https://i.ytimg.com/vi/${videoId}/hqdefault.jpg`,
    ];
  }, [videoId]);

  useEffect(() => {
    setCandidateIdx(0);
  }, [videoId]);

  const activeSrc = candidates[candidateIdx];

  if (activeSrc) {
    return (
      <img
        src={activeSrc}
        alt={alt}
        loading="lazy"
        decoding="async"
        onError={() => setCandidateIdx((prev) => prev + 1)}
        onLoad={(e) => {
          // YouTube sometimes returns a 120x90 gray placeholder with HTTP 200 for maxresdefault
          if (e.currentTarget.naturalWidth <= 120) {
            setCandidateIdx((prev) => prev + 1);
          }
        }}
        className={`w-full h-full object-cover ${className}`}
      />
    );
  }

  return (
    <div
      className="relative w-full h-full flex flex-col justify-between p-5 select-none"
      style={{
        backgroundColor: '#0B0A0F',
        backgroundImage: `radial-gradient(circle at 78% 24%, ${accent}42 0%, ${accentSecondary}18 44%, transparent 74%)`,
      }}
    >
      <span className="font-mono-tech text-[10px] uppercase tracking-wider text-white/50">
        YOUTUBE CINEMA READY
      </span>
      <p className="font-syne text-lg font-extrabold text-white leading-snug">
        {alt}
      </p>
    </div>
  );
};

const DesignVideoCard = ({
  video,
  indexLabel,
  onPlay,
  onHover,
  compact = false,
}) => {
  const isVertical = video.orientation === 'vertical';

  return (
    <article
      role="button"
      tabIndex={0}
      onMouseEnter={() => onHover && onHover(video.accent)}
      onClick={onPlay}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onPlay();
        }
      }}
      className={`perf-card group relative rounded-[26px] bg-[#101015] border border-white/12 hover:border-white/35 overflow-hidden flex flex-col justify-between transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_24px_64px_rgba(0,0,0,0.75)] cursor-pointer focus:outline-none focus:ring-2 focus:ring-[#F4EF81] ${
        video.span || ''
      }`}
    >
      {/* Thumbnail Stage + Center Play Trigger */}
      <div
        className={`relative w-full overflow-hidden bg-black ${
          isVertical ? 'aspect-[9/16]' : 'aspect-[16/9]'
        }`}
      >
        <div className="w-full h-full transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-105">
          <YouTubeThumbnail
            url={video.url}
            alt={video.title}
            accent={video.accent}
            accentSecondary={video.accentSecondary}
          />
        </div>

        {/* Cinematic Gradient Vignette */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-black/45 transition-opacity duration-300 group-hover:via-black/30"
        />

        {/* Top Badges */}
        <div className="absolute top-3.5 left-3.5 right-3.5 flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-1.5">
            {indexLabel && (
              <span
                className="px-2.5 py-1 rounded-full font-mono-tech text-[10px] font-bold text-[#08080A]"
                style={{ backgroundColor: video.accentSecondary || '#F4EF81' }}
              >
                {indexLabel}
              </span>
            )}
            {video.orgBadge && (
              <span className="px-2.5 py-1 rounded-full bg-[#09090E]/82 border border-white/15 font-mono-tech text-[10px] font-semibold text-white">
                {video.orgBadge}
              </span>
            )}
          </div>

          {video.ownershipBadge && (
            <span className="px-2.5 py-1 rounded-full bg-[#09090E]/85 border border-white/20 font-mono-tech text-[10px] font-semibold text-[#F4EF81]">
              {video.ownershipBadge}
            </span>
          )}
        </div>

        {/* Center Cinema Play Button */}
        <div className="absolute inset-0 flex items-center justify-center">
          <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-full bg-white/95 group-hover:bg-[#F4EF81] text-[#08080A] flex items-center justify-center shadow-[0_14px_40px_rgba(0,0,0,0.55)] transition-all duration-300 group-hover:scale-110">
            <Play className="w-6 h-6 sm:w-7 sm:h-7 fill-current ml-0.5" />
          </div>
        </div>

        {/* Bottom Watch Pill */}
        <div className="absolute bottom-3.5 left-3.5 right-3.5 flex items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#09090E]/82 border border-white/15 font-mono-tech text-[10px] text-white/90">
            <Film className="w-3 h-3 text-[#F4EF81]" />
            <span>{isVertical ? '9:16 REEL' : '16:9 FILM'}</span>
          </span>

          <span className="font-mono-tech text-[10px] font-semibold uppercase tracking-wider text-white/85 px-2.5 py-1 rounded-full bg-[#09090E]/80">
            PLAY FILM ↗
          </span>
        </div>
      </div>

      {/* Video Metadata Body */}
      <div
        className={`${
          compact ? 'p-4 sm:p-5' : 'p-5 sm:p-6'
        } flex flex-col justify-between gap-3.5 flex-1`}
      >
        <div>
          <div className="flex flex-wrap items-center justify-between gap-2 font-mono-tech text-[11px] text-white/50 mb-1.5">
            <span className="truncate">{video.role}</span>
            <span className="shrink-0">{video.year}</span>
          </div>

          <h3
            className={`font-syne ${
              compact ? 'text-base sm:text-lg' : 'text-lg sm:text-xl'
            } font-extrabold tracking-tight text-white group-hover:text-[#F4EF81] transition-colors leading-snug`}
          >
            {video.title}
          </h3>

          {(video.subtitle || video.program) && (
            <p className="text-xs font-medium text-white/55 mt-0.5">
              {video.subtitle || video.program}
            </p>
          )}

          <p className="mt-2.5 text-xs sm:text-[13px] text-white/70 leading-relaxed">
            {video.caption}
          </p>
        </div>

        {video.deliverables?.length > 0 && (
          <div className="pt-3.5 border-t border-white/10 flex flex-wrap gap-1.5">
            {video.deliverables.map((tag) => (
              <span
                key={tag}
                className="px-2.5 py-1 rounded-full bg-white/[0.06] text-[10px] font-mono-tech text-white/75"
              >
                {tag}
              </span>
            ))}
          </div>
        )}
      </div>
    </article>
  );
};

const VideoCinemaModal = ({
  videos,
  currentIndex,
  contextLabel = 'MOTION & VIDEO PRODUCTION',
  onClose,
  onNavigate,
}) => {
  const video =
    currentIndex !== null && videos && videos[currentIndex]
      ? videos[currentIndex]
      : null;

  useEffect(() => {
    if (!video) return;

    const handleKey = (e) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowRight' && videos.length > 1) onNavigate(1);
      if (e.key === 'ArrowLeft' && videos.length > 1) onNavigate(-1);
    };

    window.addEventListener('keydown', handleKey);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    return () => {
      window.removeEventListener('keydown', handleKey);
      document.body.style.overflow = prevOverflow;
    };
  }, [Boolean(video), videos?.length, onClose, onNavigate]);

  if (!video) return null;

  const videoId = extractYouTubeId(video.url);
  const isVertical = video.orientation === 'vertical';
  const embedSrc = videoId
    ? `https://www.youtube-nocookie.com/embed/${videoId}?autoplay=1&rel=0&modestbranding=1&playsinline=1`
    : '';

  return (
    <div
      className="fixed inset-0 z-[85] flex flex-col bg-[#050508]/96 backdrop-blur-xl text-white animate-modal-in"
      role="dialog"
      aria-modal="true"
      aria-label={video.title}
    >
      {/* Top Cinema Control Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 px-4 sm:px-8 py-3.5 border-b border-white/10 bg-[#0B0B10] shrink-0">
        <div className="flex items-center gap-3 min-w-0">
          <span
            className="px-2.5 py-1 rounded-full font-mono-tech text-[10px] font-bold uppercase text-[#08080A] shrink-0"
            style={{ backgroundColor: video.accentSecondary || '#F4EF81' }}
          >
            {video.ownershipBadge || 'VIDEO'}
          </span>
          <div className="truncate">
            <p className="font-mono-tech text-[10px] uppercase tracking-wider text-white/50 truncate">
              {contextLabel} · {video.program || video.subtitle}
            </p>
            <p className="text-xs sm:text-sm font-semibold text-white truncate">
              {video.title}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <span className="px-3 py-1 rounded-full bg-white/10 font-mono-tech text-xs text-white/85">
            {currentIndex + 1} / {videos.length}
          </span>

          <a
            href={video.url}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/10 hover:bg-white/20 border border-white/15 font-mono-tech text-[11px] font-semibold text-white transition-colors"
          >
            <ExternalLink className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">YOUTUBE</span>
          </a>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close video player"
            className="w-9 h-9 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Center Cinema Stage */}
      <div className="relative flex-1 flex items-center justify-center p-4 sm:p-8 min-h-0">
        {videos.length > 1 && (
          <button
            type="button"
            onClick={() => onNavigate(-1)}
            aria-label="Previous video"
            className="absolute left-3 sm:left-6 z-20 w-11 h-11 rounded-full bg-white/10 hover:bg-white/20 border border-white/15 flex items-center justify-center text-white transition-all cursor-pointer"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>
        )}

        <div
          className={`relative rounded-2xl overflow-hidden border border-white/15 bg-black shadow-[0_28px_90px_rgba(0,0,0,0.85)] ${
            isVertical
              ? 'h-full max-h-[76vh] aspect-[9/16]'
              : 'w-full max-w-5xl aspect-[16/9] max-h-[74vh]'
          }`}
        >
          {embedSrc ? (
            <iframe
              key={videoId}
              src={embedSrc}
              title={video.title}
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
              allowFullScreen
              className="w-full h-full border-0"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center font-mono-tech text-xs text-white/60">
              Invalid YouTube URL
            </div>
          )}
        </div>

        {videos.length > 1 && (
          <button
            type="button"
            onClick={() => onNavigate(1)}
            aria-label="Next video"
            className="absolute right-3 sm:right-6 z-20 w-11 h-11 rounded-full bg-white/10 hover:bg-white/20 border border-white/15 flex items-center justify-center text-white transition-all cursor-pointer"
          >
            <ChevronRight className="w-5 h-5" />
          </button>
        )}
      </div>

      {/* Bottom Production Credit Bar */}
      <div className="px-5 sm:px-8 py-4 border-t border-white/10 bg-[#0B0B10] shrink-0">
        <div className="max-w-5xl mx-auto flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="min-w-0">
            <p className="font-mono-tech text-[11px] text-[#F4EF81] uppercase tracking-wider">
              ROLE: {video.role} · {video.year}
            </p>
            <p className="mt-1 text-xs sm:text-sm text-white/75 leading-relaxed">
              {video.caption}
            </p>
          </div>

          {videos.length > 1 && (
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => onNavigate(-1)}
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-white/[0.08] hover:bg-white/15 border border-white/12 font-mono-tech text-[11px] text-white cursor-pointer"
              >
                <ChevronLeft className="w-3.5 h-3.5" />
                <span>PREV</span>
              </button>
              <button
                type="button"
                onClick={() => onNavigate(1)}
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-[#F4EF81] hover:bg-[#FAF6A2] font-mono-tech text-[11px] font-bold text-[#08080A] cursor-pointer"
              >
                <span>NEXT</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

// ============================================================================
// 5E. AGENCY-GRADE DESIGN CASE STUDY MODAL (VIEWPORT CENTERED — NEVER SINKS)
// ============================================================================

const CreativeProjectModal = ({
  project,
  projectIndex,
  totalProjects,
  onClose,
  onNavigateProject,
  onCopyColor,
}) => {
  const scrollRef = useRef(null);
  const contentRef = useRef(null);
  const progressBarRef = useRef(null);
  const maxScrollRef = useRef(0);
  const rafIdRef = useRef(null);
  const [lightboxIndex, setLightboxIndex] = useState(null);
  const [activePdfState, setActivePdfState] = useState(null);
  const [activeVideoIndex, setActiveVideoIndex] = useState(null);

  const allImageAssets = useMemo(() => {
    if (!project) return [];
    const list = [];
    project.chapters.forEach((chapter) => {
      chapter.assets.forEach((asset) => {
        if (asset.type !== 'pdf' && asset.type !== 'video') {
          list.push({
            ...asset,
            chapterTitle: `${chapter.index} // ${chapter.title}`,
          });
        }
      });
    });
    return list;
  }, [project]);

  const allVideoAssets = useMemo(() => {
    if (!project) return [];
    const list = [];
    project.chapters.forEach((chapter) => {
      chapter.assets.forEach((asset) => {
        if (asset.type === 'video') {
          list.push({
            ...asset,
            chapterTitle: `${chapter.index} // ${chapter.title}`,
          });
        }
      });
    });
    return list;
  }, [project]);

  const totalAssetsCount = useMemo(() => {
    if (!project) return 0;
    return project.chapters.reduce((sum, ch) => sum + ch.assets.length, 0);
  }, [project]);

  const syncScrollMetrics = useCallback(() => {
    const el = scrollRef.current;
    if (!el) return;
    maxScrollRef.current = Math.max(0, el.scrollHeight - el.clientHeight);
    if (progressBarRef.current) {
      const ratio =
        maxScrollRef.current > 0
          ? Math.min(1, Math.max(0, el.scrollTop / maxScrollRef.current))
          : 1;
      progressBarRef.current.style.transform = `translate3d(0,0,0) scaleX(${ratio})`;
    }
  }, []);

  // 1. Reset scroll position, GPU bar & overlays ONLY when switching to a different project
  //    (NEVER resets scroll when opening/closing Lightbox, PDF Reader, or Video Player!)
  useEffect(() => {
    if (!project) return;
    setLightboxIndex(null);
    setActivePdfState(null);
    setActiveVideoIndex(null);
    if (scrollRef.current) scrollRef.current.scrollTop = 0;
    if (progressBarRef.current) {
      progressBarRef.current.style.transform = 'translate3d(0,0,0) scaleX(0)';
    }
    const id = window.requestAnimationFrame(syncScrollMetrics);
    return () => window.cancelAnimationFrame(id);
  }, [project?.id, syncScrollMetrics]);

  // 1b. Cache scrollHeight via ResizeObserver so scrolling NEVER forces synchronous reflow
  useEffect(() => {
    if (!project) return;
    const scroller = scrollRef.current;
    const inner = contentRef.current;
    if (!scroller || typeof ResizeObserver === 'undefined') return;
    const ro = new ResizeObserver(syncScrollMetrics);
    ro.observe(scroller);
    if (inner) ro.observe(inner);
    return () => ro.disconnect();
  }, [project?.id, syncScrollMetrics]);

  // 2. Lock background page scroll while modal is open
  useEffect(() => {
    if (!project) return;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = '';
    };
  }, [Boolean(project)]);

  // 3. Escape key closes modal ONLY when no child overlay (Lightbox / PDF / Video) is active
  useEffect(() => {
    if (!project) return;
    const handleKey = (e) => {
      if (
        lightboxIndex !== null ||
        activePdfState !== null ||
        activeVideoIndex !== null
      ) {
        return;
      }
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [
    Boolean(project),
    lightboxIndex,
    activePdfState,
    activeVideoIndex,
    onClose,
  ]);

  useEffect(() => {
    return () => {
      if (rafIdRef.current !== null) {
        window.cancelAnimationFrame(rafIdRef.current);
      }
    };
  }, []);

  // 4. Zero-lag, zero-reflow GPU scroll progress tracking
  const handleScroll = useCallback(() => {
    if (rafIdRef.current !== null) return;
    rafIdRef.current = window.requestAnimationFrame(() => {
      rafIdRef.current = null;
      const el = scrollRef.current;
      const bar = progressBarRef.current;
      if (!el || !bar) return;
      const max = maxScrollRef.current || Math.max(0, el.scrollHeight - el.clientHeight);
      const ratio = max > 0 ? Math.min(1, Math.max(0, el.scrollTop / max)) : 1;
      bar.style.transform = `translate3d(0,0,0) scaleX(${ratio})`;
    });
  }, []);

  if (!project) return null;

  const openAssetInLightbox = (src) => {
    const idx = allImageAssets.findIndex((a) => a.src === src);
    if (idx >= 0) setLightboxIndex(idx);
  };

  const navigateLightbox = (delta) => {
    setLightboxIndex((prev) => {
      if (prev === null || allImageAssets.length <= 1) return prev;
      return (prev + delta + allImageAssets.length) % allImageAssets.length;
    });
  };

  const openVideoInCinema = (videoId) => {
    const idx = allVideoAssets.findIndex((v) => v.id === videoId);
    if (idx >= 0) setActiveVideoIndex(idx);
  };

  const navigateProjectVideo = (delta) => {
    setActiveVideoIndex((prev) => {
      if (prev === null || allVideoAssets.length <= 1) return prev;
      return (prev + delta + allVideoAssets.length) % allVideoAssets.length;
    });
  };

  return (
    <>
      <div
        className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6"
        role="dialog"
        aria-modal="true"
        aria-label={project.title}
      >
        <div onClick={onClose} className="fixed inset-0 bg-black/84" />

        <div className="relative z-10 w-full max-w-5xl max-h-[88vh] flex flex-col rounded-[28px] bg-[#0B0B0F] border border-white/15 text-white shadow-[0_32px_100px_rgba(0,0,0,0.8)] overflow-hidden animate-modal-in">
          {/* 120fps GPU-Accelerated Accent Reading Progress Bar */}
          <div className="h-[3px] w-full bg-white/10 shrink-0 overflow-hidden">
            <div
              ref={progressBarRef}
              className="h-full w-full origin-left will-change-transform"
              style={{
                transform: 'translate3d(0,0,0) scaleX(0)',
                background: `linear-gradient(90deg, ${project.accent}, ${project.accentSecondary})`,
              }}
            />
          </div>

          {/* Sticky Top Bar */}
          <div className="flex items-center justify-between gap-3 px-5 sm:px-7 py-4 border-b border-white/10 bg-[#0F0F14] shrink-0">
            <div className="flex items-center gap-3 min-w-0">
              <span
                className="px-2.5 py-1 rounded-full font-mono-tech text-[11px] font-bold text-[#08080A] shrink-0"
                style={{ backgroundColor: project.accentSecondary }}
              >
                CASE {project.number}
              </span>
              <div className="truncate">
                <p className="font-syne text-sm sm:text-base font-bold text-white truncate">
                  {project.title}
                </p>
                <p className="font-mono-tech text-[10px] sm:text-[11px] text-white/55 truncate">
                  {project.client} · {totalAssetsCount} CURATED ASSETS
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={onClose}
              aria-label="Close design case study"
              className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center transition-colors cursor-pointer shrink-0"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Scrollable Editorial Case Study Body */}
          <div
            ref={scrollRef}
            onScroll={handleScroll}
            className="modal-scroll-area overflow-y-auto px-5 sm:px-8 py-7 sm:py-9"
          >
            <div ref={contentRef} className="space-y-10">
            {/* Hero Intro + Specs */}
            <div className="space-y-6">
              <div>
                <p
                  className="font-mono-tech text-[11px] uppercase tracking-[0.18em] mb-2"
                  style={{ color: project.accentSecondary }}
                >
                  {project.subtitle}
                </p>
                <h2 className="font-syne text-3xl sm:text-5xl font-extrabold tracking-tight uppercase leading-[1.02]">
                  {project.title}
                </h2>
                <p className="mt-4 text-sm sm:text-base text-white/80 leading-relaxed max-w-3xl">
                  {project.summary}
                </p>
              </div>

              {/* Project Metadata Strip */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="rounded-2xl bg-white/[0.04] border border-white/10 p-4">
                  <p className="font-mono-tech text-[10px] uppercase tracking-wider text-white/45">
                    Client / Context
                  </p>
                  <p className="mt-1 text-xs sm:text-sm font-medium text-white">
                    {project.client}
                  </p>
                </div>

                <div className="rounded-2xl bg-white/[0.04] border border-white/10 p-4">
                  <p className="font-mono-tech text-[10px] uppercase tracking-wider text-white/45">
                    Creative Role
                  </p>
                  <p className="mt-1 text-xs sm:text-sm font-medium text-white">
                    {project.role}
                  </p>
                </div>

                <div className="rounded-2xl bg-white/[0.04] border border-white/10 p-4">
                  <p className="font-mono-tech text-[10px] uppercase tracking-wider text-white/45 mb-2">
                    Color System (Click to Copy)
                  </p>
                  <div className="flex flex-wrap items-center gap-1.5">
                    {project.palette.map((hex) => (
                      <button
                        key={hex}
                        type="button"
                        onClick={() => onCopyColor(hex)}
                        title={`Copy ${hex}`}
                        className="group inline-flex items-center gap-1.5 px-2 py-1 rounded-full bg-black/60 hover:bg-white/15 border border-white/15 text-[10px] font-mono-tech text-white/85 transition-colors cursor-pointer"
                      >
                        <span
                          className="w-3 h-3 rounded-full border border-white/30"
                          style={{ backgroundColor: hex }}
                        />
                        <span>{hex}</span>
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Art Direction Concept Note */}
              <div
                className="rounded-2xl p-5 sm:p-6 border"
                style={{
                  background: `linear-gradient(135deg, ${project.accent}18 0%, rgba(255,255,255,0.03) 100%)`,
                  borderColor: `${project.accent}45`,
                }}
              >
                <p
                  className="font-mono-tech text-[11px] font-semibold uppercase tracking-[0.16em] mb-2"
                  style={{ color: project.accentSecondary }}
                >
                  CONCEPT &amp; ART DIRECTION INSIGHT
                </p>
                <p className="text-sm text-white/85 leading-relaxed">
                  {project.conceptNote}
                </p>
                <div className="mt-4 flex flex-wrap gap-1.5">
                  {project.deliverables.map((item) => (
                    <span
                      key={item}
                      className="px-2.5 py-1 rounded-full bg-black/50 border border-white/12 text-[11px] font-mono-tech text-white/80"
                    >
                      {item}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            {/* Curated Visual Chapters */}
            <div className="space-y-12">
              {project.chapters.map((chapter) => (
                <section key={chapter.index} className="space-y-4">
                  <div className="flex flex-wrap items-end justify-between gap-2 pb-3 border-b border-white/10">
                    <div>
                      <p
                        className="font-mono-tech text-[11px] font-semibold uppercase tracking-[0.18em]"
                        style={{ color: project.accentSecondary }}
                      >
                        CHAPTER {chapter.index}
                      </p>
                      <h3 className="font-syne text-xl sm:text-2xl font-bold text-white mt-0.5">
                        {chapter.title}
                      </h3>
                    </div>
                    <p className="text-xs text-white/60 max-w-md">
                      {chapter.description}
                    </p>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {chapter.assets.map((asset) =>
                      asset.type === 'pdf' ? (
                        <DesignPdfDeckCard
                          key={asset.src}
                          asset={asset}
                          project={project}
                          onOpenReader={(pdfAsset, page) =>
                            setActivePdfState({
                              asset: pdfAsset,
                              initialPage: page || 1,
                            })
                          }
                        />
                      ) : asset.type === 'video' ? (
                        <DesignVideoCard
                          key={asset.id || asset.url}
                          video={asset}
                          compact
                          onPlay={() => openVideoInCinema(asset.id)}
                        />
                      ) : (
                        <figure
                          key={asset.src}
                          className={`${
                            asset.span || ''
                          } perf-card group rounded-2xl overflow-hidden bg-[#060609] border border-white/10 hover:border-white/30 transition-colors duration-200 flex flex-col`}
                        >
                          <button
                            type="button"
                            onClick={() => openAssetInLightbox(asset.src)}
                            className={`relative w-full ${
                              asset.aspect || 'aspect-[16/10]'
                            } overflow-hidden cursor-zoom-in text-left focus:outline-none`}
                          >
                            <div className="w-full h-full transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.03]">
                              <DesignAssetImage
                                src={asset.src}
                                alt={asset.title}
                                projectId={project.id}
                                accent={project.accent}
                                accentSecondary={project.accentSecondary}
                                fit={asset.fit || 'cover'}
                                bg={asset.bg || '#000000'}
                              />
                            </div>

                            <span className="absolute top-3 right-3 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#09090E]/82 border border-white/20 font-mono-tech text-[10px] text-white opacity-0 group-hover:opacity-100 transition-opacity duration-200">
                              <Maximize2 className="w-3 h-3" />
                              <span>INSPECT</span>
                            </span>
                          </button>

                          <figcaption className="px-4 py-3.5 bg-[#101015] border-t border-white/[0.07]">
                            <p className="text-xs sm:text-sm font-semibold text-white">
                              {asset.title}
                            </p>
                            <p className="mt-1 text-xs text-white/60 leading-relaxed">
                              {asset.caption}
                            </p>
                          </figcaption>
                        </figure>
                      )
                    )}
                  </div>
                </section>
              ))}
            </div>
            </div>
          </div>

          {/* Sticky Footer Project Switcher */}
          <div className="flex items-center justify-between gap-3 px-5 sm:px-7 py-3.5 border-t border-white/10 bg-[#0F0F14] shrink-0">
            <button
              type="button"
              onClick={() => onNavigateProject(-1)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-white/[0.07] hover:bg-white/15 border border-white/12 text-xs font-mono-tech text-white transition-colors cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4" />
              <span>PREV PROJECT</span>
            </button>

            <span className="font-mono-tech text-[11px] text-white/45 hidden sm:inline">
              {formatIndex(projectIndex)} / {formatIndex(totalProjects - 1)} ·
              CLICK ANY ARTWORK TO ZOOM
            </span>

            <button
              type="button"
              onClick={() => onNavigateProject(1)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs font-mono-tech font-bold text-[#08080A] transition-all hover:brightness-110 cursor-pointer"
              style={{ backgroundColor: project.accentSecondary }}
            >
              <span>NEXT PROJECT</span>
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      <DesignLightbox
        assets={allImageAssets}
        currentIndex={lightboxIndex}
        project={project}
        onClose={() => setLightboxIndex(null)}
        onNavigate={navigateLightbox}
      />

      <PdfDocumentModal
        docState={activePdfState}
        project={project}
        onClose={() => setActivePdfState(null)}
      />

      <VideoCinemaModal
        videos={allVideoAssets}
        currentIndex={activeVideoIndex}
        contextLabel={project.title}
        onClose={() => setActiveVideoIndex(null)}
        onNavigate={navigateProjectVideo}
      />
    </>
  );
};

// ============================================================================
// 5F. ENERGETIC DESIGN PORTFOLIO VIEW (MODE 2 — CONSISTENT 16:9 FULL-BLEED)
// ============================================================================

const CreativePortfolioView = ({
  onSwitchMode,
  isSwitching,
  onOpenResume,
  onCopy,
  copiedKey,
}) => {
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [activeProjectId, setActiveProjectId] = useState(null);
  const [activeVideoIndex, setActiveVideoIndex] = useState(null);
  const [otherLightboxIndex, setOtherLightboxIndex] = useState(null);
  const [otherPdfState, setOtherPdfState] = useState(null);
  const ambientGlowRef = useRef(null);

  // Direct DOM ambient tint update on hover — ZERO React tree re-renders during scroll!
  const handleHoverAccent = useCallback((accent) => {
    if (!ambientGlowRef.current || !accent) return;
    ambientGlowRef.current.style.background = `radial-gradient(circle, ${accent}38 0%, ${accent}14 38%, transparent 70%)`;
  }, []);

  const hasAnyModalOpen =
    activeProjectId !== null ||
    activeVideoIndex !== null ||
    otherLightboxIndex !== null ||
    otherPdfState !== null;

  const landscapeVideos = useMemo(
    () => CREATIVE_VIDEOS.filter((v) => v.orientation !== 'vertical'),
    []
  );
  const verticalVideos = useMemo(
    () => CREATIVE_VIDEOS.filter((v) => v.orientation === 'vertical'),
    []
  );

  const visibleProjects = useMemo(() => {
    if (selectedCategory === 'all') return CREATIVE_PROJECTS;
    return CREATIVE_PROJECTS.filter((p) =>
      p.categories.includes(selectedCategory)
    );
  }, [selectedCategory]);

  const otherImageAssets = useMemo(
    () =>
      OTHER_CREATIVE_PROJECTS.filter((item) => item.type !== 'pdf').map(
        (item) => ({
          ...item,
          chapterTitle: `${item.orgBadge} // ${item.category}`,
        })
      ),
    []
  );

  const activeProjectIndex = visibleProjects.findIndex(
    (p) => p.id === activeProjectId
  );
  const activeProject =
    activeProjectIndex >= 0 ? visibleProjects[activeProjectIndex] : null;

  const handleNavigateProject = useCallback(
    (delta) => {
      if (visibleProjects.length <= 1) return;
      setActiveProjectId((prevId) => {
        const idx = visibleProjects.findIndex((p) => p.id === prevId);
        if (idx === -1) return visibleProjects[0]?.id ?? null;
        return visibleProjects[
          (idx + delta + visibleProjects.length) % visibleProjects.length
        ].id;
      });
    },
    [visibleProjects]
  );

  const navigateOtherLightbox = useCallback(
    (delta) => {
      setOtherLightboxIndex((prev) => {
        if (prev === null || otherImageAssets.length <= 1) return prev;
        return (prev + delta + otherImageAssets.length) % otherImageAssets.length;
      });
    },
    [otherImageAssets.length]
  );

  const openVideoById = useCallback((id) => {
    const idx = CREATIVE_VIDEOS.findIndex((v) => v.id === id);
    if (idx >= 0) setActiveVideoIndex(idx);
  }, []);

  const navigateCreativeVideo = useCallback((delta) => {
    setActiveVideoIndex((prev) => {
      if (prev === null || CREATIVE_VIDEOS.length <= 1) return prev;
      return (prev + delta + CREATIVE_VIDEOS.length) % CREATIVE_VIDEOS.length;
    });
  }, []);

  const totalCuratedAssets = useMemo(
    () =>
      CREATIVE_PROJECTS.reduce(
        (sum, p) =>
          sum + p.chapters.reduce((cSum, ch) => cSum + ch.assets.length, 0),
        0
      ) + OTHER_CREATIVE_PROJECTS.length,
    []
  );

  const scrollCreative = (id) => {
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <div
      id="creative-top"
      className="relative min-h-screen bg-[#08080A] creative-grid-bg text-white selection:bg-[#F4EF81] selection:text-[#08080A] overflow-x-clip flex flex-col justify-between"
    >
      <div className="animate-mode-in flex-1 flex flex-col justify-between">
      {/* Zero-Blur GPU-Friendly Ambient Radial Glows (eliminates 150px CSS blur scroll lag) */}
      <div
        ref={ambientGlowRef}
        aria-hidden="true"
        className="pointer-events-none fixed -top-44 right-[-14%] w-[760px] h-[760px] rounded-full"
        style={{
          background:
            'radial-gradient(circle, #EE003338 0%, #EE003314 38%, transparent 70%)',
        }}
      />
      <div
        aria-hidden="true"
        className="pointer-events-none fixed bottom-[-220px] left-[-12%] w-[680px] h-[680px] rounded-full"
        style={{
          background:
            'radial-gradient(circle, rgba(56,189,248,0.16) 0%, rgba(56,189,248,0.05) 40%, transparent 70%)',
        }}
      />

      {/* FLOATING CREATIVE STUDIO NAVBAR */}
      <header className="sticky top-4 z-40 px-4 flex justify-center pointer-events-none">
        <div className="pointer-events-auto inline-flex items-center justify-between gap-2.5 sm:gap-6 px-3 sm:px-4 py-2 rounded-full bg-[#101015]/88 backdrop-blur-2xl border border-white/15 shadow-[0_14px_44px_rgba(0,0,0,0.65)] max-w-full">
          <button
            type="button"
            onClick={() => scrollCreative('creative-top')}
            className="flex items-center gap-2 pl-1 shrink-0 cursor-pointer"
          >
            <span className="w-7 h-7 rounded-full bg-[#E71024] text-white font-syne text-[11px] font-extrabold flex items-center justify-center">
              {PROFILE.initials}
            </span>
            <span className="font-mono-tech text-[11px] font-semibold tracking-wider text-white hidden sm:inline">
              {DESIGN_PROFILE.studioTag}
            </span>
          </button>

          <nav className="flex items-center gap-3 sm:gap-5 font-mono-tech text-[11px] sm:text-xs text-white/65">
            <button
              type="button"
              onClick={() => scrollCreative('creative-works')}
              className="hover:text-[#F4EF81] transition-colors cursor-pointer"
            >
              WORKS
            </button>
            <button
              type="button"
              onClick={() => scrollCreative('creative-videos')}
              className="hover:text-[#F4EF81] transition-colors cursor-pointer"
            >
              VIDEOS
            </button>
            <button
              type="button"
              onClick={() => scrollCreative('creative-other')}
              className="hover:text-[#F4EF81] transition-colors cursor-pointer hidden sm:inline"
            >
              OTHER
            </button>
            <button
              type="button"
              onClick={() => scrollCreative('creative-craft')}
              className="hover:text-[#F4EF81] transition-colors cursor-pointer hidden md:inline"
            >
              CRAFT
            </button>
            <button
              type="button"
              onClick={() => scrollCreative('creative-contact')}
              className="hover:text-[#F4EF81] transition-colors cursor-pointer"
            >
              CONTACT
            </button>
          </nav>

          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            <button
              type="button"
              disabled={isSwitching}
              onClick={onSwitchMode}
              title="Switch back to Business Minimal Portfolio"
              className="switch-sheen group relative overflow-hidden inline-flex items-center gap-1.5 px-3 sm:px-3.5 py-1.5 rounded-full bg-[#F4EF81] hover:bg-[#FAF6A2] active:scale-[0.96] text-[#08080A] font-mono-tech text-[11px] sm:text-xs font-bold tracking-wider shadow-[0_0_24px_rgba(244,239,129,0.35)] transition-all cursor-pointer"
            >
              <Zap className="w-3.5 h-3.5 fill-current transition-transform duration-300 group-hover:rotate-12" />
              <span>SWITCH</span>
            </button>

            <button
              type="button"
              onClick={onOpenResume}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/10 hover:bg-white/20 active:scale-[0.97] border border-white/15 text-white text-xs font-medium transition-all cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Resume</span>
            </button>
          </div>
        </div>
      </header>

      <main className="relative z-10 max-w-6xl mx-auto px-5 sm:px-8 w-full">
        {/* ====================================================================
            1. EDITORIAL CREATIVE HERO (PHILOSOPHY + STUDIO BIO CARD)
        ==================================================================== */}
        <section className="pt-14 sm:pt-20 pb-12 sm:pb-16">
          <div className="flex flex-wrap items-center justify-between gap-3 mb-7">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/[0.06] border border-white/15 font-mono-tech text-[11px] tracking-wider text-white/85">
              <span className="w-2 h-2 rounded-full bg-[#E71024] animate-pulse" />
              <span>VISUAL &amp; BRANDING ARCHIVE // 2024–2025</span>
            </div>

            <div className="inline-flex items-center gap-2 font-mono-tech text-[11px] text-white/55">
              <Layers className="w-3.5 h-3.5 text-[#F4EF81]" />
              <span>
                {CREATIVE_PROJECTS.length} PROJECTS · {CREATIVE_VIDEOS.length}{' '}
                FILMS · {totalCuratedAssets} ASSETS
              </span>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-end">
            <div className="lg:col-span-8">
              <h1 className="font-syne text-4xl sm:text-6xl md:text-[72px] font-extrabold tracking-tight leading-[0.96] uppercase">
                <span className="block text-white">
                  {DESIGN_PROFILE.philosophyLine1}
                </span>
                <span className="block bg-gradient-to-r from-[#F4EF81] via-[#F97316] to-[#E71024] bg-clip-text text-transparent mt-1">
                  {DESIGN_PROFILE.philosophyLine2}
                </span>
              </h1>

              <div className="mt-8 flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={() => scrollCreative('creative-works')}
                  className="group inline-flex items-center gap-2 px-5 py-3 rounded-full bg-white hover:bg-[#F4EF81] text-[#08080A] font-mono-tech text-xs font-bold tracking-wider uppercase transition-all active:scale-[0.97] cursor-pointer"
                >
                  <span>EXPLORE SELECTED WORKS</span>
                  <ArrowDown className="w-4 h-4 transition-transform group-hover:translate-y-0.5" />
                </button>

                <a
                  href={PROFILE.contact.linkedin}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-2 px-5 py-3 rounded-full bg-white/[0.06] hover:bg-white/[0.12] border border-white/18 text-white font-mono-tech text-xs font-semibold tracking-wider uppercase transition-all"
                >
                  <span>LINKEDIN</span>
                  <ExternalLink className="w-3.5 h-3.5 text-[#F4EF81]" />
                </a>
              </div>
            </div>

            <aside className="lg:col-span-4 rounded-[26px] bg-[#111117]/90 border border-white/12 p-5 sm:p-6 space-y-4 shadow-[0_20px_50px_rgba(0,0,0,0.45)]">
              <div className="flex items-center justify-between">
                <span className="font-mono-tech text-[10px] font-semibold uppercase tracking-[0.18em] text-[#F4EF81]">
                  THEY CALL ME NAM HOANG
                </span>
                <Flame className="w-4 h-4 text-[#E71024]" />
              </div>

              <p className="text-xs sm:text-[13.5px] text-white/75 leading-relaxed">
                {DESIGN_PROFILE.about}
              </p>

              <div className="pt-3 border-t border-white/10 flex flex-wrap gap-1.5">
                {DESIGN_PROFILE.attitudes.map((trait) => (
                  <span
                    key={trait}
                    className="px-2.5 py-1 rounded-full bg-white/[0.06] border border-white/10 font-mono-tech text-[10px] font-semibold tracking-wider text-white/80"
                  >
                    {trait}
                  </span>
                ))}
              </div>
            </aside>
          </div>
        </section>
      </main>

      {/* KINETIC DISCIPLINES MARQUEE (auto-pauses when any modal is open to save GPU) */}
      <div className="relative z-10 my-3 border-y border-white/12 bg-[#111116] text-white py-3.5 overflow-hidden">
        <div
          className={`animate-marquee ${hasAnyModalOpen ? 'marquee-paused' : ''}`}
        >
          {[0, 1].map((dup) => (
            <div key={dup} className="flex items-center gap-8 pr-8">
              {CREATIVE_DISCIPLINES.map((item) => (
                <span
                  key={`${dup}-${item}`}
                  className="inline-flex items-center gap-8 font-syne text-sm sm:text-base font-bold tracking-wider uppercase whitespace-nowrap text-white/85"
                >
                  <span>{item}</span>
                  <span className="text-[#E71024]">✦</span>
                </span>
              ))}
            </div>
          ))}
        </div>
      </div>

      <main className="relative z-10 max-w-6xl mx-auto px-5 sm:px-8 w-full">
        {/* ====================================================================
            2. CURATED DESIGN CASE STUDIES (CONSISTENT 2-COL 16:9 FULL-BLEED)
        ==================================================================== */}
        <section
          id="creative-works"
          className="pt-14 sm:pt-20 pb-16 scroll-mt-24 space-y-8"
        >
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-5">
            <div>
              <p className="font-mono-tech text-xs uppercase tracking-[0.18em] text-[#F4EF81] mb-2">
                01 // SELECTED VISUAL CASE STUDIES
              </p>
              <h2 className="font-syne text-3xl sm:text-5xl font-extrabold tracking-tight uppercase">
                FEATURED WORKS
              </h2>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {DESIGN_FILTER_CATEGORIES.map((cat) => {
                const isActive = selectedCategory === cat.id;
                return (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => setSelectedCategory(cat.id)}
                    className={`px-3.5 py-2 rounded-full font-mono-tech text-[11px] font-semibold tracking-wider uppercase transition-all active:scale-[0.97] cursor-pointer ${
                      isActive
                        ? 'bg-[#F4EF81] text-[#08080A] shadow-[0_6px_20px_rgba(244,239,129,0.28)]'
                        : 'bg-white/[0.06] hover:bg-white/12 text-white/70 border border-white/10'
                    }`}
                  >
                    {cat.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Uniform 2-Column Grid with Identical 16:9 Full-Bleed Preview Cards */}
          <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
            {visibleProjects.map((project, idx) => {
              const allProjectAssets = project.chapters.flatMap(
                (ch) => ch.assets
              );
              const pdfCount = allProjectAssets.filter(
                (a) => a.type === 'pdf'
              ).length;
              const videoCount = allProjectAssets.filter(
                (a) => a.type === 'video'
              ).length;
              const imgCount = allProjectAssets.length - pdfCount - videoCount;
              const badgeParts = [];
              if (imgCount > 0) {
                badgeParts.push(
                  `${imgCount} ${imgCount > 1 ? 'VISUALS' : 'VISUAL'}`
                );
              }
              if (pdfCount > 0) {
                badgeParts.push(`${pdfCount} ${pdfCount > 1 ? 'DECKS' : 'DECK'}`);
              }
              if (videoCount > 0) {
                badgeParts.push(
                  `${videoCount} ${videoCount > 1 ? 'FILMS' : 'FILM'}`
                );
              }
              const assetBadgeText =
                badgeParts.length > 1
                  ? badgeParts.join(' · ')
                  : `${allProjectAssets.length} ASSETS`;
              const gridSpan =
                visibleProjects.length === 1
                  ? 'md:col-span-12'
                  : 'md:col-span-6';

              return (
                <article
                  key={project.id}
                  role="button"
                  tabIndex={0}
                  onMouseEnter={() => handleHoverAccent(project.accent)}
                  onClick={() => setActiveProjectId(project.id)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      setActiveProjectId(project.id);
                    }
                  }}
                  className={`${gridSpan} perf-card group relative rounded-[28px] bg-[#101015] border border-white/12 hover:border-white/35 overflow-hidden flex flex-col justify-between transition-all duration-300 hover:-translate-y-1.5 hover:shadow-[0_28px_70px_rgba(0,0,0,0.75)] cursor-pointer focus:outline-none focus:ring-2 focus:ring-[#F4EF81]`}
                >
                  {/* Uniform 16:9 Full-Bleed Cover Pedestal */}
                  <div className="relative aspect-[16/9] w-full overflow-hidden bg-black">
                    <div className="w-full h-full transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-105">
                      <DesignAssetImage
                        src={project.coverSrc}
                        alt={project.coverLabel}
                        projectId={project.id}
                        accent={project.accent}
                        accentSecondary={project.accentSecondary}
                        fit="cover"
                        bg={project.coverBg}
                        imgClassName={project.coverImgClass || ''}
                      />
                    </div>

                    <div className="absolute top-4 left-4 flex flex-wrap items-center gap-2">
                      <span
                        className="px-2.5 py-1 rounded-full font-mono-tech text-[11px] font-bold text-[#08080A]"
                        style={{ backgroundColor: project.accentSecondary }}
                      >
                        {formatIndex(idx)}
                      </span>
                      {project.orgBadge && (
                        <span className="px-2.5 py-1 rounded-full bg-[#09090E]/82 border border-white/15 font-mono-tech text-[10px] font-semibold text-white">
                          {project.orgBadge}
                        </span>
                      )}
                      <span className="px-2.5 py-1 rounded-full bg-[#09090E]/82 border border-white/15 font-mono-tech text-[10px] text-white/85">
                        {assetBadgeText}
                      </span>
                    </div>

                    <div className="absolute top-4 right-4 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#09090E]/82 border border-white/20 font-mono-tech text-[11px] font-semibold text-white transition-all duration-300 group-hover:bg-white group-hover:text-[#08080A]">
                      <span>OPEN CASE</span>
                      <ArrowUpRight className="w-3.5 h-3.5" />
                    </div>
                  </div>

                  {/* Card Details */}
                  <div className="p-6 flex flex-col justify-between gap-4 flex-1">
                    <div>
                      <div className="flex flex-wrap items-center justify-between gap-2 font-mono-tech text-[11px] text-white/50 mb-2">
                        <span className="truncate">{project.role}</span>
                        <span className="shrink-0">{project.year}</span>
                      </div>

                      <h3 className="font-syne text-xl sm:text-2xl font-extrabold tracking-tight text-white group-hover:text-[#F4EF81] transition-colors">
                        {project.title}
                      </h3>

                      <p className="text-xs font-medium text-white/55 mt-0.5">
                        {project.subtitle}
                      </p>

                      <p className="mt-3 text-xs sm:text-sm text-white/70 leading-relaxed line-clamp-2">
                        {project.summary}
                      </p>
                    </div>

                    <div className="pt-4 border-t border-white/10 flex flex-wrap items-center justify-between gap-3">
                      <div className="flex flex-wrap gap-1.5">
                        {project.deliverables.slice(0, 3).map((tag) => (
                          <span
                            key={tag}
                            className="px-2.5 py-1 rounded-full bg-white/[0.06] text-[10px] font-mono-tech text-white/75"
                          >
                            {tag}
                          </span>
                        ))}
                      </div>

                      <div className="flex items-center -space-x-1">
                        {project.palette.slice(0, 4).map((hex) => (
                          <span
                            key={hex}
                            title={hex}
                            className="w-4 h-4 rounded-full border border-black/80"
                            style={{ backgroundColor: hex }}
                          />
                        ))}
                      </div>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </section>

        {/* ====================================================================
            2A. MOTION & VIDEO PRODUCTION (YOUTUBE ZERO-LAG CINEMA SHOWCASE)
        ==================================================================== */}
        <section
          id="creative-videos"
          className="py-10 sm:py-14 scroll-mt-24 space-y-8"
        >
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="font-mono-tech text-xs uppercase tracking-[0.18em] text-[#F4EF81] mb-2">
                02 // MOTION, RECAPS &amp; STAGE FILMS
              </p>
              <h2 className="font-syne text-2xl sm:text-4xl font-extrabold tracking-tight uppercase">
                VIDEO PRODUCTION
              </h2>
            </div>

            <span className="font-mono-tech text-[11px] text-white/50">
              {CREATIVE_VIDEOS.length}{' '}
              {CREATIVE_VIDEOS.length > 1 ? 'FEATURED FILMS' : 'FEATURED FILM'}{' '}
              · CLICK TO PLAY IN CINEMA VIEW
            </span>
          </div>

          {/* 16:9 Widescreen Films & Event Recaps */}
          {landscapeVideos.length > 0 && (
            <div
              className={`grid grid-cols-1 ${
                landscapeVideos.length > 1 ? 'md:grid-cols-2' : ''
              } gap-6`}
            >
              {landscapeVideos.map((video, idx) => (
                <DesignVideoCard
                  key={video.id}
                  video={video}
                  indexLabel={formatIndex(idx)}
                  onHover={handleHoverAccent}
                  onPlay={() => openVideoById(video.id)}
                />
              ))}
            </div>
          )}

          {/* 9:16 Vertical Shorts & Reels (Renders automatically when vertical clips are added) */}
          {verticalVideos.length > 0 && (
            <div className="space-y-4 pt-2">
              <p className="font-mono-tech text-[11px] uppercase tracking-[0.18em] text-white/50">
                SHORT-FORM &amp; VERTICAL REELS (9:16)
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                {verticalVideos.map((video, idx) => (
                  <DesignVideoCard
                    key={video.id}
                    video={video}
                    indexLabel={formatIndex(landscapeVideos.length + idx)}
                    onHover={handleHoverAccent}
                    onPlay={() => openVideoById(video.id)}
                    compact
                  />
                ))}
              </div>
            </div>
          )}
        </section>

        {/* ====================================================================
            2B. OTHER PROJECTS & SELECTED SINGLES (EXTENSIBLE ARCHIVE)
        ==================================================================== */}
        <section
          id="creative-other"
          className="py-10 sm:py-14 scroll-mt-24 space-y-6"
        >
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="font-mono-tech text-xs uppercase tracking-[0.18em] text-[#F4EF81] mb-2">
                03 // STANDALONE VISUALS &amp; SELECTED SINGLES
              </p>
              <h2 className="font-syne text-2xl sm:text-4xl font-extrabold tracking-tight uppercase">
                OTHER PROJECTS
              </h2>
            </div>

            <span className="font-mono-tech text-[11px] text-white/50">
              {OTHER_CREATIVE_PROJECTS.length}{' '}
              {OTHER_CREATIVE_PROJECTS.length > 1 ? 'ARCHIVED ITEMS' : 'ARCHIVED ITEM'}{' '}
              · CLICK TO INSPECT
            </span>
          </div>

          <div
            className={`grid grid-cols-1 ${
              OTHER_CREATIVE_PROJECTS.length > 1 ? 'md:grid-cols-2' : ''
            } gap-6`}
          >
            {OTHER_CREATIVE_PROJECTS.map((item, idx) => {
              const isSingle = OTHER_CREATIVE_PROJECTS.length === 1;

              const handleOpenOther = () => {
                if (item.type === 'pdf') {
                  setOtherPdfState({ asset: item, initialPage: 1 });
                } else {
                  const imgIdx = otherImageAssets.findIndex(
                    (a) => a.id === item.id
                  );
                  if (imgIdx >= 0) setOtherLightboxIndex(imgIdx);
                }
              };

              return (
                <article
                  key={item.id}
                  role="button"
                  tabIndex={0}
                  onMouseEnter={() => handleHoverAccent(item.accent)}
                  onClick={handleOpenOther}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      handleOpenOther();
                    }
                  }}
                  className={`perf-card group relative rounded-[28px] bg-[#101015] border border-white/12 hover:border-white/35 overflow-hidden transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_24px_64px_rgba(0,0,0,0.7)] cursor-pointer focus:outline-none focus:ring-2 focus:ring-[#F4EF81] ${
                    isSingle
                      ? 'grid grid-cols-1 lg:grid-cols-12 items-stretch'
                      : 'flex flex-col justify-between'
                  }`}
                >
                  {/* Preview Visual */}
                  <div
                    className={`relative overflow-hidden bg-black ${
                      isSingle
                        ? 'lg:col-span-7 aspect-[16/9] lg:aspect-auto lg:min-h-[280px]'
                        : 'aspect-[16/9] w-full'
                    }`}
                  >
                    <div className="w-full h-full transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-105">
                      <DesignAssetImage
                        src={item.src}
                        alt={item.title}
                        projectId={item.id}
                        accent={item.accent}
                        accentSecondary={item.accentSecondary}
                        fit={item.fit || 'cover'}
                        bg={item.bg || '#0A0A0F'}
                      />
                    </div>

                    <div className="absolute top-4 left-4 flex flex-wrap items-center gap-2">
                      <span
                        className="px-2.5 py-1 rounded-full font-mono-tech text-[11px] font-bold text-[#08080A]"
                        style={{ backgroundColor: item.accentSecondary }}
                      >
                        {formatIndex(idx)}
                      </span>
                      <span className="px-2.5 py-1 rounded-full bg-[#09090E]/82 border border-white/15 font-mono-tech text-[10px] font-semibold text-white">
                        {item.orgBadge}
                      </span>
                    </div>

                    <div className="absolute top-4 right-4 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#09090E]/82 border border-white/20 font-mono-tech text-[11px] font-semibold text-white transition-all duration-300 group-hover:bg-white group-hover:text-[#08080A]">
                      <Maximize2 className="w-3.5 h-3.5" />
                      <span>{item.type === 'pdf' ? 'OPEN PDF' : 'INSPECT'}</span>
                    </div>
                  </div>

                  {/* Metadata Side / Bottom */}
                  <div
                    className={`p-6 sm:p-7 flex flex-col justify-between gap-4 ${
                      isSingle ? 'lg:col-span-5' : 'flex-1'
                    }`}
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2 font-mono-tech text-[11px] text-white/50 mb-2">
                        <span>{item.category}</span>
                        <span>{item.year}</span>
                      </div>

                      <h3 className="font-syne text-xl sm:text-2xl font-extrabold tracking-tight text-white group-hover:text-[#F4EF81] transition-colors">
                        {item.title}
                      </h3>

                      <p className="text-xs font-medium text-white/55 mt-1">
                        {item.subtitle}
                      </p>

                      <p className="mt-3 text-xs sm:text-sm text-white/70 leading-relaxed">
                        {item.caption}
                      </p>
                    </div>

                    {item.deliverables?.length > 0 && (
                      <div className="pt-4 border-t border-white/10 flex flex-wrap gap-1.5">
                        {item.deliverables.map((tag) => (
                          <span
                            key={tag}
                            className="px-2.5 py-1 rounded-full bg-white/[0.06] text-[10px] font-mono-tech text-white/75"
                          >
                            {tag}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        </section>

        {/* ====================================================================
            3. CREATIVE TOOLKIT & CRAFT STACK
        ==================================================================== */}
        <section id="creative-craft" className="py-12 sm:py-16 scroll-mt-24">
          <div className="rounded-[30px] bg-[#101016] border border-white/12 p-6 sm:p-9 space-y-7">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div className="flex items-center gap-3">
                <span className="w-10 h-10 rounded-2xl bg-[#E71024]/15 text-[#F4EF81] flex items-center justify-center border border-white/10">
                  <Palette className="w-5 h-5" />
                </span>
                <div>
                  <p className="font-mono-tech text-[11px] uppercase tracking-[0.16em] text-[#F4EF81]">
                    04 // TOOLS &amp; PRODUCTION STACK
                  </p>
                  <h3 className="font-syne text-xl sm:text-2xl font-bold tracking-tight">
                    HOW THESE WORLDS GET BUILT
                  </h3>
                </div>
              </div>

              <p className="font-mono-tech text-[11px] text-white/50">
                FROM VECTOR KEY VISUALS TO PRINT POSM &amp; MOTION
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
              {DESIGN_PROFILE.tools.map((tool) => (
                <div
                  key={tool.code}
                  className="rounded-2xl bg-white/[0.03] hover:bg-white/[0.06] border border-white/10 p-5 flex flex-col justify-between gap-4 transition-colors"
                >
                  <div className="flex items-center justify-between">
                    <span
                      className="w-11 h-11 rounded-xl flex items-center justify-center font-syne text-lg font-extrabold text-[#08080A]"
                      style={{ backgroundColor: tool.accent }}
                    >
                      {tool.code}
                    </span>
                    <span className="font-mono-tech text-[10px] uppercase tracking-wider text-white/40">
                      PRIMARY
                    </span>
                  </div>

                  <div>
                    <h4 className="font-syne text-base font-bold text-white">
                      {tool.name}
                    </h4>
                    <p className="mt-1 text-xs text-white/60 leading-relaxed">
                      {tool.role}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ====================================================================
            4. STUDIO CONTACT FOOTER
        ==================================================================== */}
        <footer id="creative-contact" className="pt-6 pb-16 scroll-mt-24">
          <div className="rounded-[32px] bg-gradient-to-br from-[#14141B] via-[#0E0E14] to-[#09090D] border border-white/15 p-7 sm:p-12 overflow-hidden relative">
            <div className="relative z-10 flex flex-col lg:flex-row lg:items-end justify-between gap-8">
              <div>
                <p className="font-mono-tech text-xs uppercase tracking-[0.2em] text-[#F4EF81] mb-3">
                  05 // LET&apos;S COLLABORATE
                </p>
                <h2 className="font-syne text-3xl sm:text-5xl font-extrabold tracking-tight uppercase leading-[1.02]">
                  IDEAS THAT ARE
                  <span className="block text-stroke-white">
                    ANYTHING BUT BORING.
                  </span>
                </h2>
              </div>

              <div className="flex flex-col sm:flex-row flex-wrap gap-3">
                <button
                  type="button"
                  onClick={() =>
                    onCopy(PROFILE.contact.email, 'Email', 'creative-email')
                  }
                  className="inline-flex items-center justify-center gap-2.5 px-5 py-3.5 rounded-full bg-[#F4EF81] hover:bg-[#FAF6A2] active:scale-[0.98] text-[#08080A] font-mono-tech text-xs font-bold transition-all cursor-pointer"
                >
                  <Mail className="w-4 h-4" />
                  <span>{PROFILE.contact.email}</span>
                  {copiedKey === 'creative-email' ? (
                    <Check className="w-3.5 h-3.5" />
                  ) : (
                    <Copy className="w-3.5 h-3.5 opacity-70" />
                  )}
                </button>

                <button
                  type="button"
                  disabled={isSwitching}
                  onClick={onSwitchMode}
                  className="inline-flex items-center justify-center gap-2 px-5 py-3.5 rounded-full bg-white/10 hover:bg-white/20 border border-white/20 text-white font-mono-tech text-xs font-bold tracking-wider uppercase transition-all cursor-pointer"
                >
                  <span>SWITCH TO BUSINESS</span>
                  <ArrowRight className="w-4 h-4 text-[#F4EF81]" />
                </button>
              </div>
            </div>

            <div className="mt-10 pt-6 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-2 font-mono-tech text-[11px] text-white/45">
              <span>
                &copy; {new Date().getFullYear()} {PROFILE.upperName} // DESIGN
                ARCHIVE
              </span>
              <span>HANOI, VIETNAM · {PROFILE.contact.linkedinLabel}</span>
            </div>
          </div>
        </footer>
      </main>
      </div>

      <CreativeProjectModal
        project={activeProject}
        projectIndex={activeProjectIndex >= 0 ? activeProjectIndex : 0}
        totalProjects={visibleProjects.length}
        onClose={() => setActiveProjectId(null)}
        onNavigateProject={handleNavigateProject}
        onCopyColor={(hex) => onCopy(hex, `Color ${hex}`, hex)}
      />

      <DesignLightbox
        assets={otherImageAssets}
        currentIndex={otherLightboxIndex}
        project={{
          id: 'other-projects',
          title: 'OTHER PROJECTS',
          accent: '#EE0033',
          accentSecondary: '#FDA4AF',
        }}
        onClose={() => setOtherLightboxIndex(null)}
        onNavigate={navigateOtherLightbox}
      />

      <PdfDocumentModal
        docState={otherPdfState}
        project={{
          id: 'other-projects',
          title: 'OTHER PROJECTS',
          accent: '#EE0033',
          accentSecondary: '#FDA4AF',
        }}
        onClose={() => setOtherPdfState(null)}
      />

      <VideoCinemaModal
        videos={CREATIVE_VIDEOS}
        currentIndex={activeVideoIndex}
        contextLabel="VIDEO PRODUCTION"
        onClose={() => setActiveVideoIndex(null)}
        onNavigate={navigateCreativeVideo}
      />
    </div>
  );
};

// ============================================================================
// 6. MAIN APPLICATION (ORIGINAL BUSINESS MINIMAL + MODE 2 DESIGN)
// ============================================================================

export default function App() {
  const [portfolioMode, setPortfolioMode] = useState('business'); // 'business' | 'creative'
  const [switchTransition, setSwitchTransition] = useState(null);
  const transitionTimersRef = useRef([]);

  const [hoveredIndex, setHoveredIndex] = useState(null);
  const [modalExpId, setModalExpId] = useState(null);
  const [cvOpen, setCvOpen] = useState(false);
  const [copiedKey, setCopiedKey] = useState('');
  const [toast, setToast] = useState('');

  // Search & Read-Only Competency Filter State
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedTagIds, setSelectedTagIds] = useState([]);
  const [matchMode, setMatchMode] = useState('any'); // 'any' | 'all'

  // Keep <html> and <body> background matched to active mode to eliminate bottom white strip
  useEffect(() => {
    const bg = portfolioMode === 'creative' ? '#08080A' : '#F5F5F7';
    document.documentElement.style.backgroundColor = bg;
    document.body.style.backgroundColor = bg;
  }, [portfolioMode]);

  const scrollToSection = useCallback((id) => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }, []);

  const handleCopy = useCallback((value, label, key) => {
    const triggerToast = () => {
      setCopiedKey(key);
      setToast(`${label} copied to clipboard`);
      setTimeout(() => setCopiedKey(''), 1800);
      setTimeout(() => setToast(''), 2200);
    };

    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(value).then(triggerToast).catch(triggerToast);
    } else {
      triggerToast();
    }
  }, []);

  const toggleSelectTag = (tagId) => {
    setSelectedTagIds((prev) =>
      prev.includes(tagId)
        ? prev.filter((id) => id !== tagId)
        : [...prev, tagId]
    );
  };

  // Filter experiences by keyword search AND selected competency tags
  const filteredExperiences = useMemo(() => {
    const normalizedQuery = normalizeText(searchQuery);
    const activeTags = COMPETENCY_TAGS.filter((t) =>
      selectedTagIds.includes(t.id)
    );

    return EXPERIENCES.filter((exp) => {
      if (activeTags.length > 0) {
        const tagPass =
          matchMode === 'all'
            ? activeTags.every((t) => t.roleIds.includes(exp.id))
            : activeTags.some((t) => t.roleIds.includes(exp.id));
        if (!tagPass) return false;
      }

      if (!normalizedQuery) return true;

      const linkedTagLabels = COMPETENCY_TAGS.filter((t) =>
        t.roleIds.includes(exp.id)
      ).map((t) => t.label);

      const searchableCorpus = normalizeText(
        [
          exp.company,
          exp.subUnit,
          exp.role,
          exp.period,
          exp.previewSummary,
          ...exp.channels,
          ...exp.highlights,
          exp.whoIWorkFor.organization,
          exp.whoIWorkFor.sector,
          exp.whoIWorkFor.context,
          exp.whatIDid.overview,
          ...exp.whatIDid.responsibilities.map(
            (r) => `${r.title} ${r.detail}`
          ),
          ...exp.whatIDid.deliverables,
          exp.whatIsMyImpact.qualitative,
          ...linkedTagLabels,
        ].join(' ')
      );

      return searchableCorpus.includes(normalizedQuery);
    });
  }, [searchQuery, selectedTagIds, matchMode]);

  const activeModalList =
    filteredExperiences.length > 0 ? filteredExperiences : EXPERIENCES;

  const modalIndex = activeModalList.findIndex((e) => e.id === modalExpId);
  const modalExperience = modalIndex >= 0 ? activeModalList[modalIndex] : null;

  const handleModalNavigate = useCallback(
    (delta) => {
      if (activeModalList.length <= 1) return;
      setModalExpId((prevId) => {
        const currentIdx = activeModalList.findIndex((e) => e.id === prevId);
        if (currentIdx === -1) return activeModalList[0]?.id ?? null;
        const nextIdx =
          (currentIdx + delta + activeModalList.length) %
          activeModalList.length;
        return activeModalList[nextIdx].id;
      });
    },
    [activeModalList]
  );

  const handleSwitchMode = useCallback(
    (e) => {
      if (switchTransition) return;

      let originX = window.innerWidth / 2;
      let originY = 44;
      if (e && e.currentTarget) {
        const rect = e.currentTarget.getBoundingClientRect();
        originX = rect.left + rect.width / 2;
        originY = rect.top + rect.height / 2;
      }

      const targetMode = portfolioMode === 'business' ? 'creative' : 'business';
      setModalExpId(null);
      setCvOpen(false);
      setHoveredIndex(null);

      transitionTimersRef.current.forEach((id) => clearTimeout(id));
      transitionTimersRef.current = [];

      setSwitchTransition({
        targetMode,
        originX,
        originY,
        phase: 'in',
      });

      const swapTimer = setTimeout(() => {
        setPortfolioMode(targetMode);
        window.scrollTo({ top: 0, behavior: 'auto' });
      }, 500);

      const revealTimer = setTimeout(() => {
        setSwitchTransition((prev) =>
          prev ? { ...prev, phase: 'out' } : null
        );
      }, 590);

      const cleanupTimer = setTimeout(() => {
        setSwitchTransition(null);
      }, 1080);

      transitionTimersRef.current = [swapTimer, revealTimer, cleanupTimer];
    },
    [portfolioMode, switchTransition]
  );

  useEffect(() => {
    return () => {
      transitionTimersRef.current.forEach((id) => clearTimeout(id));
    };
  }, []);

  const hasActiveFilters =
    searchQuery.trim().length > 0 || selectedTagIds.length > 0;

  return (
    <>
      <AppleStyleSystem />

      {portfolioMode === 'creative' ? (
        <CreativePortfolioView
          onSwitchMode={handleSwitchMode}
          isSwitching={Boolean(switchTransition)}
          onOpenResume={() => setCvOpen(true)}
          onCopy={handleCopy}
          copiedKey={copiedKey}
        />
      ) : (
        <div
          id="top"
          className="relative min-h-screen bg-[#F5F5F7] text-[#1D1D1F] selection:bg-[#4F46E5] selection:text-white overflow-x-clip flex flex-col justify-between"
        >
          <div className="animate-mode-in flex-1 flex flex-col justify-between">
          {/* Subtle Pastel Blue / Indigo Ambient Radial Glow Behind Frosted Surfaces */}
          <div
            aria-hidden="true"
            className="pointer-events-none fixed inset-x-0 top-0 h-[560px] opacity-70"
            style={{
              background:
                'radial-gradient(ellipse 65% 50% at 75% 12%, rgba(99, 102, 241, 0.14) 0%, rgba(56, 189, 248, 0.08) 45%, transparent 75%)',
            }}
          />

          {/* ====================================================================
              1. FLOATING LIQUID GLASS NAVBAR
          ==================================================================== */}
          <header className="sticky top-4 z-40 px-4 flex justify-center pointer-events-none">
            <div className="pointer-events-auto inline-flex items-center justify-between gap-2.5 sm:gap-6 px-3 sm:px-4 py-2 rounded-full apple-glass max-w-full">
              <button
                type="button"
                onClick={() => scrollToSection('top')}
                className="flex items-center gap-2.5 pl-1 shrink-0 cursor-pointer"
              >
                <span className="w-7 h-7 rounded-full bg-[#1D1D1F] text-white text-[11px] font-semibold flex items-center justify-center tracking-tight">
                  {PROFILE.initials}
                </span>
                <span className="text-xs sm:text-[13px] font-semibold tracking-tight text-[#1D1D1F] hidden sm:inline">
                  {PROFILE.name}
                </span>
              </button>

              <nav className="flex items-center gap-3 sm:gap-5 text-[11px] sm:text-[13px] font-medium text-[#6E6E73]">
                <button
                  type="button"
                  onClick={() => scrollToSection('work')}
                  className="hover:text-[#1D1D1F] transition-colors cursor-pointer"
                >
                  Experience
                </button>
                <button
                  type="button"
                  onClick={() => scrollToSection('education')}
                  className="hover:text-[#1D1D1F] transition-colors cursor-pointer"
                >
                  Education
                </button>
                <button
                  type="button"
                  onClick={() => scrollToSection('contact')}
                  className="hover:text-[#1D1D1F] transition-colors cursor-pointer"
                >
                  Contact
                </button>
              </nav>

              <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
                <button
                  type="button"
                  disabled={Boolean(switchTransition)}
                  onClick={handleSwitchMode}
                  title="Switch to Energetic Design Portfolio"
                  className="switch-sheen group relative overflow-hidden inline-flex items-center gap-1.5 px-3 sm:px-3.5 py-1.5 rounded-full bg-gradient-to-r from-[#4F46E5] via-[#6366F1] to-[#0EA5E9] hover:brightness-110 active:scale-[0.96] text-white text-[11px] sm:text-xs font-semibold tracking-wide shadow-[0_6px_18px_rgba(79,70,229,0.32)] transition-all cursor-pointer"
                >
                  <Zap className="w-3.5 h-3.5 fill-current transition-transform duration-300 group-hover:rotate-12 group-hover:scale-110" />
                  <span>SWITCH</span>
                </button>

                <button
                  type="button"
                  onClick={() => setCvOpen(true)}
                  aria-label="Preview and Download PDF Resume"
                  className="inline-flex items-center gap-1.5 px-3 sm:px-3.5 py-1.5 rounded-full bg-[#1D1D1F] hover:bg-[#333336] active:scale-[0.97] text-white text-xs font-medium shadow-[0_4px_12px_rgba(0,0,0,0.12)] transition-all duration-150 cursor-pointer shrink-0"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">Resume</span>
                </button>
              </div>
            </div>
          </header>

          <main className="relative z-10 max-w-6xl mx-auto px-5 sm:px-8 w-full">
            {/* ====================================================================
                2. MINIMAL APPLE HERO SECTION
            ==================================================================== */}
            <section className="pt-16 sm:pt-24 pb-12 sm:pb-16">
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full apple-glass text-xs font-medium text-[#424245] mb-6">
                <span className="w-2 h-2 rounded-full bg-emerald-500" />
                <span>{PROFILE.title}</span>
              </div>

              <h1 className="text-4xl sm:text-6xl md:text-[64px] font-bold tracking-[-0.03em] leading-[1.06] text-[#1D1D1F] max-w-4xl">
                {PROFILE.name}.
                <span className="block text-[#6E6E73] font-semibold mt-1">
                  Integrated marketing, campaigns &amp; brand communications.
                </span>
              </h1>

              <p className="mt-6 text-sm sm:text-base text-[#515154] leading-relaxed max-w-2xl">
                {PROFILE.summary}
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={() => scrollToSection('work')}
                  className="group inline-flex items-center gap-2 px-5 py-3 rounded-full bg-[#1D1D1F] hover:bg-[#333336] active:scale-[0.98] text-white text-xs sm:text-sm font-medium shadow-[0_8px_24px_rgba(0,0,0,0.14)] transition-all cursor-pointer"
                >
                  <span>Explore Work Experience</span>
                  <ArrowDown className="w-4 h-4 transition-transform duration-200 group-hover:translate-y-0.5" />
                </button>

                <button
                  type="button"
                  onClick={() => scrollToSection('contact')}
                  className="inline-flex items-center gap-2 px-5 py-3 rounded-full apple-glass hover:bg-white active:scale-[0.98] text-[#1D1D1F] text-xs sm:text-sm font-medium transition-all cursor-pointer"
                >
                  <span>Contact</span>
                </button>
              </div>
            </section>

            {/* ====================================================================
                3. CORE COMPETENCIES + SEARCH BAR + WORK EXPERIENCE
            ==================================================================== */}
            <section id="work" className="py-10 sm:py-14 scroll-mt-24 space-y-6">
              <div className="flex flex-wrap items-end justify-between gap-4">
                <div>
                  <p className="font-mono-tech text-[11px] font-semibold uppercase tracking-[0.16em] text-[#4F46E5] mb-1.5">
                    Selected Track Record
                  </p>
                  <h2 className="text-2xl sm:text-4xl font-bold tracking-tight text-[#1D1D1F]">
                    Work Experience
                  </h2>
                </div>
                <p className="text-xs text-[#6E6E73]">
                  Hover a card to preview · Click for full 3-part breakdown
                </p>
              </div>

              {/* CORE COMPETENCIES, KEYWORD SEARCH & READ-ONLY FILTER TAGS */}
              <div className="rounded-[26px] apple-glass-card p-5 sm:p-6 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-semibold uppercase tracking-[0.12em] text-[#424245]">
                      Core Competencies &amp; Filter
                    </span>
                    <span className="px-2 py-0.5 rounded-full bg-black/[0.05] text-[11px] font-mono-tech text-[#515154]">
                      {filteredExperiences.length} / {EXPERIENCES.length} roles
                    </span>
                  </div>

                  {selectedTagIds.length > 1 && (
                    <div className="inline-flex items-center rounded-full bg-black/[0.05] p-0.5 text-[11px] font-medium">
                      <button
                        type="button"
                        onClick={() => setMatchMode('any')}
                        className={`px-2.5 py-1 rounded-full transition-colors cursor-pointer ${
                          matchMode === 'any'
                            ? 'bg-white text-[#1D1D1F] shadow-sm'
                            : 'text-[#6E6E73]'
                        }`}
                      >
                        Match Any
                      </button>
                      <button
                        type="button"
                        onClick={() => setMatchMode('all')}
                        className={`px-2.5 py-1 rounded-full transition-colors cursor-pointer ${
                          matchMode === 'all'
                            ? 'bg-white text-[#1D1D1F] shadow-sm'
                            : 'text-[#6E6E73]'
                        }`}
                      >
                        Match All
                      </button>
                    </div>
                  )}
                </div>

                {/* Keyword Search Input */}
                <div className="relative">
                  <Search className="w-4 h-4 text-[#6E6E73] absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search keywords across roles (e.g., Viettel, campus, YouTube, Zalo, video, event...)"
                    className="w-full pl-11 pr-10 py-3 rounded-2xl bg-white/90 border border-black/[0.08] focus:border-[#4F46E5] focus:ring-2 focus:ring-[#4F46E5]/15 outline-none text-xs sm:text-sm text-[#1D1D1F] placeholder:text-[#86868B] transition-all"
                  />
                  {searchQuery && (
                    <button
                      type="button"
                      onClick={() => setSearchQuery('')}
                      aria-label="Clear search"
                      className="absolute right-3 top-1/2 -translate-y-1/2 w-6 h-6 rounded-full bg-black/[0.06] hover:bg-black/[0.12] flex items-center justify-center text-[#515154] cursor-pointer"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>

                {/* Suggested / Selectable Competency Tag Pills */}
                <div className="flex flex-wrap items-center gap-2">
                  {COMPETENCY_TAGS.map((tag) => {
                    const isSelected = selectedTagIds.includes(tag.id);
                    return (
                      <button
                        key={tag.id}
                        type="button"
                        onClick={() => toggleSelectTag(tag.id)}
                        className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-medium transition-all active:scale-[0.98] cursor-pointer ${
                          isSelected
                            ? 'bg-[#4F46E5] text-white shadow-[0_6px_16px_rgba(79,70,229,0.28)]'
                            : 'bg-white/90 hover:bg-white text-[#424245] border border-black/[0.08]'
                        }`}
                      >
                        <span>{tag.label}</span>
                        <span
                          className={`px-1.5 py-0.2 rounded-full text-[10px] font-mono-tech ${
                            isSelected
                              ? 'bg-white/20 text-white'
                              : 'bg-black/[0.05] text-[#6E6E73]'
                          }`}
                        >
                          {tag.roleIds.length}
                        </span>
                      </button>
                    );
                  })}

                  {hasActiveFilters && (
                    <button
                      type="button"
                      onClick={() => {
                        setSearchQuery('');
                        setSelectedTagIds([]);
                      }}
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full text-xs font-medium text-[#6E6E73] hover:text-[#1D1D1F] transition-colors cursor-pointer"
                    >
                      <X className="w-3.5 h-3.5" />
                      <span>Clear filters</span>
                    </button>
                  )}
                </div>
              </div>

              {/* DYNAMIC HOVER-EXPANDING EXPERIENCE CARDS (AUTO RE-NUMBERED 01, 02...) */}
              {filteredExperiences.length > 0 ? (
                <div className="flex flex-col lg:flex-row gap-4 sm:gap-5 items-stretch">
                  {filteredExperiences.map((exp, idx) => {
                    const matchedTags = COMPETENCY_TAGS.filter(
                      (t) =>
                        selectedTagIds.includes(t.id) &&
                        t.roleIds.includes(exp.id)
                    );
                    const isSingleResult = filteredExperiences.length === 1;
                    const isExpanded = hoveredIndex === idx;
                    const isCompressed =
                      hoveredIndex !== null && hoveredIndex !== idx;

                    return (
                      <ExperienceCard
                        key={exp.id}
                        exp={exp}
                        displayNumber={formatIndex(idx)}
                        isExpanded={isExpanded}
                        isCompressed={isCompressed}
                        isSingleResult={isSingleResult}
                        matchedTags={matchedTags}
                        onMouseEnter={() => setHoveredIndex(idx)}
                        onMouseLeave={() => setHoveredIndex(null)}
                        onOpen={() => setModalExpId(exp.id)}
                      />
                    );
                  })}
                </div>
              ) : (
                <div className="rounded-[28px] apple-glass-card p-10 text-center space-y-3">
                  <p className="text-base font-semibold text-[#1D1D1F]">
                    No matching work experience found
                  </p>
                  <p className="text-xs sm:text-sm text-[#6E6E73]">
                    Try another keyword or clear your selected competency tags.
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setSearchQuery('');
                      setSelectedTagIds([]);
                    }}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#1D1D1F] text-white text-xs font-medium cursor-pointer"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>Show All Roles</span>
                  </button>
                </div>
              )}
            </section>

            {/* ====================================================================
                4. EDUCATION & CREDENTIALS
            ==================================================================== */}
            <section id="education" className="py-12 sm:py-16 scroll-mt-24">
              <div className="mb-7">
                <p className="font-mono-tech text-[11px] font-semibold uppercase tracking-[0.16em] text-[#4F46E5] mb-1.5">
                  Academic Foundation
                </p>
                <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#1D1D1F]">
                  Education &amp; Credentials
                </h2>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-12 gap-4 sm:gap-5">
                {PROFILE.education.map((edu) => (
                  <div
                    key={edu.school}
                    className="md:col-span-5 rounded-[26px] apple-glass-card p-6 flex flex-col justify-between gap-4"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="w-10 h-10 rounded-2xl bg-indigo-50 text-[#4F46E5] flex items-center justify-center shrink-0">
                        <GraduationCap className="w-5 h-5" />
                      </div>
                      <span className="text-xs font-medium text-[#6E6E73]">
                        {edu.period}
                      </span>
                    </div>

                    <div>
                      <h3 className="text-base sm:text-lg font-semibold text-[#1D1D1F]">
                        {edu.school}
                      </h3>
                      <p className="text-sm text-[#424245] mt-0.5">
                        {edu.degree}
                      </p>
                      <p className="text-xs text-[#6E6E73] mt-1">{edu.note}</p>
                    </div>

                    <div className="pt-3 border-t border-black/[0.06] flex items-center justify-between">
                      <span className="text-xs font-medium text-[#6E6E73]">
                        {edu.scoreLabel}
                      </span>
                      <span className="font-mono-tech text-sm font-bold text-[#1D1D1F]">
                        {edu.scoreValue}
                      </span>
                    </div>
                  </div>
                ))}

                <div className="md:col-span-2 rounded-[26px] bg-[#161619] text-white p-6 flex flex-col justify-between gap-4 shadow-[0_14px_34px_rgba(15,23,42,0.16)]">
                  <div className="w-10 h-10 rounded-2xl bg-white/10 text-indigo-300 flex items-center justify-center">
                    <Award className="w-5 h-5" />
                  </div>
                  <div>
                    <p className="text-[11px] uppercase tracking-wider text-white/60">
                      Language
                    </p>
                    <p className="font-mono-tech text-2xl font-bold mt-1">
                      IELTS 8.0
                    </p>
                  </div>
                </div>
              </div>
            </section>

            {/* ====================================================================
                5. CLEAN CONTACT FOOTER
            ==================================================================== */}
            <footer id="contact" className="pt-8 pb-20 scroll-mt-24">
              <div className="rounded-[30px] apple-glass-card p-7 sm:p-10">
                <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
                  <div>
                    <p className="font-mono-tech text-[11px] font-semibold uppercase tracking-[0.16em] text-[#4F46E5] mb-2">
                      Get in Touch
                    </p>
                    <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#1D1D1F]">
                      Open to meaningful marketing &amp; brand opportunities.
                    </h2>
                    <p className="mt-2 inline-flex items-center gap-1.5 text-xs sm:text-sm text-[#6E6E73]">
                      <MapPin className="w-4 h-4" />
                      <span>{PROFILE.contact.address}</span>
                    </p>
                  </div>

                  <div className="flex flex-col sm:flex-row flex-wrap gap-3">
                    <button
                      type="button"
                      onClick={() =>
                        handleCopy(PROFILE.contact.email, 'Email', 'email')
                      }
                      className="inline-flex items-center justify-center gap-2.5 px-5 py-3 rounded-2xl bg-[#1D1D1F] hover:bg-[#333336] active:scale-[0.98] text-white text-xs sm:text-sm font-medium transition-all cursor-pointer"
                    >
                      <Mail className="w-4 h-4 text-white/80" />
                      <span>{PROFILE.contact.email}</span>
                      {copiedKey === 'email' ? (
                        <Check className="w-4 h-4 text-emerald-400" />
                      ) : (
                        <Copy className="w-3.5 h-3.5 text-white/60" />
                      )}
                    </button>

                    <button
                      type="button"
                      onClick={() =>
                        handleCopy(PROFILE.contact.phone, 'Phone', 'phone')
                      }
                      className="inline-flex items-center justify-center gap-2.5 px-5 py-3 rounded-2xl bg-white hover:bg-[#FAFAFC] active:scale-[0.98] border border-black/[0.09] text-[#1D1D1F] text-xs sm:text-sm font-medium transition-all cursor-pointer"
                    >
                      <Phone className="w-4 h-4 text-[#6E6E73]" />
                      <span>{PROFILE.contact.phone}</span>
                      {copiedKey === 'phone' ? (
                        <Check className="w-4 h-4 text-emerald-600" />
                      ) : (
                        <Copy className="w-3.5 h-3.5 text-[#86868B]" />
                      )}
                    </button>
                  </div>
                </div>

                <div className="mt-8 pt-6 border-t border-black/[0.06] flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-[#86868B]">
                  <span>
                    &copy; {new Date().getFullYear()} {PROFILE.name}
                  </span>
                  <span>Designed for clarity &amp; speed</span>
                </div>
              </div>
            </footer>
          </main>
          </div>
        </div>
      )}

      {/* Case Study Sheet Modal (Outside animated wrapper so fixed stays viewport-centered) */}
      <CaseStudyModal
        experience={modalExperience}
        currentIndex={modalIndex >= 0 ? modalIndex : 0}
        total={activeModalList.length}
        onClose={() => setModalExpId(null)}
        onNavigate={handleModalNavigate}
      />

      {/* Printable Resume Modal (Shared across both modes) */}
      <ResumePreviewModal
        isOpen={cvOpen}
        onClose={() => setCvOpen(false)}
        tags={COMPETENCY_TAGS}
        onNotify={(msg) => {
          setToast(msg);
          setTimeout(() => setToast(''), 2400);
        }}
      />

      {/* Copy Toast Feedback (Shared across both modes) */}
      {toast && (
        <div className="fixed bottom-6 left-1/2 z-[60] px-4 py-2.5 rounded-full bg-[#1D1D1F]/90 backdrop-blur-xl text-white text-xs font-medium shadow-xl flex items-center gap-2 animate-toast">
          <Check className="w-3.5 h-3.5 text-emerald-400" />
          <span>{toast}</span>
        </div>
      )}

      {/* Fullscreen Kinetic Radial Portal Transition Overlay */}
      <SwitchPortalOverlay transition={switchTransition} />
    </>
  );
}