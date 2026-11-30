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
// 1. DATA LAYER (SINGLE SOURCE OF TRUTH — EDIT HERE WITHOUT TOUCHING UI CODE)
// ============================================================================

const PROFILE = {
  name: 'Lê Hoàng Nam',
  upperName: 'LÊ HOÀNG NAM',
  initials: 'LN',
  logoUrl: '/logo.svg',
  title: 'Digital Marketing & Recruitment Marketing',
  location: 'Ngõ Trạm, Hoàn Kiếm, Hà Nội',
  // Đã liên kết trực tiếp với file public/Resume_HoangNamLe.pdf trên máy bạn.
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

// Core Work Experiences strictly from CV (no unrequested job-interest grouping)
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
// 1B. REAL DESIGN PORTFOLIO DATA - NAM HOANG (CURATED ARCHIVE)
// 100% English copy for clean Syne typography, factual scope, zero em-dashes.
// ============================================================================

const DESIGN_PROFILE = {
  studioTag: 'Nam Hoang · 24-26',
  philosophyLine1: 'Creative but intentional.',
  philosophyLine2: 'Playful but professional.',
  about:
    "I'm Nam, a Digital Marketing student at FTU. Curious by nature, creative by habit, and always up for ideas that are anything but boring.",
  attitudes: ['Commitment', 'Open-mindedness', 'Adaptability'],
  tools: [
    {
      code: 'Ai',
      name: 'Illustrator',
      role: 'Vector key visuals, custom type, and print layouts',
      accent: '#FF9A00',
    },
    {
      code: 'Ps',
      name: 'Photoshop',
      role: 'Photo compositing, lighting polish, and mockups',
      accent: '#31A8FF',
    },
    {
      code: 'Ae',
      name: 'After Effects',
      role: 'Motion graphics, social edits, and event recaps',
      accent: '#9999FF',
    },
    {
      code: '3D',
      name: 'Blender',
      role: 'Experimental 3D visuals and spatial graphics',
      accent: '#F5792A',
    },
  ],
};

const DESIGN_FILTER_CATEGORIES = [
  { id: 'all', label: 'All works' },
  { id: 'branding-kv', label: 'Branding & KV' },
  { id: 'social', label: 'Social' },
  { id: 'posm-print', label: 'POSM & Print' },
  { id: 'decks-editorial', label: 'Decks & Handbooks' },
];

const CREATIVE_PROJECTS = [
  {
    id: 'viettel-ai-race-2026',
    number: '01',
    orgBadge: 'Viettel Group',
    title: 'Viettel AI Race 2026',
    subtitle: 'Social Campaign Rollout & 6-Slide Press Deck',
    client: 'Viettel Group · Employer Branding',
    role: 'Social Media Rollout · Press Deck (KV Adaptation)',
    year: '2026',
    categories: ['social', 'decks-editorial'],
    accent: '#EE0033',
    accentSecondary: '#FF8A80',
    coverSrc: '/viettel/viettelairace2026-kv.png',
    coverFit: 'cover',
    coverBg: '#120306',
    coverLabel: 'Viettel AI Race 2026 - Campaign Visual Context',
    summary:
      'Social media rollout and a 6-slide press briefing deck adapted from the official Viettel AI Race 2026 visual identity ("Together\u00A0we\u00A0can\u00A0change") - turning dense competition specs into clear, scannable visuals.',
    conceptNote:
      'Working from the official campaign key visual (developed by the KV team), I adapted that high-speed identity across every social post, registration ad, milestone recap, and the 6-slide media briefing deck - keeping GPU perks, problem tracks, deadlines, and prize tiers crisp at a glance.',
    deliverables: [
      'Social Ads & Posts',
      'Infographic Cards',
      'Milestone Recap',
      '6-Slide Press Deck',
    ],
    palette: ['#EE0033', '#99001F', '#FF4D6D', '#FFFFFF', '#0D0406'],
    chapters: [
      {
        index: '01',
        title: 'Social Campaign Rollout',
        description:
          'Six social assets I designed from the official campaign visual system - covering registration ads, finalist perks, Q&A channels, rules notices, and preliminary recaps.',
        layout: 'featured-grid',
        assets: [
          {
            src: '/viettel/viettelairace2026-ads_post.jpg',
            title: 'Registration Ad - 780M\u00A0VND Prize Pool',
            caption:
              'Square acquisition visual highlighting the NLP, CV, and LLM tracks alongside the QR code and 30/07/2026 deadline.',
            fit: 'cover',
            bg: '#120306',
            aspect: 'aspect-square',
          },
          {
            src: '/viettel/viettelairace2026-post1.jpg',
            title: 'Team Benefits - Semi-Finals & Finals',
            caption:
              'Two-column breakdown covering NVIDIA\u00A0H200\u00A0GPU access, real Viettel datasets, and sponsored travel for the Da\u00A0Nang finals.',
            fit: 'cover',
            bg: '#120306',
            aspect: 'aspect-square',
          },
          {
            src: '/viettel/viettelairace2026-post5.jpg',
            title: 'Journey Recap - From\u00A0The\u00A0Start',
            caption:
              'Preliminary milestone card visualizing 2,893 contestants, 1,628 teams, 138 national/international awardees, and 14\u00A0countries.',
            fit: 'cover',
            bg: '#120306',
            aspect: 'aspect-square',
          },
          {
            src: '/viettel/viettelairace2026-post4.jpg',
            title: 'Weekly Top-1 Reward Announcement',
            caption:
              'Bold 3D display lettering spotlighting weekly leaderboard prizes for Week\u00A002 and Week\u00A003 of the preliminary round.',
            fit: 'cover',
            bg: '#120306',
            aspect: 'aspect-square',
          },
          {
            src: '/viettel/viettelairace2026-post3.jpg',
            title: 'Official Q&A & Support Channels',
            caption:
              'Widescreen guide directing contestants to the Competition Forum, Facebook Group, and Viettel Careers Fanpage.',
            fit: 'cover',
            bg: '#120306',
            span: 'sm:col-span-2',
            aspect: 'aspect-[16/9]',
          },
          {
            src: '/viettel/viettelairace2026-post2.jpg',
            title: 'Competition Rules Notice',
            caption:
              'Clean white announcement card framed by the campaign visual system for quick, readable rule clarifications.',
            fit: 'cover',
            bg: '#120306',
            span: 'sm:col-span-2',
            aspect: 'aspect-[16/9]',
          },
        ],
      },
      {
        index: '02',
        title: 'Press Conference Deck (6\u00A0Slides)',
        description:
          'Widescreen slide deck I designed for media briefings. Preview the cover below, open the view-only reader, or jump straight to a slide.',
        layout: 'single',
        assets: [
          {
            type: 'pdf',
            docKind: 'Press Slide Deck',
            pageCount: 6,
            src: '/viettel/viettelairace2026-slides_show_hopbao.pdf',
            title: 'Viettel AI Race 2026 - Press Conference Deck',
            caption:
              '6-slide overview covering global eligibility, the 3\u00A0AI problem tracks (3D\u00A0BTS Digital Twin, Medical AI Reasoning, LLM Serving Optimization), timeline, and prize structure.',
            span: 'sm:col-span-2',
            aspect: 'aspect-[16/9]',
            bookmarks: [
              {
                page: 1,
                label: 'Cover Slide',
                note: 'Opening title slide adapted from the Viettel AI Race 2026 identity.',
              },
              {
                page: 2,
                label: 'Eligibility',
                note: 'Open globally to individuals, research groups, and organizations.',
              },
              {
                page: 3,
                label: '3\u00A0AI Tracks',
                note: '01\u00A03D\u00A0BTS Digital Twin · 02\u00A0Medical Knowledge AI · 03\u00A0LLM Optimization.',
              },
              {
                page: 4,
                label: 'Timeline',
                note: 'Key dates from registration (26/06) to the award ceremony (11/09).',
              },
              {
                page: 5,
                label: 'Prize Tiers',
                note: '780M\u00A0VND total: 3 First Prizes (200M\u00A0VND) and 9 Consolation Prizes (20M\u00A0VND).',
              },
              {
                page: 6,
                label: 'How to Register',
                note: 'Two-step registration guide with QR link to competition.viettel.vn.',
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
    orgBadge: 'Viettel Group',
    title: 'Viettel Talent 2026',
    subtitle: '30-Page Handbook, Closing Slides & Event Films',
    client: 'Viettel Group · VDT & VFC Programs',
    role: '30-Page Handbook · Stage Slides · Event Films',
    year: '2026',
    categories: ['posm-print', 'decks-editorial'],
    accent: '#E11D48',
    accentSecondary: '#FDA4AF',
    coverSrc: '/viettel/vietteltalent2026-kv.jpg',
    coverFit: 'cover',
    coverBg: '#FFFFFF',
    coverLabel: 'Viettel Talent 2026 - Campaign Visual Context',
    summary:
      'Editorial handbook (30\u00A0pages), VFC closing ceremony stage slides, and two event films produced within the Viettel Talent 2026 ecosystem ("Innovate\u00A0at\u00A0the\u00A0core").',
    conceptNote:
      'Building on the official Viettel Talent 2026 key visual (created by the campaign KV team), I designed the 30-page official handbook, crafted the 3-slide VFC closing deck, and led two event films - keeping dense syllabi, speaker rosters, and multi-year initiative tables effortless to read.',
    deliverables: [
      '30-Page Handbook',
      'Closing Stage Slides',
      'Event Films',
    ],
    palette: ['#EE0033', '#E11D48', '#1F2937', '#F3F4F6', '#FFFFFF'],
    chapters: [
      {
        index: '01',
        title: 'Official Program Handbook (30\u00A0Pages)',
        description:
          'Full multi-section publication I designed to introduce both VDT and VFC. Preview page\u00A01 or use the bookmarks to jump directly to a chapter.',
        layout: 'single',
        assets: [
          {
            type: 'pdf',
            docKind: 'Program Handbook',
            pageCount: 30,
            src: '/viettel/vietteltalent-handbook.pdf',
            title: 'Viettel Talent 2026 - Official Program Handbook',
            caption:
              '30-page publication covering leadership messages, 8\u00A0VDT technology tracks, 3\u00A0VFC management tracks, speaker rosters, 2021-2025 tech initiatives, and alumni stories.',
            span: 'sm:col-span-2',
            aspect: 'aspect-[16/10]',
            bookmarks: [
              {
                page: 1,
                label: 'Cover & Intro',
                note: 'Overview of the dual-pathway Viettel Talent 2026 ecosystem.',
              },
              {
                page: 4,
                label: "Chairman's Note",
                note: 'Message from Viettel Chairman & CEO Lt. Gen. Tao Duc Thang.',
              },
              {
                page: 6,
                label: 'Digital Talent',
                note: 'Section\u00A01 introduction covering 8 core technology domains.',
              },
              {
                page: 9,
                label: 'VDT Syllabus',
                note: 'Training curriculum matrix across AI, Cloud, 5G, Semiconductor, and Aerospace.',
              },
              {
                page: 11,
                label: 'VDT Speakers',
                note: 'Guest professors and engineers from international universities and tech firms.',
              },
              {
                page: 14,
                label: 'Tech Initiatives',
                note: '2021-2025 archive of awarded VDT student projects.',
              },
              {
                page: 20,
                label: 'VDT Highlights',
                note: '~21,000 applications across 6\u00A0years, 19+ countries, and ~2,000 trained students.',
              },
              {
                page: 21,
                label: 'Changemakers',
                note: 'Section\u00A02 introduction to the VFC management trainee track.',
              },
              {
                page: 26,
                label: 'VFC Mentors',
                note: 'Product and strategy speakers from Viettel, Amazon, Adobe, and Microsoft.',
              },
              {
                page: 29,
                label: 'VFC Results',
                note: '~6,000 applications over 3\u00A0years, 70+ trainees, and closing page.',
              },
            ],
          },
        ],
      },
      {
        index: '02',
        title: 'VFC 2024 Closing Ceremony Slides (3\u00A0Slides)',
        description:
          'Widescreen stage slides I designed for the Viettel Future Changemakers Closing Ceremony ("Shape\u00A0the\u00A0Future").',
        layout: 'single',
        assets: [
          {
            type: 'pdf',
            docKind: 'Stage Slide Deck',
            pageCount: 3,
            src: '/viettel/begiangvfc2024-slides_show.pdf',
            title: 'Viettel Future Changemakers - Closing Ceremony Slides',
            caption:
              '3-slide LED visual deck pairing sliced trainee portraits, a typographic collage, and product metrics across TV360, Virtual Assistant, and Viettel Money.',
            span: 'sm:col-span-2',
            aspect: 'aspect-[16/9]',
            bookmarks: [
              {
                page: 1,
                label: 'Opening Visual',
                note: '"Shape\u00A0the\u00A0Future" title lockup paired with a 6-panel trainee portrait strip.',
              },
              {
                page: 2,
                label: 'Word Collage',
                note: 'Typographic backdrop highlighting Viettel digital transformation themes.',
              },
              {
                page: 3,
                label: 'Product Metrics',
                note: 'Key figures across TV360 (400K\u00A0users/mo), Virtual Assistant (4M\u00A0interactions), and Viettel Money.',
              },
            ],
          },
        ],
      },
      {
        index: '03',
        title: 'Event Films & Stage Screenings',
        description:
          'Two films produced for Viettel Future Changemakers and Viettel Talent - one handled 100% solo, and one led on script and post-production direction.',
        layout: 'bento',
        assets: [
          {
            type: 'video',
            id: 'vfc-2024-changemakers-recap',
            orgBadge: 'Viettel Group',
            program: 'Viettel Future Changemakers 2024',
            ownershipBadge: '100% ownership',
            role: 'Full production & editing',
            year: '2024',
            orientation: 'landscape',
            url: 'https://youtu.be/MNxHJ_w-h0g?si=8FPaYPopqhGlsa6B',
            title: 'Changemakers Competition Recap',
            caption:
              'Event recap for Changemakers Competition (VFC\u00A02024), handled 100% end-to-end from pacing and story cut to final edit.',
            deliverables: ['100% ownership', 'Event recap', 'Editing'],
            accent: '#EE0033',
            accentSecondary: '#FDA4AF',
          },
          {
            type: 'video',
            id: 'viettel-talent-2026-phase1-closing',
            orgBadge: 'Viettel Group',
            program: 'Viettel Talent 2026 · Phase 1 Closing',
            ownershipBadge: 'Script & post-prod direction',
            role: 'Scriptwriting & post-production direction',
            year: '2026',
            orientation: 'landscape',
            url: 'https://youtu.be/NzCFq5sJGWA',
            title: 'Viettel Talent 2026 - Phase\u00A01 Closing Film',
            caption:
              'Screening video shown at the Viettel Talent 2026 Phase\u00A01 Closing Ceremony. Wrote the script and guided post-production direction.',
            deliverables: ['Scriptwriting', 'Post-prod direction', 'Stage film'],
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
    orgBadge: 'FTU Forum',
    title: 'Bullseye in S19HT',
    subtitle: 'Collab KV (Character & Dart), Print POSM & Social',
    client: 'Foreign Trade University Student Forum',
    role: 'Collab KV (Character & Dart) · Solo POSM & Social',
    year: '2024',
    categories: ['branding-kv', 'posm-print', 'social'],
    accent: '#E71024',
    accentSecondary: '#F4EF81',
    coverSrc: '/forum/bullseye-kv-back.jpg',
    coverFit: 'cover',
    coverBg: '#09090D',
    coverLabel: 'Bullseye in S19HT - Recruitment Campaign Key Visual',
    summary:
      'Mecha-meets-darts identity for FTU Forum Gen\u00A019 recruitment. I collaborated on the key visual by illustrating the mecha mascot and missile dart, then solo-crafted the flyers, stickers, keychains, and social rollout.',
    conceptNote:
      'Basically a childhood anime daydream turned into a real club campaign. On the collaborative key visual, I illustrated the RX-78-inspired mecha mascot and missile dart; beyond the KV, I designed the print POSM, merch, and social campaign assets end-to-end.',
    deliverables: [
      'Mecha Character (KV)',
      'Missile Dart (KV)',
      'Tri-Fold Flyer',
      'Stickers & Keychains',
      'Social & Booth Assets',
    ],
    palette: ['#E71024', '#EEBA4C', '#F4EF81', '#1D3557', '#0A0B0E'],
    chapters: [
      {
        index: '01',
        title: 'Collab Key Visual & My Character / Dart Craft',
        description:
          'Final collaborative visuals alongside my hero vector contributions (the mecha character and missile dart) and the campaign wordmark.',
        layout: 'showcase',
        assets: [
          {
            src: '/forum/bullseye-kv-back.jpg',
            title: 'Widescreen Recruitment Cover',
            caption:
              'Collaborative campaign banner uniting my mecha mascot and dart with the shattered dartboard and recruitment timeline.',
            creditBadge: 'Collab KV',
            fit: 'cover',
            bg: '#08080C',
            span: 'sm:col-span-2',
            aspect: 'aspect-[16/9]',
          },
          {
            src: '/forum/bullseye-kv-nhanvat.png',
            title: 'Mecha Mascot Character',
            caption:
              'My vector illustration inspired by the 1979 Gundam RX-78, customized with subtle FTU Forum emblem details.',
            creditBadge: 'My craft · Character',
            creditHighlight: true,
            fit: 'stage',
            stageBg:
              'radial-gradient(circle at 50% 35%, rgba(231,16,36,0.42) 0%, rgba(29,53,87,0.52) 55%, #090C14 100%)',
            floatMotion: true,
            aspect: 'aspect-[4/5]',
          },
          {
            src: '/forum/bullseye-kv-phitieu.png',
            title: 'Missile-Style Dart',
            caption:
              'My dart illustration blending dart geometry with mecha missile cues and motion blur for visual speed.',
            creditBadge: 'My craft · Dart',
            creditHighlight: true,
            fit: 'stage',
            stageBg:
              'radial-gradient(circle at 55% 45%, rgba(244,239,129,0.28) 0%, rgba(231,16,36,0.45) 48%, #0B0910 100%)',
            floatMotion: true,
            aspect: 'aspect-[4/5]',
          },
          {
            src: '/forum/bullseye-kv-text.png',
            title: 'Event Wordmark - Gaoranger Vibe',
            caption:
              'Super Sentai Gaoranger-inspired title lockup with a stylized dart replacing the apostrophe.',
            creditBadge: 'Collab KV · Type',
            fit: 'typo',
            stageBg:
              'radial-gradient(ellipse at 50% 50%, rgba(231,16,36,0.42) 0%, rgba(238,186,76,0.18) 45%, #0B080C 85%)',
            span: 'sm:col-span-2',
            aspect: 'aspect-[16/7]',
          },
          {
            src: '/forum/bullseye-kv-avt.jpg',
            title: 'Square Key Visual & Event Avatar',
            caption:
              'Compact square lockup tailored for social announcements and event profile thumbnails.',
            creditBadge: 'Collab KV',
            fit: 'cover',
            bg: '#08080C',
            aspect: 'aspect-square',
          },
          {
            src: '/forum/bullseye-kv-robothead.png',
            title: 'Mecha Head Emblem',
            caption:
              'Simplified geometric badge derived from the mascot to stay sharp on stickers and merch.',
            creditBadge: 'My craft · Character',
            creditHighlight: true,
            fit: 'stage',
            stageBg:
              'radial-gradient(circle at 50% 50%, rgba(244,239,129,0.25) 0%, rgba(231,16,36,0.34) 48%, #0E1118 100%)',
            floatMotion: true,
            aspect: 'aspect-square',
          },
          {
            src: '/forum/bullseye-kv-dartboard.png',
            title: 'Shattered Dartboard',
            caption:
              'Fractured target board anchoring the breakthrough concept behind the key visual.',
            creditBadge: 'Collab KV',
            fit: 'cover',
            bg: '#08080C',
            span: 'sm:col-span-2',
            aspect: 'aspect-[16/8]',
          },
        ],
      },
      {
        index: '02',
        title: 'Print POSM & Merch (Solo Rollout)',
        description:
          'Physical pieces I designed to bring the digital energy onto campus booths.',
        layout: 'showcase',
        assets: [
          {
            src: '/forum/bullseye-flyer.png',
            title: 'Tri-Fold Recruitment Flyer',
            caption:
              'Folded print guide covering annual club activities, four department intros, and interview milestones.',
            creditBadge: 'Solo design',
            fit: 'stage',
            stageBg:
              'radial-gradient(circle at 30% 25%, rgba(56,189,248,0.24) 0%, rgba(29,53,87,0.45) 45%, #090C13 100%)',
            span: 'sm:col-span-2',
            aspect: 'aspect-[16/10]',
          },
          {
            src: '/forum/bullseye-sticker.png',
            title: 'Die-Cut Sticker Pack',
            caption:
              'Mecha emblem and wordmark decals packaged in matte zip-lock sleeves.',
            creditBadge: 'Solo design',
            fit: 'stage',
            stageBg:
              'radial-gradient(circle at 60% 35%, rgba(231,16,36,0.36) 0%, rgba(24,24,32,0.85) 65%, #09090D 100%)',
            floatMotion: true,
            aspect: 'aspect-[4/5]',
          },
          {
            src: '/forum/bullseye-keychain.png',
            title: 'Acrylic Dart Keychains',
            caption:
              'Two colorways (orange and crimson) turned into booth giveaway charms from my dart asset.',
            creditBadge: 'Solo design',
            fit: 'stage',
            stageBg:
              'radial-gradient(circle at 50% 45%, rgba(244,239,129,0.26) 0%, rgba(231,16,36,0.34) 50%, #121018 100%)',
            floatMotion: true,
            aspect: 'aspect-[4/5]',
          },
        ],
      },
      {
        index: '03',
        title: 'Social Rollout & Campus Booth',
        description:
          'Instagram posts, deadline reminders, and live campus booth visuals designed for recruitment week.',
        layout: 'showcase',
        assets: [
          {
            src: '/forum/bullseye-socialpost.png',
            title: 'Social Media & On-Ground Highlights',
            caption:
              'Instagram feed visuals, interview schedule cards, application reminders, and booth snapshots on campus.',
            creditBadge: 'Solo design',
            fit: 'stage',
            stageBg:
              'radial-gradient(circle at 50% 20%, rgba(29,53,87,0.5) 0%, rgba(231,16,36,0.22) 55%, #08090D 100%)',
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
    title: 'FTU Admissions Day 2025',
    subtitle: 'Voyage\u00A0to\u00A0the\u00A0Open\u00A0Sea - Solo Event Identity',
    client: 'Foreign Trade University · Admissions Counseling Day',
    role: 'Solo Key Visual · Event Branding · Handbook · POSM',
    year: '2025',
    categories: ['branding-kv', 'posm-print'],
    accent: '#38BDF8',
    accentSecondary: '#F97316',
    coverSrc: '/forum/nhts2025-kv-back.jpg',
    coverFit: 'cover',
    coverBg: '#080B12',
    coverLabel: 'FTU Admissions Day 2025 - Solo Key Visual Cover',
    summary:
      'My first solo large-scale key visual for FTU Admissions Counseling Day 2025 - centered on a container ship setting sail across backdrops, a printed handbook, stationery, and event merch.',
    conceptNote:
      'A personal milestone (and a few late nights that were worth it). The container ship reflects FTU’s global outlook, with colorful containers standing for its diverse majors and core values. Bold Gotham Black lettering anchors the system across every campus touchpoint.',
    deliverables: [
      'Solo Key Visual',
      'Admissions Handbook',
      'Backdrop & Banners',
      'Street Flags & Gift Bags',
      'Stationery & Avatar Frame',
    ],
    palette: ['#EF4444', '#F97316', '#3B82F6', '#38BDF8', '#F8FAFC'],
    chapters: [
      {
        index: '01',
        title: 'Key Visual, Animated Type & Vessel Craft',
        description:
          'Full-bleed campaign banners paired with lively showcases of the custom 3D title lockup and vector container ship.',
        layout: 'showcase',
        assets: [
          {
            src: '/forum/nhts2025-kv-back.jpg',
            title: 'Widescreen Event Key Visual',
            caption:
              'Full event banner combining the crimson container ship, bridge skyline, and 30/03/2025 schedule lockup.',
            fit: 'cover',
            bg: '#080B12',
            span: 'sm:col-span-2',
            aspect: 'aspect-[16/9]',
          },
          {
            src: '/forum/nhts2025-kv-text.png',
            title: '3D Crystal Ring Typography',
            caption:
              'Gotham Black title lockup energized with coral-to-orange gradients and iridescent semi-circular rings.',
            fit: 'typo',
            stageBg:
              'radial-gradient(ellipse at 50% 50%, rgba(56,189,248,0.38) 0%, rgba(249,115,22,0.22) 48%, #091326 88%)',
            span: 'sm:col-span-2',
            aspect: 'aspect-[16/8]',
          },
          {
            src: '/forum/nhts2025-kv-avt.jpg',
            title: 'Square Key Visual & Event Avatar',
            caption:
              'Centered square crop with official FTU crests for event announcements and social profiles.',
            fit: 'cover',
            bg: '#080B12',
            aspect: 'aspect-square',
          },
          {
            src: '/forum/nhts2025-kv-ship.png',
            title: 'Container Ship Vector Illustration',
            caption:
              'Custom-illustrated crimson hull carrying multi-colored cargo blocks representing FTU’s diverse faculties.',
            fit: 'stage',
            stageBg:
              'radial-gradient(circle at 50% 55%, rgba(56,189,248,0.42) 0%, rgba(30,58,138,0.5) 55%, #07101F 100%)',
            floatMotion: true,
            aspect: 'aspect-square',
          },
          {
            src: '/forum/nhts2025-backdrop.png',
            title: 'L-Shaped Check-In Backdrop',
            caption:
              'Two-wall photo backdrop separating the ship artwork from check-in times so photos stay clean and readable.',
            fit: 'stage',
            stageBg:
              'linear-gradient(135deg, #0D1B35 0%, #16325C 50%, #091322 100%)',
            aspect: 'aspect-[16/10]',
          },
          {
            src: '/forum/nhts2025-laptop.png',
            title: 'Digital Widescreen Adaptation',
            caption:
              'Clean screen format used across online registration portals and event previews.',
            fit: 'stage',
            stageBg:
              'radial-gradient(circle at 60% 30%, rgba(56,189,248,0.3) 0%, rgba(15,23,42,0.85) 65%, #070B14 100%)',
            aspect: 'aspect-[16/10]',
          },
        ],
      },
      {
        index: '02',
        title: 'Admissions Handbook 2025 (Print Layout)',
        description:
          'Cover design and interior editorial spreads for FTU’s printed undergraduate admissions guidebook.',
        layout: 'showcase',
        assets: [
          {
            src: '/forum/nhts2025-brochure_front.png',
            title: 'Handbook Front Cover',
            caption:
              'Institutional header framing the ship illustration with crisp print typography.',
            fit: 'stage',
            stageBg:
              'radial-gradient(circle at 50% 35%, rgba(56,189,248,0.34) 0%, rgba(30,64,175,0.32) 55%, #0A1120 100%)',
            floatMotion: true,
            aspect: 'aspect-[4/5]',
          },
          {
            src: '/forum/nhts2025-brochure_back.png',
            title: 'Handbook Back Cover',
            caption:
              'Continuation of the bridge horizon paired with editorial credits and a playful FTU mark.',
            fit: 'stage',
            stageBg:
              'radial-gradient(circle at 50% 35%, rgba(59,130,246,0.32) 0%, rgba(15,23,42,0.75) 60%, #0A1120 100%)',
            floatMotion: true,
            aspect: 'aspect-[4/5]',
          },
          {
            src: '/forum/nhts2025-brochure_open.png',
            title: 'Interior Editorial Spread',
            caption:
              'Two-column reading grid with campus aerial photography and clean blue section dividers.',
            fit: 'stage',
            stageBg:
              'linear-gradient(135deg, #0E1B33 0%, #1B3B6F 48%, #0A1120 100%)',
            span: 'sm:col-span-2',
            aspect: 'aspect-[16/10]',
          },
        ],
      },
      {
        index: '03',
        title: 'Event Space, Signage & Merch',
        description:
          'Extending the visual system across campus structures, gift bags, stationery, and social avatar frames.',
        layout: 'showcase',
        assets: [
          {
            src: '/forum/nhts2025-stationeryset.png',
            title: 'POSM & Stationery Flatlay',
            caption:
              'Campus map, stamp cards, printed handbook, event flyer, custom NHTS tape, and mascot keychain.',
            fit: 'cover',
            bg: '#E5E7EB',
            span: 'sm:col-span-2',
            aspect: 'aspect-[16/10]',
          },
          {
            src: '/forum/nhts2025-banner.png',
            title: 'Overhead Venue Banner',
            caption:
              'Panoramic hanging banner balancing artwork, event hours, and partner logos.',
            fit: 'stage',
            stageBg:
              'radial-gradient(circle at 50% 45%, rgba(56,189,248,0.28) 0%, rgba(15,23,42,0.85) 65%, #070B14 100%)',
            aspect: 'aspect-[16/10]',
          },
          {
            src: '/forum/nhts2025-flagbanner.png',
            title: 'Street Pole Flags',
            caption:
              'Double-sided vertical flags highlighting FTU values: Integrity, Resilience, Innovation, and Excellence.',
            fit: 'stage',
            stageBg:
              'radial-gradient(circle at 50% 45%, rgba(139,92,246,0.28) 0%, rgba(30,41,59,0.75) 60%, #090C14 100%)',
            aspect: 'aspect-[16/10]',
          },
          {
            src: '/forum/nhts2025-bag_front.png',
            title: 'Paper Gift Bag - Front',
            caption:
              'Key visual layout adapted cleanly around the rope handles.',
            fit: 'stage',
            stageBg:
              'radial-gradient(circle at 50% 40%, rgba(56,189,248,0.32) 0%, rgba(249,115,22,0.16) 55%, #0A101D 100%)',
            floatMotion: true,
            aspect: 'aspect-[4/5]',
          },
          {
            src: '/forum/nhts2025-bag_back.png',
            title: 'Paper Gift Bag - Back',
            caption:
              'Clean horizon artwork anchored by the Foreign Trade University logo.',
            fit: 'stage',
            stageBg:
              'radial-gradient(circle at 50% 40%, rgba(59,130,246,0.32) 0%, rgba(15,23,42,0.75) 60%, #0A101D 100%)',
            floatMotion: true,
            aspect: 'aspect-[4/5]',
          },
          {
            src: '/forum/nhts2025-avatarframe.png',
            title: 'Event Avatar Frame',
            caption:
              'Iridescent geometric frame used by organizers and volunteers ahead of event day.',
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
    title: 'FTU Admissions Social Suite',
    subtitle: 'Brand Visuals & 2024-2025 Enrollment Posts',
    client: 'Foreign Trade University · Admissions',
    role: 'Visual System · Social Media · Brand Type',
    year: '2024-2025',
    categories: ['social', 'branding-kv'],
    accent: '#EF4444',
    accentSecondary: '#FCA5A5',
    coverSrc: '/forum/ftu-branding1.png',
    coverFit: 'cover',
    coverBg: '#160707',
    coverLabel: 'FTU Crimson Billboard Expression & Social Suite',
    summary:
      'Brand visuals and social posts for FTU’s 2024-2025 enrollment season - moving comfortably between formal announcements and upbeat freshman community content.',
    conceptNote:
      'Admissions updates can easily feel dry, so the goal was keeping deadlines and methods crystal clear while holding onto FTU’s signature crimson energy across both official notices and playful K64 welcome cards.',
    deliverables: [
      'Billboard Mockup',
      '3D Pop Wordmark',
      'Official Notice Templates',
      'Countdown & Webinar Cards',
      'K64 Group Launch',
    ],
    palette: ['#DC2626', '#EF4444', '#FCA5A5', '#FFFFFF', '#18181B'],
    chapters: [
      {
        index: '01',
        title: 'Brand Type & Visual Expressions',
        description:
          'Bold red typographic pieces exploring FTU’s identity across outdoor signage and pop-art stickers.',
        layout: 'showcase',
        assets: [
          {
            src: '/forum/ftu-branding1.png',
            title: 'Outdoor Billboard Mockup',
            caption:
              'Layered outlined and italic type set against FTU’s signature crimson gradient.',
            fit: 'cover',
            bg: '#0B0606',
            aspect: 'aspect-[16/10]',
          },
          {
            src: '/forum/ftu-branding2.png',
            title: '3D Pop-Art Wordmark',
            caption:
              'Comic-style extruded FTU badge built for energetic student outreach posts.',
            fit: 'typo',
            stageBg:
              'radial-gradient(circle at 50% 50%, rgba(239,68,68,0.48) 0%, rgba(127,29,29,0.52) 50%, #14070A 100%)',
            aspect: 'aspect-[16/10]',
          },
        ],
      },
      {
        index: '02',
        title: '2025 Enrollment Social Posts',
        description:
          'Six full-bleed campaign posts covering formal admissions disclosures, portal countdowns, webinars, and the K64 freshman group launch.',
        layout: 'social-bleed',
        assets: [
          {
            src: '/forum/ftu-social1.png',
            title: 'K64 Freshman Group Launch',
            caption:
              'Playful textured red graphic welcoming the incoming 2007 cohort ("Brave\u00A0The\u00A0Storm").',
            fit: 'cover',
            imgClassName: 'scale-[1.18]',
            bg: '#B91C1C',
            aspect: 'aspect-[16/10]',
          },
          {
            src: '/forum/ftu-social6.png',
            title: '2025 Admission Methods Notice',
            caption:
              'Geometric 3D accents framing key admission method updates with strong contrast.',
            fit: 'cover',
            imgClassName: 'scale-[1.18]',
            bg: '#B91C1C',
            aspect: 'aspect-[16/10]',
          },
          {
            src: '/forum/ftu-social2.png',
            title: '1-Week Portal Countdown',
            caption:
              'Clear countdown card reminding applicants of the PT\u00A01,\u00A03,\u00A04 registration closing time.',
            fit: 'cover',
            imgClassName: 'scale-[1.18]',
            bg: '#DC2626',
            aspect: 'aspect-[16/10]',
          },
          {
            src: '/forum/ftu-social3.png',
            title: 'Trial Registration System Open',
            caption:
              'High-contrast inverted tags highlighting the launch of the practice registration portal.',
            fit: 'cover',
            imgClassName: 'scale-[1.18]',
            bg: '#DC2626',
            aspect: 'aspect-[16/10]',
          },
          {
            src: '/forum/ftu-social4.png',
            title: 'Official 2025 Admissions Announcement',
            caption:
              'Clean white editorial card with a metallic university header for formal disclosures.',
            fit: 'cover',
            imgClassName: 'scale-[1.18]',
            bg: '#DC2626',
            aspect: 'aspect-[16/10]',
          },
          {
            src: '/forum/ftu-social5.png',
            title: 'Admissions Consultation Webinar',
            caption:
              'Date-first layout making webinar registration details easy to catch on busy feeds.',
            fit: 'cover',
            imgClassName: 'scale-[1.18]',
            bg: '#DC2626',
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
    title: 'Station 63 - Crew Recruitment',
    subtitle: 'F1 Pit-Stop Key Visual for NHTS\u00A02024',
    client: 'FTU Admissions Day 2024',
    role: 'Concept · Vector Illustration · Key Visual',
    year: '2024',
    categories: ['branding-kv'],
    accent: '#FACC15',
    accentSecondary: '#EF4444',
    coverSrc: '/forum/kv-ctv_back.png',
    coverFit: 'cover',
    coverImgClass: 'scale-[1.24]',
    coverBg: '#09090D',
    coverLabel: 'Top-Down Formula 1 Pit Stop Recruitment Key Visual',
    summary:
      'A top-down Formula\u00A01 pit-stop concept ("Station\u00A063") built to recruit event collaborators for NHTS\u00A02024 - illustrated in Illustrator and finished in Photoshop.',
    conceptNote:
      'Running a campus-wide admissions day feels a lot like a 2-second pit stop: everyone has a role and timing is everything. Framing the crew from above at "Station\u00A063" (a nod to cohort K63) made recruitment feel far more fun than a plain text poster.',
    deliverables: [
      'Top-Down Vector Art',
      'Widescreen Event Cover',
      'Square Avatar Crop',
      'Custom Racing Title',
    ],
    palette: ['#E11D48', '#FACC15', '#3B82F6', '#1E1B2E', '#FFFFFF'],
    chapters: [
      {
        index: '01',
        title: 'Key Visual & Format Adaptations',
        description:
          'Built in Adobe Illustrator with final texture polish in Photoshop, adapted full-bleed across event banners and square avatars.',
        layout: 'showcase',
        assets: [
          {
            src: '/forum/kv-ctv_back.png',
            title: 'Widescreen Event Cover',
            caption:
              'Track-inspired banner pairing the Station\u00A063 pit scene with application and interview dates.',
            fit: 'cover',
            imgClassName: 'scale-[1.22]',
            bg: '#08080D',
            span: 'sm:col-span-2',
            aspect: 'aspect-[16/9]',
          },
          {
            src: '/forum/kv-ctv_avt.png',
            title: 'Square Event Avatar',
            caption:
              'Centered pit-box crop accented with checkered flags so the illustration holds up in square feeds.',
            fit: 'cover',
            imgClassName: 'scale-[1.28]',
            bg: '#08080D',
            span: 'sm:col-span-2 sm:max-w-xl sm:mx-auto sm:w-full',
            aspect: 'aspect-square',
          },
        ],
      },
    ],
  },
];

// Standalone single-piece visuals and side projects - image + 1 short line each
const OTHER_CREATIVE_PROJECTS = [
  {
    id: 'ves-scholarship',
    orgBadge: 'Viettel Group',
    category: 'Key Visual Banner',
    year: '2026',
    title: 'Viettel Excellence Scholarship',
    oneLiner:
      'Viettel Excellence Scholarship - Hero banner for 15\u00A0international and 60\u00A0domestic scholarship grants (2026).',
    caption:
      'Hero banner for Viettel Excellence Scholarship, featuring 15\u00A0international and 60\u00A0domestic scholarship grants.',
    src: '/viettel/ves_scholarship-banner.jpg',
    bg: '#F8FAFC',
    accent: '#EE0033',
    accentSecondary: '#FDA4AF',
  },
];

// Dedicated Video Production Archive (Supports 16:9 Landscape & 9:16 Vertical Shorts/Reels)
const CREATIVE_VIDEOS = [
  {
    id: 'vfc-2024-changemakers-recap',
    orgBadge: 'Viettel Group',
    program: 'Viettel Future Changemakers 2024',
    ownershipBadge: '100% ownership',
    role: 'Full video production & editing',
    year: '2024',
    orientation: 'landscape',
    url: 'https://youtu.be/MNxHJ_w-h0g?si=8FPaYPopqhGlsa6B',
    title: 'Changemakers Competition Recap',
    subtitle: 'Viettel Future Changemakers 2024',
    caption:
      'Event recap for Changemakers Competition (VFC 2024), handled 100% end-to-end - from structuring the storyline and pacing to editing and final delivery.',
    deliverables: ['100% ownership', 'Event recap', 'Editing & pacing'],
    accent: '#EE0033',
    accentSecondary: '#FDA4AF',
  },
  {
    id: 'viettel-talent-2026-phase1-closing',
    orgBadge: 'Viettel Group',
    program: 'Viettel Talent 2026 · Phase 1 Closing',
    ownershipBadge: 'Script & post-prod direction',
    role: 'Scriptwriting & post-production direction',
    year: '2026',
    orientation: 'landscape',
    url: 'https://youtu.be/NzCFq5sJGWA',
    title: 'Viettel Talent 2026 - Phase 1 Closing Film',
    subtitle: 'Stage Screening Video',
    caption:
      'Screening film shown at the Viettel Talent 2026 Phase 1 Closing Ceremony. Wrote the narrative script and guided post-production direction through final edit.',
    deliverables: [
      'Scriptwriting',
      'Post-prod direction',
      'Stage screening',
    ],
    accent: '#E11D48',
    accentSecondary: '#F4EF81',
  },
];

const CREATIVE_DISCIPLINES = [
  'Brand Identity',
  'Key Visuals',
  'Vector Illustration',
  'Editorial Layout',
  'Event POSM',
  'Social Systems',
  'Typography',
  'Video & Motion',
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

// Maps URL paths (/business vs /portfolio) to active portfolio mode
const getModeFromPath = (pathname = '', hash = '') => {
  const cleanPath = String(pathname || '').toLowerCase();
  const cleanHash = String(hash || '').toLowerCase();
  if (
    cleanPath.startsWith('/portfolio') ||
    cleanPath.startsWith('/design') ||
    cleanHash === '#portfolio'
  ) {
    return 'creative';
  }
  return 'business';
};

// Safely updates browser URL (/business or /portfolio) without crashing in sandboxed iframes
const syncBrowserUrl = (mode, method = 'push') => {
  if (typeof window === 'undefined') return;
  const targetPath = mode === 'creative' ? '/portfolio' : '/business';
  try {
    if (window.location.pathname === targetPath) return;
    if (method === 'replace') {
      window.history.replaceState({ mode }, '', targetPath);
    } else {
      window.history.pushState({ mode }, '', targetPath);
    }
  } catch {
    // Sandboxed preview environments may disallow pushState
  }
};

// Personal Brand Logo (loads /public/logo.svg with crisp monogram fallback)
const BrandLogo = ({ mode = 'business' }) => {
  const [failed, setFailed] = useState(false);

  if (!failed && PROFILE.logoUrl) {
    return (
      <span
        className={`w-7 h-7 rounded-full overflow-hidden flex items-center justify-center shrink-0 ${
          mode === 'creative'
            ? 'bg-white/10 ring-1 ring-white/15'
            : 'bg-black/[0.04] ring-1 ring-black/[0.08]'
        }`}
      >
        <img
          src={PROFILE.logoUrl}
          alt={PROFILE.name}
          onError={() => setFailed(true)}
          className="w-5 h-5 object-contain"
        />
      </span>
    );
  }

  return (
    <span
      className={`w-7 h-7 rounded-full text-[11px] flex items-center justify-center shrink-0 ${
        mode === 'creative'
          ? 'bg-[#E71024] text-white font-syne font-extrabold'
          : 'bg-[#1D1D1F] text-white font-semibold tracking-tight'
      }`}
    >
      {PROFILE.initials}
    </span>
  );
};

const AppleStyleSystem = () => (
  <style>{`
    @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=JetBrains+Mono:wght@400;500;600;700&family=Plus+Jakarta+Sans:wght@500;600;700;800&display=swap');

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
      font-family: 'Plus Jakarta Sans', 'Inter', -apple-system, BlinkMacSystemFont, sans-serif;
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

    /* Typography Wrap Hygiene (prevents orphan words & awkward slogan splits) */
    .text-balance {
      text-wrap: balance;
    }

    .text-pretty {
      text-wrap: pretty;
    }

    /* Vibrant Lively Animations for Typography & Hero Cutout Stages (GPU-only) */
    @keyframes typoFloat {
      0%, 100% {
        transform: translate3d(0, 0, 0) rotate(0deg) scale(1);
      }
      50% {
        transform: translate3d(0, -7px, 0) rotate(-0.6deg) scale(1.02);
      }
    }

    @keyframes stageSheenSweep {
      0% {
        transform: translate3d(-135%, 0, 0) skewX(-20deg);
      }
      45%, 100% {
        transform: translate3d(235%, 0, 0) skewX(-20deg);
      }
    }

    @keyframes kineticRayPulse {
      0%, 100% {
        opacity: 0.35;
        transform: scale(1) rotate(0deg);
      }
      50% {
        opacity: 0.65;
        transform: scale(1.06) rotate(4deg);
      }
    }

    @keyframes heroGradientFlow {
      0%, 100% {
        background-position: 0% 50%;
      }
      50% {
        background-position: 100% 50%;
      }
    }

    .animate-typo-float {
      will-change: transform;
      animation: typoFloat 4.8s ease-in-out infinite;
    }

    .animate-stage-sheen {
      will-change: transform;
      animation: stageSheenSweep 5.2s cubic-bezier(0.22, 1, 0.36, 1) infinite;
    }

    .animate-kinetic-rays {
      will-change: transform, opacity;
      animation: kineticRayPulse 7s ease-in-out infinite;
    }

    .animate-gradient-flow {
      background-size: 200% auto;
      animation: heroGradientFlow 6s ease infinite;
    }

    @media (prefers-reduced-motion: reduce) {
      .animate-typo-float,
      .animate-stage-sheen,
      .animate-kinetic-rays,
      .animate-gradient-flow,
      .animate-marquee {
        animation: none !important;
      }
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
            className={`inline-flex items-center gap-2 px-4 py-1.5 rounded-full text-[11px] font-mono-tech font-semibold tracking-[0.12em] mb-4 ${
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
            <span>{isToCreative ? 'Mode 02' : 'Mode 01'}</span>
          </div>

          <p
            className={`text-2xl sm:text-4xl md:text-5xl font-extrabold tracking-tight ${
              isToCreative ? 'font-syne text-white' : 'text-[#1D1D1F]'
            }`}
          >
            {isToCreative ? 'Nam Hoang · Design' : 'Business Minimal'}
          </p>

          <p
            className={`mt-2 text-xs font-mono-tech tracking-[0.12em] ${
              isToCreative ? 'text-white/60' : 'text-[#6E6E73]'
            }`}
          >
            {isToCreative
              ? 'Creative but intentional · 24-26 archive'
              : 'Restoring executive view...'}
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
  stageBg = '',
  floatMotion = false,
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
    if (fit === 'natural') {
      return (
        <div
          className={`relative w-full overflow-hidden ${className}`}
          style={{ backgroundColor: bg }}
        >
          <img
            src={activeSrc}
            alt={alt}
            loading="lazy"
            decoding="async"
            onError={() => setCandidateIdx((prev) => prev + 1)}
            className={`w-full h-auto block ${imgClassName}`}
          />
        </div>
      );
    }

    // Vibrant Animated Typography Showcase Stage
    if (fit === 'typo') {
      return (
        <div
          className={`relative w-full h-full overflow-hidden flex items-center justify-center ${className}`}
          style={{
            backgroundColor: '#0A090F',
            backgroundImage:
              stageBg ||
              `radial-gradient(ellipse at 50% 50%, ${accent}45 0%, ${accentSecondary}18 48%, #09080E 90%)`,
          }}
        >
          {/* Subtle Kinetic Grid & Radial Burst */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 opacity-30"
            style={{
              backgroundImage:
                'linear-gradient(to right, rgba(255,255,255,0.08) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.08) 1px, transparent 1px)',
              backgroundSize: '28px 28px',
            }}
          />
          <div
            aria-hidden="true"
            className="animate-kinetic-rays pointer-events-none absolute inset-[-20%]"
            style={{
              background: `conic-gradient(from 0deg at 50% 50%, transparent 0deg, ${accentSecondary}24 22deg, transparent 44deg, transparent 120deg, ${accent}28 145deg, transparent 175deg, transparent 260deg, ${accentSecondary}20 285deg, transparent 320deg)`,
            }}
          />
          {/* Animated Diagonal Sheen */}
          <div
            aria-hidden="true"
            className="animate-stage-sheen pointer-events-none absolute inset-y-0 left-0 w-1/3 bg-gradient-to-r from-transparent via-white/15 to-transparent"
          />
          <div className="relative z-10 w-full h-full flex items-center justify-center p-3 sm:p-5 animate-typo-float">
            <img
              src={activeSrc}
              alt={alt}
              loading="lazy"
              decoding="async"
              onError={() => setCandidateIdx((prev) => prev + 1)}
              className={`max-w-[94%] max-h-[88%] object-contain drop-shadow-[0_14px_34px_rgba(0,0,0,0.65)] transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.06] ${imgClassName}`}
            />
          </div>
        </div>
      );
    }

    // Vibrant Full-Presence Studio Stage for Cutouts, Characters & 3D Mockups
    if (fit === 'stage') {
      return (
        <div
          className={`relative w-full h-full overflow-hidden flex items-center justify-center ${className}`}
          style={{
            backgroundColor: '#0A0B10',
            backgroundImage:
              stageBg ||
              `radial-gradient(circle at 50% 42%, ${accent}38 0%, ${accentSecondary}14 52%, #090A0F 100%)`,
          }}
        >
          {/* Subtle Architectural Dot/Grid Texture */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 opacity-22"
            style={{
              backgroundImage:
                'radial-gradient(rgba(255,255,255,0.22) 1px, transparent 1px)',
              backgroundSize: '20px 20px',
            }}
          />
          {/* Soft Center Backlight */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute w-[72%] h-[72%] rounded-full opacity-45"
            style={{
              background: `radial-gradient(circle, ${accentSecondary}30 0%, transparent 70%)`,
            }}
          />
          <div
            className={`relative z-10 w-full h-full flex items-center justify-center p-2 sm:p-3 ${
              floatMotion ? 'animate-typo-float' : ''
            }`}
          >
            <img
              src={activeSrc}
              alt={alt}
              loading="lazy"
              decoding="async"
              onError={() => setCandidateIdx((prev) => prev + 1)}
              className={`w-full h-full object-contain drop-shadow-[0_18px_36px_rgba(0,0,0,0.65)] transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.05] group-hover:-translate-y-1 ${imgClassName}`}
            />
          </div>
        </div>
      );
    }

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
      className={`relative w-full ${
        fit === 'natural' ? 'min-h-[200px] sm:min-h-[240px]' : 'h-full'
      } overflow-hidden select-none flex flex-col justify-between p-5 sm:p-6 ${className}`}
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
          className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-mono-tech font-semibold tracking-wide text-[#08080A]"
          style={{ backgroundColor: accentSecondary }}
        >
          Local asset ready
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
          <p className="font-mono-tech text-[11px] tracking-wide text-white/55 truncate">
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

/**
 * Renders live Page 1 of a PDF onto a protected view-only <canvas> directly
 * inside the deck card so visitors immediately see the real slide/booklet cover.
 */
const PdfCoverPreview = ({ asset, project }) => {
  const canvasRef = useRef(null);
  const boxRef = useRef(null);
  const [status, setStatus] = useState('loading'); // 'loading' | 'ready' | 'fallback'

  useEffect(() => {
    if (!asset?.src) {
      setStatus('fallback');
      return;
    }

    let cancelled = false;
    let activeTask = null;
    setStatus('loading');

    const renderCover = async () => {
      try {
        const doc = await getCachedPdfDocument(asset.src);
        if (cancelled) return;
        const firstPage = await doc.getPage(1);
        if (cancelled || !canvasRef.current || !boxRef.current) return;

        const targetW = Math.max(320, boxRef.current.clientWidth || 480);
        const baseViewport = firstPage.getViewport({ scale: 1 });
        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        const scale = (targetW / baseViewport.width) * dpr;
        const viewport = firstPage.getViewport({ scale });

        const canvas = canvasRef.current;
        const ctx = canvas.getContext('2d', { alpha: false });
        if (!ctx) {
          setStatus('fallback');
          return;
        }

        canvas.width = Math.floor(viewport.width);
        canvas.height = Math.floor(viewport.height);

        activeTask = firstPage.render({
          canvasContext: ctx,
          viewport,
        });
        await activeTask.promise;

        if (!cancelled) setStatus('ready');
      } catch (err) {
        if (err?.name !== 'RenderingCancelledException' && !cancelled) {
          setStatus('fallback');
        }
      }
    };

    renderCover();

    return () => {
      cancelled = true;
      if (activeTask) {
        try {
          activeTask.cancel();
        } catch {
          // Ignore already completed render
        }
      }
    };
  }, [asset?.src]);

  const isHandbook = (asset.pageCount || 0) >= 10;

  return (
    <div
      ref={boxRef}
      className="relative w-full aspect-[16/10] rounded-xl overflow-hidden border border-white/15 bg-[#09090F] flex items-center justify-center"
    >
      <canvas
        ref={canvasRef}
        onContextMenu={(e) => e.preventDefault()}
        draggable={false}
        className={`w-full h-full object-cover pointer-events-none transition-opacity duration-300 ${
          status === 'ready' ? 'opacity-100' : 'opacity-0'
        }`}
      />

      {status === 'loading' && (
        <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 bg-[#0D0D14]">
          <Loader2 className="w-5 h-5 text-[#F4EF81] animate-spin" />
          <span className="font-mono-tech text-[10px] text-white/55">
            Rendering cover preview...
          </span>
        </div>
      )}

      {status === 'fallback' && (
        <div
          className="absolute inset-0 p-5 flex flex-col justify-between text-left"
          style={{
            backgroundImage: `radial-gradient(circle at 82% 22%, ${project.accent}42 0%, ${project.accentSecondary}16 48%, #0B0A10 100%)`,
          }}
        >
          <div className="flex items-center justify-between gap-2">
            <span
              className="px-2.5 py-0.5 rounded-full font-mono-tech text-[10px] font-bold text-[#08080A]"
              style={{ backgroundColor: project.accentSecondary }}
            >
              P.01 Cover
            </span>
            <span className="font-mono-tech text-[10px] text-white/55">
              {asset.pageCount} {isHandbook ? 'pages' : 'slides'}
            </span>
          </div>
          <div>
            <p className="font-syne text-base sm:text-lg font-extrabold text-white leading-snug text-balance">
              {asset.title}
            </p>
            {asset.bookmarks?.[0]?.note && (
              <p className="mt-1 text-[11px] text-white/65 line-clamp-2 text-pretty">
                {asset.bookmarks[0].note}
              </p>
            )}
          </div>
        </div>
      )}

      {/* Subtle Hover Action Pill Over Live Cover */}
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-black/25 opacity-80 group-hover/deck:opacity-100 transition-opacity" />
      <div className="pointer-events-none absolute bottom-3 left-3 right-3 flex items-center justify-between gap-2">
        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#09090E]/85 border border-white/15 font-mono-tech text-[10px] font-semibold text-white">
          <Lock className="w-2.5 h-2.5 text-[#F4EF81]" />
          <span>Cover preview · P.01</span>
        </span>
        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-white text-[#08080A] font-mono-tech text-[10px] font-bold transition-transform duration-200 group-hover/deck:scale-105">
          <Maximize2 className="w-2.5 h-2.5" />
          <span>Read</span>
        </span>
      </div>
    </div>
  );
};

const DesignPdfDeckCard = ({ asset, project, onOpenReader }) => {
  const isHandbook = (asset.pageCount || 0) >= 10;

  return (
    <div
      onContextMenu={(e) => e.preventDefault()}
      className={`${
        asset.span || 'sm:col-span-2'
      } perf-card group/deck rounded-2xl overflow-hidden bg-[#0E0E14] border border-white/12 hover:border-white/28 transition-colors duration-200 flex flex-col select-none`}
    >
      {/* Split Top Preview: Live Page 1 Cover + Editorial Summary & CTA */}
      <div
        className="relative p-5 sm:p-6 grid grid-cols-1 md:grid-cols-12 gap-5 sm:gap-6 items-center overflow-hidden"
        style={{
          backgroundImage: `radial-gradient(circle at 86% 18%, ${project.accent}32 0%, ${project.accentSecondary}12 42%, transparent 72%)`,
        }}
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-20"
          style={{
            backgroundImage:
              'linear-gradient(to right, rgba(255,255,255,0.06) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.06) 1px, transparent 1px)',
            backgroundSize: '32px 32px',
          }}
        />

        {/* Live View-Only Page 1 Cover Thumbnail */}
        <button
          type="button"
          onClick={() => onOpenReader(asset, 1)}
          className="relative z-10 md:col-span-6 w-full text-left cursor-pointer focus:outline-none focus:ring-2 focus:ring-[#F4EF81] rounded-xl transition-transform duration-300 group-hover/deck:scale-[1.015]"
        >
          <PdfCoverPreview asset={asset} project={project} />
        </button>

        {/* Right Info & Reader Trigger */}
        <div className="relative z-10 md:col-span-6 flex flex-col justify-between space-y-4">
          <div className="space-y-2.5">
            <div className="flex flex-wrap items-center gap-2">
              <span
                className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full font-mono-tech text-[10px] font-bold tracking-wide text-[#08080A]"
                style={{ backgroundColor: project.accentSecondary }}
              >
                {isHandbook ? (
                  <BookOpen className="w-3 h-3" />
                ) : (
                  <FileText className="w-3 h-3" />
                )}
                <span>{asset.docKind || 'PDF Publication'}</span>
              </span>

              <span className="px-2.5 py-1 rounded-full bg-white/10 border border-white/15 font-mono-tech text-[10px] font-semibold text-white">
                {asset.pageCount} {isHandbook ? 'pages' : 'slides'}
              </span>

              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-white/[0.06] border border-white/12 font-mono-tech text-[10px] font-medium text-white/70">
                <Lock className="w-2.5 h-2.5 text-[#F4EF81]" />
                <span>View only</span>
              </span>
            </div>

            <h4 className="font-syne text-lg sm:text-2xl font-extrabold text-white tracking-tight text-balance">
              {asset.title}
            </h4>

            <p className="text-xs sm:text-sm text-white/70 leading-relaxed text-pretty">
              {asset.caption}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 pt-1">
            <button
              type="button"
              onClick={() => onOpenReader(asset, 1)}
              className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-full bg-white hover:bg-[#F4EF81] text-[#08080A] font-mono-tech text-xs font-bold tracking-wide shadow-[0_10px_28px_rgba(0,0,0,0.45)] transition-all active:scale-[0.97] cursor-pointer"
            >
              {isHandbook ? (
                <BookOpen className="w-4 h-4" />
              ) : (
                <Maximize2 className="w-4 h-4" />
              )}
              <span>{isHandbook ? 'Open booklet reader' : 'Open slide deck'}</span>
            </button>

            <span className="font-mono-tech text-[10px] text-white/45">
              Protected preview · no download
            </span>
          </div>
        </div>
      </div>

      {/* Quick-Jump Section Bookmarks */}
      {asset.bookmarks?.length > 0 && (
        <div className="px-5 sm:px-6 py-4 bg-[#0A0A0F] border-t border-white/10 space-y-2.5">
          <p className="font-mono-tech text-[10px] font-semibold tracking-[0.12em] text-white/45">
            Quick jump to section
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
      {/* Top Studio Reader Toolbar (View-Only - No Download or Raw File Links) */}
      <div className="flex flex-wrap items-center justify-between gap-3 px-4 sm:px-7 py-3.5 border-b border-white/10 bg-[#0D0D13] shrink-0">
        <div className="flex items-center gap-3 min-w-0">
          <span
            className="px-2.5 py-1 rounded-full font-mono-tech text-[10px] font-bold text-[#08080A] shrink-0"
            style={{ backgroundColor: project?.accentSecondary || '#F4EF81' }}
          >
            {asset.docKind || 'Slide Reader'}
          </span>
          <div className="truncate">
            <p className="text-xs sm:text-sm font-semibold text-white truncate">
              {asset.title}
            </p>
            <p className="font-mono-tech text-[10px] text-white/50 truncate">
              {project?.title} · Page {page} of {totalPages}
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
            <span>View only</span>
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
            <p className="font-mono-tech text-[10px] font-semibold tracking-[0.12em] text-white/45 mb-2.5 hidden lg:block">
              Sections &amp; chapters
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
                <p className="font-mono-tech text-xs text-white/70 tracking-wide">
                  Loading protected deck...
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
                  className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full font-mono-tech text-[10px] font-bold text-[#08080A]"
                  style={{
                    backgroundColor: project?.accentSecondary || '#F4EF81',
                  }}
                >
                  <Lock className="w-3 h-3" />
                  <span>
                    Page {String(page).padStart(2, '0')} /{' '}
                    {String(totalPages).padStart(2, '0')} · View-only preview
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
                Use arrow keys or swipe · View only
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
            <span>{isVertical ? '9:16 reel' : '16:9 film'}</span>
          </span>

          <span className="font-mono-tech text-[10px] font-semibold tracking-wide text-white/85 px-2.5 py-1 rounded-full bg-[#09090E]/80">
            Watch film ↗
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
  contextLabel = 'Video Production',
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
            className="px-2.5 py-1 rounded-full font-mono-tech text-[10px] font-bold text-[#08080A] shrink-0"
            style={{ backgroundColor: video.accentSecondary || '#F4EF81' }}
          >
            {video.ownershipBadge || 'Video'}
          </span>
          <div className="truncate">
            <p className="font-mono-tech text-[10px] tracking-wide text-white/50 truncate">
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
            <span className="hidden sm:inline">YouTube</span>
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
            <p className="font-mono-tech text-[11px] text-[#F4EF81] tracking-wide">
              Role: {video.role} · {video.year}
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
                <span>Prev</span>
              </button>
              <button
                type="button"
                onClick={() => onNavigate(1)}
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-[#F4EF81] hover:bg-[#FAF6A2] font-mono-tech text-[11px] font-bold text-[#08080A] cursor-pointer"
              >
                <span>Next</span>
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
                Case {project.number}
              </span>
              <div className="truncate">
                <p className="font-syne text-sm sm:text-base font-bold text-white truncate">
                  {project.title}
                </p>
                <p className="font-mono-tech text-[10px] sm:text-[11px] text-white/55 truncate">
                  {project.client} · {totalAssetsCount} items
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
                  className="font-mono-tech text-xs tracking-wide mb-2 text-balance"
                  style={{ color: project.accentSecondary }}
                >
                  {project.subtitle}
                </p>
                <h2 className="font-syne text-3xl sm:text-5xl font-extrabold tracking-tight leading-[1.06] text-balance">
                  {project.title}
                </h2>
                <p className="mt-4 text-sm sm:text-base text-white/80 leading-relaxed max-w-3xl text-pretty">
                  {project.summary}
                </p>
              </div>

              {/* Project Metadata Strip */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="rounded-2xl bg-white/[0.04] border border-white/10 p-4">
                  <p className="font-mono-tech text-[10px] tracking-wide text-white/45">
                    Client / Context
                  </p>
                  <p className="mt-1 text-xs sm:text-sm font-medium text-white">
                    {project.client}
                  </p>
                </div>

                <div className="rounded-2xl bg-white/[0.04] border border-white/10 p-4">
                  <p className="font-mono-tech text-[10px] tracking-wide text-white/45">
                    Creative Role
                  </p>
                  <p className="mt-1 text-xs sm:text-sm font-medium text-white">
                    {project.role}
                  </p>
                </div>

                <div className="rounded-2xl bg-white/[0.04] border border-white/10 p-4">
                  <p className="font-mono-tech text-[10px] tracking-wide text-white/45 mb-2">
                    Color Palette (click to copy)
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
                  className="font-mono-tech text-[11px] font-semibold tracking-wide mb-2"
                  style={{ color: project.accentSecondary }}
                >
                  Scope &amp; creative note
                </p>
                <p className="text-sm text-white/85 leading-relaxed text-pretty">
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
              {project.chapters.map((chapter) => {
                const isSocialBleed = chapter.layout === 'social-bleed';
                const gridColsClass = isSocialBleed
                  ? 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5'
                  : 'grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-5';

                return (
                  <section key={chapter.index} className="space-y-4">
                    <div className="flex flex-wrap items-end justify-between gap-2 pb-3 border-b border-white/10">
                      <div>
                        <p
                          className="font-mono-tech text-[11px] font-semibold tracking-wide"
                          style={{ color: project.accentSecondary }}
                        >
                          Part {chapter.index}
                        </p>
                        <h3 className="font-syne text-xl sm:text-2xl font-bold text-white mt-0.5 text-balance">
                          {chapter.title}
                        </h3>
                      </div>
                      <p className="text-xs text-white/60 max-w-md text-pretty">
                        {chapter.description}
                      </p>
                    </div>

                    <div className={`grid ${gridColsClass}`}>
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
                            } perf-card group relative rounded-2xl overflow-hidden bg-[#060609] border border-white/10 hover:border-white/35 transition-all duration-300 flex flex-col`}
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
                                  stageBg={asset.stageBg || ''}
                                  floatMotion={Boolean(asset.floatMotion)}
                                  imgClassName={asset.imgClassName || ''}
                                />
                              </div>

                              {/* Optional Role / Contribution Pill (e.g. My craft · Character) */}
                              {asset.creditBadge && (
                                <span
                                  className={`absolute top-3 left-3 z-20 inline-flex items-center gap-1 px-2.5 py-1 rounded-full font-mono-tech text-[10px] font-bold tracking-wide shadow-lg ${
                                    asset.creditHighlight
                                      ? 'text-[#08080A]'
                                      : 'bg-[#09090E]/82 border border-white/20 text-white/90'
                                  }`}
                                  style={
                                    asset.creditHighlight
                                      ? {
                                          backgroundColor:
                                            project.accentSecondary || '#F4EF81',
                                        }
                                      : undefined
                                  }
                                >
                                  {asset.creditBadge}
                                </span>
                              )}

                              <span className="absolute top-3 right-3 z-20 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#09090E]/82 border border-white/20 font-mono-tech text-[10px] text-white opacity-0 group-hover:opacity-100 transition-opacity duration-200">
                                <Maximize2 className="w-3 h-3" />
                                <span>Zoom</span>
                              </span>

                              {/* Sleek Full-Bleed Overlay Caption on Social Bleed Grids */}
                              {isSocialBleed && (
                                <div className="pointer-events-none absolute inset-x-0 bottom-0 z-10 p-3.5 bg-gradient-to-t from-black/85 via-black/45 to-transparent">
                                  <p className="text-xs font-semibold text-white leading-snug text-balance">
                                    {asset.title}
                                  </p>
                                </div>
                              )}
                            </button>

                            {!isSocialBleed && (
                              <figcaption className="px-4 py-3.5 bg-[#101015] border-t border-white/[0.07]">
                                <p className="text-xs sm:text-sm font-semibold text-white text-balance">
                                  {asset.title}
                                </p>
                                <p className="mt-1 text-xs text-white/60 leading-relaxed text-pretty">
                                  {asset.caption}
                                </p>
                              </figcaption>
                            )}
                          </figure>
                        )
                      )}
                    </div>
                  </section>
                );
              })}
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
              <span>Prev project</span>
            </button>

            <span className="font-mono-tech text-[11px] text-white/45 hidden sm:inline">
              {formatIndex(projectIndex)} / {formatIndex(totalProjects - 1)} ·
              Click any image to zoom
            </span>

            <button
              type="button"
              onClick={() => onNavigateProject(1)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs font-mono-tech font-bold text-[#08080A] transition-all hover:brightness-110 cursor-pointer"
              style={{ backgroundColor: project.accentSecondary }}
            >
              <span>Next project</span>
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
            <BrandLogo mode="creative" />
            <span className="font-mono-tech text-[11px] font-semibold tracking-wide text-white hidden sm:inline">
              {DESIGN_PROFILE.studioTag}
            </span>
          </button>

          <nav className="flex items-center gap-3 sm:gap-5 font-mono-tech text-[11px] sm:text-xs text-white/70">
            <button
              type="button"
              onClick={() => scrollCreative('creative-works')}
              className="hover:text-[#F4EF81] transition-colors cursor-pointer"
            >
              Works
            </button>
            <button
              type="button"
              onClick={() => scrollCreative('creative-videos')}
              className="hover:text-[#F4EF81] transition-colors cursor-pointer"
            >
              Videos
            </button>
            <button
              type="button"
              onClick={() => scrollCreative('creative-other')}
              className="hover:text-[#F4EF81] transition-colors cursor-pointer hidden sm:inline"
            >
              Other
            </button>
            <button
              type="button"
              onClick={() => scrollCreative('creative-craft')}
              className="hover:text-[#F4EF81] transition-colors cursor-pointer hidden md:inline"
            >
              Craft
            </button>
            <button
              type="button"
              onClick={() => scrollCreative('creative-contact')}
              className="hover:text-[#F4EF81] transition-colors cursor-pointer"
            >
              Contact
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
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/[0.06] border border-white/15 font-mono-tech text-[11px] tracking-wide text-white/85">
              <span className="w-2 h-2 rounded-full bg-[#E71024] animate-pulse" />
              <span>Design &amp; Visual Archive · 2024-2026</span>
            </div>

            <div className="inline-flex items-center gap-2 font-mono-tech text-[11px] text-white/55">
              <Layers className="w-3.5 h-3.5 text-[#F4EF81]" />
              <span>
                {CREATIVE_PROJECTS.length} projects · {CREATIVE_VIDEOS.length}{' '}
                films · {totalCuratedAssets} items
              </span>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-end">
            <div className="lg:col-span-8 min-w-0">
              <h1 className="font-syne text-3xl sm:text-5xl lg:text-[52px] xl:text-[60px] font-extrabold tracking-tight leading-[1.12] text-balance">
                <span className="block text-white">
                  {DESIGN_PROFILE.philosophyLine1}
                </span>
                <span className="block bg-gradient-to-r from-[#F4EF81] via-[#F97316] to-[#E71024] bg-clip-text text-transparent animate-gradient-flow pb-2 pr-1">
                  {DESIGN_PROFILE.philosophyLine2}
                </span>
              </h1>

              <div className="mt-7 flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={() => scrollCreative('creative-works')}
                  className="group inline-flex items-center gap-2 px-5 py-3 rounded-full bg-white hover:bg-[#F4EF81] text-[#08080A] font-mono-tech text-xs font-bold tracking-wide transition-all active:scale-[0.97] cursor-pointer"
                >
                  <span>Explore selected works</span>
                  <ArrowDown className="w-4 h-4 transition-transform group-hover:translate-y-0.5" />
                </button>

                <button
                  type="button"
                  onClick={() => scrollCreative('creative-videos')}
                  className="inline-flex items-center gap-2 px-5 py-3 rounded-full bg-white/[0.06] hover:bg-white/[0.12] border border-white/18 text-white font-mono-tech text-xs font-semibold tracking-wide transition-all cursor-pointer"
                >
                  <Film className="w-3.5 h-3.5 text-[#F4EF81]" />
                  <span>Watch films</span>
                </button>
              </div>
            </div>

            <aside className="lg:col-span-4 rounded-[26px] bg-[#111117]/90 border border-white/12 p-5 sm:p-6 space-y-4 shadow-[0_20px_50px_rgba(0,0,0,0.45)]">
              <div className="flex items-center justify-between">
                <span className="font-mono-tech text-[11px] font-semibold tracking-wide text-[#F4EF81]">
                  They call me Nam Hoang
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
                    className="px-2.5 py-1 rounded-full bg-white/[0.06] border border-white/10 font-mono-tech text-[10px] font-medium text-white/80"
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
                  className="inline-flex items-center gap-8 font-syne text-sm sm:text-base font-bold tracking-wide whitespace-nowrap text-white/85"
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
              <p className="font-mono-tech text-xs tracking-wide text-[#F4EF81] mb-2">
                01 · Selected case studies
              </p>
              <h2 className="font-syne text-3xl sm:text-5xl font-extrabold tracking-tight">
                Featured Works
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
                    className={`px-3.5 py-2 rounded-full font-mono-tech text-[11px] font-semibold tracking-wide transition-all active:scale-[0.97] cursor-pointer ${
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
                  `${imgCount} ${imgCount > 1 ? 'visuals' : 'visual'}`
                );
              }
              if (pdfCount > 0) {
                badgeParts.push(`${pdfCount} ${pdfCount > 1 ? 'decks' : 'deck'}`);
              }
              if (videoCount > 0) {
                badgeParts.push(
                  `${videoCount} ${videoCount > 1 ? 'films' : 'film'}`
                );
              }
              const assetBadgeText =
                badgeParts.length > 1
                  ? badgeParts.join(' · ')
                  : `${allProjectAssets.length} items`;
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
                      <span>Open case</span>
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

                      <h3 className="font-syne text-xl sm:text-2xl font-extrabold tracking-tight text-white group-hover:text-[#F4EF81] transition-colors text-balance">
                        {project.title}
                      </h3>

                      <p className="text-xs font-medium text-white/55 mt-0.5 text-balance">
                        {project.subtitle}
                      </p>

                      <p className="mt-3 text-xs sm:text-sm text-white/70 leading-relaxed line-clamp-2 text-pretty">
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
              <p className="font-mono-tech text-xs tracking-wide text-[#F4EF81] mb-2">
                02 · Event recaps &amp; stage screenings
              </p>
              <h2 className="font-syne text-2xl sm:text-4xl font-extrabold tracking-tight">
                Video Production
              </h2>
            </div>

            <span className="font-mono-tech text-[11px] text-white/50">
              {CREATIVE_VIDEOS.length}{' '}
              {CREATIVE_VIDEOS.length > 1 ? 'films' : 'film'} · Click to watch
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
              <p className="font-mono-tech text-[11px] tracking-wide text-white/50">
                Short-form &amp; vertical reels (9:16)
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
            2B. OTHER PROJECTS (UNCROPPED FULL IMAGE + 1 SHORT LINE)
        ==================================================================== */}
        <section
          id="creative-other"
          className="py-10 sm:py-14 scroll-mt-24 space-y-6"
        >
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="font-mono-tech text-xs tracking-wide text-[#F4EF81] mb-2">
                03 · Standalone pieces
              </p>
              <h2 className="font-syne text-2xl sm:text-4xl font-extrabold tracking-tight">
                Other Projects
              </h2>
            </div>

            <span className="font-mono-tech text-[11px] text-white/50">
              Click any piece to zoom
            </span>
          </div>

          <div
            className={`grid grid-cols-1 ${
              OTHER_CREATIVE_PROJECTS.length > 1 ? 'md:grid-cols-2' : ''
            } gap-6`}
          >
            {OTHER_CREATIVE_PROJECTS.map((item) => {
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
                <figure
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
                  className="perf-card group relative rounded-[24px] bg-[#101015] border border-white/12 hover:border-white/35 overflow-hidden transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_24px_64px_rgba(0,0,0,0.7)] cursor-pointer focus:outline-none focus:ring-2 focus:ring-[#F4EF81]"
                >
                  {/* Full Uncropped Natural Aspect Image */}
                  <div className="relative w-full overflow-hidden bg-black">
                    <div className="w-full transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.02]">
                      <DesignAssetImage
                        src={item.src}
                        alt={item.title}
                        projectId={item.id}
                        accent={item.accent}
                        accentSecondary={item.accentSecondary}
                        fit="natural"
                        bg={item.bg || '#0A0A0F'}
                      />
                    </div>

                    <span className="absolute top-3.5 right-3.5 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#09090E]/82 border border-white/20 font-mono-tech text-[10px] font-semibold text-white opacity-0 group-hover:opacity-100 transition-opacity duration-200">
                      <Maximize2 className="w-3 h-3" />
                      <span>{item.type === 'pdf' ? 'Open PDF' : 'Zoom'}</span>
                    </span>
                  </div>

                  {/* Single Clean Line Caption */}
                  <figcaption className="px-5 py-3.5 border-t border-white/10 bg-[#101015] flex items-center justify-between gap-4">
                    <p className="text-xs sm:text-sm text-white/85 truncate">
                      {item.oneLiner || item.title}
                    </p>
                    <ArrowUpRight className="w-4 h-4 text-white/45 group-hover:text-[#F4EF81] shrink-0 transition-colors" />
                  </figcaption>
                </figure>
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
                  <p className="font-mono-tech text-[11px] tracking-wide text-[#F4EF81]">
                    04 · Daily toolkit
                  </p>
                  <h3 className="font-syne text-xl sm:text-2xl font-bold tracking-tight">
                    Tools of the trade
                  </h3>
                </div>
              </div>

              <p className="font-mono-tech text-[11px] text-white/50">
                Vector, print, motion, and occasional 3D experiments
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
                    <span className="font-mono-tech text-[10px] tracking-wide text-white/40">
                      Core tool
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
                <p className="font-mono-tech text-xs tracking-wide text-[#F4EF81] mb-3">
                  05 · Say hello
                </p>
                <h2 className="font-syne text-3xl sm:text-5xl font-extrabold tracking-tight leading-[1.08]">
                  Always up for ideas that are
                  <span className="block text-stroke-white">
                    anything but boring.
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
                  className="inline-flex items-center justify-center gap-2 px-5 py-3.5 rounded-full bg-white/10 hover:bg-white/20 border border-white/20 text-white font-mono-tech text-xs font-bold tracking-wide transition-all cursor-pointer"
                >
                  <span>Switch to Business</span>
                  <ArrowRight className="w-4 h-4 text-[#F4EF81]" />
                </button>
              </div>
            </div>

            <div className="mt-10 pt-6 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-2 font-mono-tech text-[11px] text-white/45">
              <span>
                &copy; {new Date().getFullYear()} {PROFILE.name} · Design Archive
              </span>
              <span>Hanoi, Vietnam</span>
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
          title: 'Other Projects',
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
          title: 'Other Projects',
          accent: '#EE0033',
          accentSecondary: '#FDA4AF',
        }}
        onClose={() => setOtherPdfState(null)}
      />

      <VideoCinemaModal
        videos={CREATIVE_VIDEOS}
        currentIndex={activeVideoIndex}
        contextLabel="Video Production"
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
  const [portfolioMode, setPortfolioMode] = useState(() =>
    typeof window !== 'undefined'
      ? getModeFromPath(window.location.pathname, window.location.hash)
      : 'business'
  ); // 'business' (/business) | 'creative' (/portfolio)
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

  // Sync browser tab title & favicon (/public/logo.svg) with active mode
  useEffect(() => {
    document.title =
      portfolioMode === 'creative'
        ? 'Nam Hoang - Design Portfolio'
        : `${PROFILE.name} - Business Portfolio`;

    if (PROFILE.logoUrl) {
      let link = document.querySelector("link[rel~='icon']");
      if (!link) {
        link = document.createElement('link');
        link.rel = 'icon';
        document.head.appendChild(link);
      }
      link.type = 'image/svg+xml';
      link.href = PROFILE.logoUrl;
    }
  }, [portfolioMode]);

  // Normalize root URL (/) to /business and handle browser Back/Forward navigation
  useEffect(() => {
    if (window.location.pathname === '/' || window.location.pathname === '') {
      syncBrowserUrl(portfolioMode, 'replace');
    }

    const handlePopState = () => {
      const nextMode = getModeFromPath(
        window.location.pathname,
        window.location.hash
      );
      setModalExpId(null);
      setCvOpen(false);
      setHoveredIndex(null);
      setPortfolioMode(nextMode);
      window.scrollTo({ top: 0, behavior: 'auto' });
    };

    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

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
        syncBrowserUrl(targetMode, 'push');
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
                <BrandLogo mode="business" />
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