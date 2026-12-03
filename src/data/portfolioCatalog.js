export const PROFILE = {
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
export const COMPETENCY_TAGS = [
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
export const EXPERIENCES = [
  {
    id: 'viettel-group',
    company: 'Viettel Group',
    subUnit: 'Employer Branding & Talent Acquisition',
    role: 'Employer Branding Intern',
    period: 'Mar 2026 – Oct 2026',
    workplaceImage: '/image_workplace/viettel.jpg',
    workplaceCaption: 'Viettel Group — Talent Program Auditorium',
    accentGlow:
      'radial-gradient(circle at 82% 18%, rgba(56, 189, 248, 0.34) 0%, rgba(79, 70, 229, 0.24) 42%, transparent 72%)',
    spotlightColor: 'rgba(99, 102, 241, 0.24)',
    previewSummary:
      'Co-executed 134 recruitment assets (24.9M+ views & impressions) and end-to-end event communications for Viettel Talent 2026 and Viettel AI Race 2026.',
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
        {
          value: '24.9M+',
          label: 'Views & Impressions',
          subtext: 'Viettel Careers FB & LinkedIn',
        },
        {
          value: '+52.6K',
          label: 'New Followers',
          subtext: '97.1% organic · 6.20% LinkedIn ER',
        },
        {
          value: '12,000+',
          label: 'Viettel Talent 2026 Apps',
          subtext: '14.9M+ views · 800+ selected',
        },
        {
          value: '2,863',
          label: 'AI Race 2026 Contestants',
          subtext: '2.23x YoY · 39 press/TV features',
        },
      ],
      highlights: [
        {
          label: 'Core Employer Branding Ecosystem (FB & LinkedIn)',
          detail:
            'Co-executed 134 content assets across Viettel Careers (Facebook) and Viettel Group (LinkedIn), driving 24.9M+ views & impressions, 388.5K+ page visits, 186.3K+ clicks, and +52.6K followers (97.1% organic; 6.20% organic ER on LinkedIn).',
        },
        {
          label: 'Viettel Talent 2026',
          detail:
            'Supported multi-wave recruitment communications generating 14.9M+ views and converting interest into 12,000+ applications with 800+ fellows selected nationwide.',
        },
        {
          label: 'Viettel AI Race 2026 & Live Event Execution',
          detail:
            'Delivered 5.16M+ campaign views and 39 press/TV features to attract 2,863 contestants (2.23x YoY), alongside end-to-end event planning, stage screening videos, and live technical/LED execution.',
        },
      ],
      qualitative:
        'Quantified performance spotlights our primary acquisition ecosystem (Viettel Careers on Facebook and Viettel Group on LinkedIn), complemented by supporting YouTube event films and live stage/LED production.',
    },
  },
  {
    id: 'ftu-admissions',
    company: 'Foreign Trade University',
    subUnit: 'Office of Training Management',
    role: 'Campus Communications & Event Collaborator',
    period: 'Nov 2024 – Oct 2025',
    workplaceImage: '/image_workplace/qldt.jpg',
    workplaceCaption: 'FTU Office of Training Management — Admissions Outreach Booth',
    accentGlow:
      'radial-gradient(circle at 82% 18%, rgba(99, 102, 241, 0.36) 0%, rgba(168, 85, 247, 0.22) 45%, transparent 72%)',
    spotlightColor: 'rgba(129, 140, 248, 0.24)',
    previewSummary:
      'Managed official admissions communications (3.06M+ views, 45.3K+ link clicks) and co-organized FTU Open Day 2025 for 1,000+ on-site attendees.',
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
        {
          value: '3.06M+',
          label: 'Admissions Fanpage Views',
          subtext: 'Tuyển sinh ĐH Ngoại thương',
        },
        {
          value: '567.5K+',
          label: 'Page Visits',
          subtext: '18.57% visit-to-view rate',
        },
        {
          value: '45.3K+',
          label: 'Application Link Clicks',
          subtext: '1.48% CTR · 90.9% May–Aug peak',
        },
        {
          value: '1,000+',
          label: 'FTU Open Day Attendees',
          subtext: 'Co-organized on-campus event',
        },
      ],
      highlights: [
        {
          label: 'Official Admissions Fanpage Growth',
          detail:
            'Managed content execution on Tuyển sinh Trường Đại học Ngoại thương to 3.06M+ views, 567.5K+ page visits (18.57% Visit/View), and 45.3K+ outbound link clicks (1.48% CTR).',
        },
        {
          label: 'Peak Enrollment Conversion',
          detail:
            'Concentrated 90.9% of total link clicks during the May–August admissions peak, routing prospective students directly to official application portals.',
        },
        {
          label: 'On-Campus Outreach (FTU Open Day 2025)',
          detail:
            'Co-organized FTU Open Day 2025, engaging 1,000+ in-person prospective students and parents alongside aligned updates on YouTube and Zalo.',
        },
      ],
      qualitative:
        'Digital metrics reflect the official Facebook admissions hub—our primary driver of applicant portal traffic—supported by cross-channel communications on YouTube, Zalo, and live campus events.',
    },
  },
  {
    id: 'ftu-community-forum',
    company: 'FTU Community Forum',
    subUnit: 'Media Department',
    role: 'Deputy of Media Department',
    period: 'Nov 2024 – Oct 2025',
    workplaceImage: '/image_workplace/nhts2025.jpeg',
    workplaceCaption: 'FTU Community Forum — Organizing Crew at NHTS 2025',
    accentGlow:
      'radial-gradient(circle at 82% 18%, rgba(14, 165, 233, 0.34) 0%, rgba(16, 185, 129, 0.2) 45%, transparent 72%)',
    spotlightColor: 'rgba(14, 165, 233, 0.24)',
    previewSummary:
      'Led creative & content operations to 6.24M+ organic views and +11.1K followers, scaling quarterly views by 4.55x and followers by 4.60x.',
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
        {
          value: '6.24M+',
          label: 'Organic Fanpage Views',
          subtext: '100% organic community reach',
        },
        {
          value: '641.3K+',
          label: 'Page Visits',
          subtext: '10.62% visit-to-view rate',
        },
        {
          value: '+11.1K',
          label: 'New Organic Followers',
          subtext: '4.60x quarterly follower growth',
        },
        {
          value: '4.55x',
          label: 'Quarterly Views Scaling',
          subtext: 'Sustained YoY cadence lift',
        },
      ],
      highlights: [
        {
          label: 'Flagship Community Platform (FTU Forum Fanpage)',
          detail:
            'Led creative and editorial execution on Diễn đàn sinh viên Trường Đại học Ngoại thương FTU Forum to 6.24M+ organic views, 641.3K+ visits (10.62% Visit/View), and +11.1K followers.',
        },
        {
          label: 'Quarterly Growth Acceleration',
          detail:
            'Established structured content calendars and visual direction across the media team, scaling quarterly views by 4.55x and quarterly follower acquisition by 4.60x.',
        },
      ],
      qualitative:
        'Quantified results capture our flagship Facebook community page—the central hub for student engagement—supplemented by supporting video and cross-platform visual deliverables.',
    },
  },
];

// ============================================================================
// 1B. REAL DESIGN PORTFOLIO DATA - NAM HOANG (CURATED ARCHIVE)
// 100% English copy for clean Syne typography, factual scope, zero em-dashes.
// ============================================================================

export const DESIGN_PROFILE = {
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
      rating: 4.5,
      role: 'Vector key visuals, custom type, and print layouts',
      accent: '#FF9A00',
    },
    {
      code: 'Ps',
      name: 'Photoshop',
      rating: 4,
      role: 'Photo compositing, lighting polish, and mockups',
      accent: '#31A8FF',
    },
    {
      code: 'Pr',
      name: 'Premiere Pro',
      rating: 3,
      role: 'Event recaps, narrative pacing, and video editing',
      accent: '#9999FF',
    },
    {
      code: '3D',
      name: 'Blender',
      rating: 2.5,
      role: 'Experimental 3D visuals and spatial graphics',
      accent: '#F5792A',
    },
  ],
};

export const DESIGN_FILTER_CATEGORIES = [
  { id: 'all', label: 'All works' },
  { id: 'branding-kv', label: 'Branding & KV' },
  { id: 'social', label: 'Social' },
  { id: 'posm-print', label: 'POSM & Print' },
  { id: 'decks-editorial', label: 'Decks & Handbooks' },
];

export const CREATIVE_PROJECTS = [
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
        title: 'Social Campaign Rollout - Live Facebook Previews',
        description:
          'Interactive mobile (1:1 posts) and MacBook (16:9 notices) Facebook feed simulation. Let it auto-glide, scroll manually, or click any post to inspect full-size.',
        layout: 'facebook-mockups',
        fbPage: {
          name: 'Viettel Careers',
          badge: 'VC',
          accent: '#EE0033',
          urlPath: 'facebook.com/ViettelCareers',
          mobileLabel: 'Mobile Feed · Square Posts (1:1)',
          desktopLabel: 'MacBook Feed · Widescreen Notices (16:9)',
        },
        assets: [
          {
            device: 'mobile',
            src: '/viettel/viettelairace2026-ads_post.jpg',
            title: 'Registration Ad - 780M\u00A0VND Prize Pool',
            caption:
              'Square acquisition visual highlighting the NLP, CV, and LLM tracks alongside the QR code and 30/07/2026 deadline.',
            fbTime: 'Sponsored · Global',
            fbText:
              'Viettel AI Race 2026 is open for registration - 780M\u00A0VND total prize pool across NLP, CV, and LLM tracks. Deadline: 30/07/2026.',
            fbStats: { likes: '1.8K', comments: '142', shares: '316' },
            fit: 'cover',
            bg: '#120306',
          },
          {
            device: 'mobile',
            src: '/viettel/viettelairace2026-post1.jpg',
            title: 'Team Benefits - Semi-Finals & Finals',
            caption:
              'Two-column breakdown covering NVIDIA\u00A0H200\u00A0GPU access, real Viettel datasets, and sponsored travel for the Da\u00A0Nang finals.',
            fbTime: '2d · Public',
            fbText:
              'Perks for teams advancing to Semi-Finals & Finals: dedicated NVIDIA\u00A0H200\u00A0GPU, real Viettel datasets, and fully sponsored Da\u00A0Nang hackathon trip.',
            fbStats: { likes: '1.2K', comments: '89', shares: '204' },
            fit: 'cover',
            bg: '#120306',
          },
          {
            device: 'mobile',
            src: '/viettel/viettelairace2026-post5.jpg',
            title: 'Journey Recap - From\u00A0The\u00A0Start',
            caption:
              'Preliminary milestone card visualizing 2,893 contestants, 1,628 teams, 138 national/international awardees, and 14\u00A0countries.',
            fbTime: '5d · Public',
            fbText:
              'Looking back from the start: 2,893 contestants, 1,628 teams, 138 awardees, and participants from 14\u00A0countries.',
            fbStats: { likes: '2.1K', comments: '164', shares: '278' },
            fit: 'cover',
            bg: '#120306',
          },
          {
            device: 'mobile',
            src: '/viettel/viettelairace2026-post4.jpg',
            title: 'Weekly Top-1 Reward Announcement',
            caption:
              'Bold 3D display lettering spotlighting weekly leaderboard prizes for Week\u00A002 and Week\u00A003 of the preliminary round.',
            fbTime: '1w · Public',
            fbText:
              'Leaderboard boost rewards for Top\u00A01 teams in Week\u00A002 (16/07) and Week\u00A003 (23/07) of the Preliminary Round.',
            fbStats: { likes: '940', comments: '67', shares: '112' },
            fit: 'cover',
            bg: '#120306',
          },
          {
            device: 'desktop',
            src: '/viettel/viettelairace2026-post3.jpg',
            title: 'Official Q&A & Support Channels',
            caption:
              'Widescreen guide directing contestants to the Competition Forum, Facebook Group, and Viettel Careers Fanpage.',
            fbTime: '3d · Public',
            fbText:
              'Need technical or rule support? Reach the organizing team via our 3 official channels: competition.viettel.com, Viettel AI Race Group, or Viettel Careers Fanpage.',
            fbStats: { likes: '760', comments: '54', shares: '138' },
            fit: 'cover',
            bg: '#120306',
          },
          {
            device: 'desktop',
            src: '/viettel/viettelairace2026-post2.jpg',
            title: 'Competition Rules Notice',
            caption:
              'Clean white announcement card framed by the campaign visual system for quick, readable rule clarifications.',
            fbTime: '6d · Public',
            fbText:
              'Official Notice: Data standardization and medical entity recognition methods fall within the exam evaluation scope and will not be answered further to ensure fairness.',
            fbStats: { likes: '615', comments: '41', shares: '95' },
            fit: 'cover',
            bg: '#120306',
          },
        ],
      },
      {
        index: '02',
        title: 'Press Conference Slide Deck (6\u00A0Slides)',
        description:
          'Widescreen briefing deck I designed for the Viettel AI Race 2026 press launch.',
        layout: 'single',
        assets: [
          {
            type: 'pdf',
            renderMode: 'led-deck',
            docKind: 'Stage LED Deck',
            pageCount: 6,
            src: '/viettel/viettelairace2026-slides_show_hopbao.pdf',
            title: 'Viettel AI Race 2026 - Press Conference Deck',
            caption:
              '6-slide widescreen presentation deck crafted for the Viettel AI Race 2026 press conference.',
            span: 'sm:col-span-2',
            aspect: 'aspect-[16/9]',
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
          'Interactive 30-page printed publication introducing Viettel Digital Talent and Viettel Future Changemakers.',
        layout: 'single',
        assets: [
          {
            type: 'pdf',
            renderMode: 'handbook',
            docKind: '30-Page Handbook',
            pageCount: 30,
            src: '/viettel/vietteltalent-handbook.pdf',
            title: 'Viettel Talent 2026 - Official Program Handbook',
            caption:
              '30-page editorial handbook covering Viettel Digital Talent and Viettel Future Changemakers curricula, mentors, and initiatives.',
            span: 'sm:col-span-2',
            aspect: 'aspect-[16/10]',
          },
        ],
      },
      {
        index: '02',
        title: 'VFC 2024 Closing Ceremony Slides (3\u00A0Slides)',
        description:
          'Widescreen stage slides designed for the Viettel Future Changemakers Closing Ceremony.',
        layout: 'single',
        assets: [
          {
            type: 'pdf',
            renderMode: 'led-deck',
            docKind: 'Stage LED Deck',
            pageCount: 3,
            src: '/viettel/begiangvfc2024-slides_show.pdf',
            title: 'Viettel Future Changemakers - Closing Ceremony Slides',
            caption:
              '3-slide widescreen LED stage deck created for the Viettel Future Changemakers Closing Ceremony.',
            span: 'sm:col-span-2',
            aspect: 'aspect-[16/9]',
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
        title: 'Live KV Narrative - The Breakthrough Throw',
        description:
          'Hover any layer to spotlight it and read its craft note right beside it, or click to zoom.',
        layout: 'narrative',
        sceneType: 'bullseye-throw',
        bgSrc: '/forum/bullseye-background.png',
        assets: [
          {
            slot: 'mecha',
            src: '/forum/bullseye-kv-nhanvat.png',
            title: 'Mecha Mascot Character',
            caption:
              'My vector illustration inspired by the 1979 Gundam RX-78, customized with subtle FTU Forum emblem cues and posed mid-throw.',
            creditBadge: 'My craft · Character',
            creditHighlight: true,
          },
          {
            slot: 'dart',
            src: '/forum/bullseye-kv-phitieu.png',
            title: 'Missile-Style Dart',
            caption:
              'My projectile illustration blending dart geometry with mecha missile thrusters and motion streaks for velocity.',
            creditBadge: 'My craft · Dart',
            creditHighlight: true,
          },
          {
            slot: 'dartboard',
            src: '/forum/bullseye-kv-dartboard.png',
            title: 'Shattered Dartboard',
            caption:
              'Fractured target board absorbing the direct hit - anchoring the breakthrough spirit of Gen 19 recruitment.',
            creditBadge: 'Collab KV',
          },
          {
            slot: 'title',
            src: '/forum/bullseye-kv-text.png',
            title: 'Event Wordmark - Gaoranger Vibe',
            caption:
              'Super Sentai Gaoranger-inspired title lockup with a stylized dart replacing the apostrophe.',
            creditBadge: 'Collab KV · Type',
          },
        ],
      },
      {
        index: '02',
        title: 'Key Visuals & Digital Rollout',
        description:
          'Completed campaign key visuals and digital social rollout. Hover any frame for notes or click to zoom.',
        layout: 'hover-bleed',
        assets: [
          {
            src: '/forum/bullseye-kv-back.jpg',
            title: 'Widescreen Recruitment Cover',
            caption:
              'Collaborative campaign banner uniting my mecha mascot and dart with the shattered dartboard and recruitment timeline.',
            creditBadge: 'Collab KV · 16:9',
            fit: 'cover',
            bg: '#08080C',
            span: 'sm:col-span-2 lg:col-span-8',
            aspect: 'aspect-[16/9]',
          },
          {
            src: '/forum/bullseye-kv-avt.jpg',
            title: 'Square Key Visual & Event Avatar',
            caption:
              'Compact square lockup tailored for social announcements and event profile thumbnails.',
            creditBadge: 'Collab KV · 1:1',
            fit: 'cover',
            bg: '#08080C',
            span: 'sm:col-span-2 lg:col-span-4',
            aspect: 'aspect-square lg:aspect-auto lg:h-full',
          },
          {
            src: '/forum/bullseye-socialpost.png',
            title: 'Social Media & Campus Booth Highlights',
            caption:
              'Instagram feed visuals, interview schedule cards, application reminders, and live campus booth snapshots I designed solo.',
            creditBadge: 'Solo design · Digital',
            fit: 'stage',
            stageBg:
              'radial-gradient(circle at 50% 20%, rgba(29,53,87,0.52) 0%, rgba(231,16,36,0.22) 55%, #08090D 100%)',
            span: 'sm:col-span-2 lg:col-span-12',
            aspect: 'aspect-[16/8.2]',
          },
        ],
      },
      {
        index: '03',
        title: 'Offline Print POSM & Merch (Solo)',
        description:
          'Auto-trimmed print and merch collectibles grounded on one baseline at realistic physical scale. Hover any item for notes or click to zoom.',
        layout: 'item-showcase',
        sceneType: 'bullseye-armory',
        assets: [
          {
            slot: 'flyer',
            src: '/forum/bullseye-flyer.png',
            title: 'Tri-Fold Recruitment Flyer',
            scaleTag: 'A4 Tri-Fold Print',
            caption:
              'Folded print guide covering annual club activities, four department intros, and interview milestones.',
            creditBadge: 'Solo design',
          },
          {
            slot: 'sticker',
            src: '/forum/bullseye-sticker.png',
            title: 'Die-Cut Sticker Pack',
            scaleTag: 'Zip-Lock Collectible',
            caption:
              'Mecha emblem and wordmark decals packaged in matte zip-lock sleeves for booth giveaways.',
            creditBadge: 'Solo design',
          },
          {
            slot: 'keychain',
            src: '/forum/bullseye-keychain.png',
            title: 'Acrylic Dart Keychains',
            scaleTag: '5cm Acrylic Charm',
            caption:
              'Dual-colorway (orange and crimson) charms adapted directly from my missile-dart illustration.',
            creditBadge: 'Solo design',
            creditHighlight: true,
          },
        ],
      },
    ],
  },
  {
    id: 'nhts-ftu-2025',
    number: '04',
    orgBadge: 'FTU',
    title: 'FTU Open Day 2025',
    subtitle: 'Voyage\u00A0to\u00A0the\u00A0Open\u00A0Sea - Solo Event Identity',
    client: 'Foreign Trade University · FTU Open Day 2025',
    role: 'Solo Key Visual · Event Branding · Handbook · POSM',
    year: '2025',
    categories: ['branding-kv', 'posm-print'],
    accent: '#38BDF8',
    accentSecondary: '#F97316',
    coverSrc: '/forum/nhts2025-kv-back.jpg',
    coverFit: 'cover',
    coverBg: '#080B12',
    coverLabel: 'FTU Open Day 2025 - Solo Key Visual Cover',
    summary:
      'My first solo large-scale key visual for FTU Open Day 2025 - centered on a container ship setting sail across backdrops, a printed handbook, stationery, and event merch.',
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
        title: 'Live KV Narrative - Voyage\u00A0to\u00A0the\u00A0Open\u00A0Sea',
        description:
          'Sunlit ocean voyage built on the official bridge-and-sky backdrop as the container ship surges forward. Hover either layer to read its note right beside it.',
        layout: 'narrative',
        sceneType: 'nhts-voyage',
        bgSrc: '/forum/nhts2025-background.png',
        assets: [
          {
            slot: 'ship',
            src: '/forum/nhts2025-kv-ship.png',
            title: 'Container Ship Vector Illustration',
            caption:
              'Solo vector illustration of the crimson ocean vessel carrying colorful cargo blocks representing FTU’s diverse majors and core values.',
            creditBadge: 'Solo KV · Vessel',
            creditHighlight: true,
          },
          {
            slot: 'title',
            src: '/forum/nhts2025-kv-text.png',
            title: '3D Crystal Ring Typography',
            caption:
              'Gotham Black title lockup energized with coral-to-orange gradients and iridescent semi-circular crystal rings.',
            creditBadge: 'Solo KV · Type',
            creditHighlight: true,
          },
        ],
      },
      {
        index: '02',
        title: 'Key Visuals & Digital Rollout',
        description:
          'Final widescreen and square key visuals paired with the online registration portal and social avatar activation.',
        layout: 'hover-bleed',
        assets: [
          {
            src: '/forum/nhts2025-kv-back.jpg',
            title: 'Widescreen Event Key Visual',
            caption:
              'Full event banner combining the crimson container ship, bridge skyline, and 30/03/2025 schedule lockup.',
            creditBadge: 'Solo KV · 16:9',
            fit: 'cover',
            bg: '#080B12',
            span: 'sm:col-span-2 lg:col-span-8',
            aspect: 'aspect-[16/9]',
          },
          {
            src: '/forum/nhts2025-kv-avt.jpg',
            title: 'Square Key Visual & Event Avatar',
            caption:
              'Centered square crop with official FTU crests for event announcements and social profiles.',
            creditBadge: 'Solo KV · 1:1',
            fit: 'cover',
            bg: '#080B12',
            span: 'sm:col-span-2 lg:col-span-4',
            aspect: 'aspect-square lg:aspect-auto lg:h-full',
          },
          {
            src: '/forum/nhts2025-laptop.png',
            title: 'Digital Widescreen Portal',
            caption:
              'Clean screen adaptation used across online registration portals and event previews.',
            creditBadge: 'Digital rollout',
            fit: 'stage',
            stageBg:
              'radial-gradient(circle at 50% 42%, rgba(56,189,248,0.24) 0%, rgba(59,130,246,0.14) 50%, #070A12 100%)',
            span: 'sm:col-span-1 lg:col-span-6',
            aspect: 'aspect-[16/10]',
          },
          {
            src: '/forum/nhts2025-avatarframe.png',
            title: 'Event Avatar Frame',
            caption:
              'Iridescent geometric frame used by organizers and volunteers ahead of event day.',
            creditBadge: 'Social activation',
            fit: 'cover',
            bg: '#0A0A0D',
            span: 'sm:col-span-1 lg:col-span-6',
            aspect: 'aspect-[16/10]',
          },
        ],
      },
      {
        index: '03',
        title: 'Offline Venue Signage, Handbook & Merch',
        description:
          'All physical touchpoints auto-trimmed to true object bounds and arranged by real-world scale - from campus signage down to printed handbook and handheld gift bags.',
        layout: 'item-showcase',
        sceneType: 'nhts-ecosystem',
        assets: [
          {
            slot: 'banner',
            src: '/forum/nhts2025-banner.png',
            title: 'Overhead Venue Banner',
            scaleTag: 'Large-Format Overhead Span',
            caption:
              'Panoramic suspended venue banner balancing the container ship artwork, check-in schedule, and partner logos across the campus courtyard.',
            creditBadge: 'Venue signage',
            creditHighlight: true,
          },
          {
            slot: 'backdrop',
            src: '/forum/nhts2025-backdrop.png',
            title: 'L-Shaped Check-In Backdrop',
            scaleTag: 'Main Photo Wall',
            caption:
              'Two-wall photo backdrop separating the ship artwork from event times so check-in photos stay clean and readable.',
            creditBadge: 'Venue POSM',
          },
          {
            slot: 'flagbanner',
            src: '/forum/nhts2025-flagbanner.png',
            title: 'Double-Sided Street Pole Flags',
            scaleTag: 'Tall Campus Avenue Flags',
            caption:
              'Vertical street flags featuring student ambassadors and FTU core values: Integrity, Resilience, Innovation, and Excellence.',
            creditBadge: 'Campus flags',
          },
          {
            slot: 'brochure_front',
            src: '/forum/nhts2025-brochure_front.png',
            title: 'Handbook Front Cover',
            scaleTag: 'Printed Guidebook · Cover',
            caption:
              'Institutional header framing the ship illustration with crisp print typography.',
            creditBadge: 'Editorial print',
          },
          {
            slot: 'brochure_open',
            src: '/forum/nhts2025-brochure_open.png',
            title: 'Handbook Interior Spread',
            scaleTag: 'Printed Guidebook · Spread',
            caption:
              'Two-column reading grid with campus aerial photography and clean blue section dividers.',
            creditBadge: 'Editorial layout',
            creditHighlight: true,
          },
          {
            slot: 'brochure_back',
            src: '/forum/nhts2025-brochure_back.png',
            title: 'Handbook Back Cover',
            scaleTag: 'Printed Guidebook · Back',
            caption:
              'Continuation of the bridge horizon paired with editorial credits and a playful FTU mark.',
            creditBadge: 'Editorial print',
          },
          {
            slot: 'bag_front',
            src: '/forum/nhts2025-bag_front.png',
            title: 'Paper Gift Bag - Front',
            scaleTag: 'Handheld Event Bag',
            caption:
              'Key visual layout adapted cleanly around the rope handles for guest welcome kits.',
            creditBadge: 'Event merch',
          },
          {
            slot: 'bag_back',
            src: '/forum/nhts2025-bag_back.png',
            title: 'Paper Gift Bag - Back',
            scaleTag: 'Handheld Event Bag',
            caption:
              'Clean horizon artwork anchored by the Foreign Trade University logo.',
            creditBadge: 'Event merch',
          },
          {
            slot: 'stationery',
            src: '/forum/nhts2025-stationeryset.png',
            title: 'POSM & Stationery Flatlay',
            scaleTag: 'Complete Tabletop Kit',
            caption:
              'Campus map, stamp cards, printed handbook, event flyer, custom NHTS tape, and mascot keychain.',
            creditBadge: 'Stationery flatlay',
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
        title: 'Live Brand Expression - Street to Pop-Art',
        description:
          'Layered stage pairing the outdoor crimson billboard with the kinetic 3D pop-art wordmark burst. Hover either piece to read its note.',
        layout: 'narrative',
        sceneType: 'ftu-brand-burst',
        assets: [
          {
            slot: 'billboard',
            src: '/forum/ftu-branding1.png',
            title: 'Outdoor Billboard Mockup',
            caption:
              'Layered outlined and italic display type set against FTU’s signature crimson gradient in real architectural light.',
            creditBadge: 'OOH expression',
          },
          {
            slot: 'popwordmark',
            src: '/forum/ftu-branding2.png',
            title: '3D Pop-Art Wordmark',
            caption:
              'Comic-style extruded FTU badge built to inject upbeat energy into student outreach touchpoints.',
            creditBadge: 'Custom 3D type',
            creditHighlight: true,
          },
        ],
      },
      {
        index: '02',
        title: '2025 Enrollment Social Suite - Live Facebook Previews',
        description:
          'Interactive mobile and MacBook Facebook feed simulation featuring all six 2025 enrollment posts. Auto-scrolls smoothly or scroll freely yourself - click any post to zoom.',
        layout: 'facebook-mockups',
        fbPage: {
          name: 'Tuyển sinh Đại học Ngoại thương',
          badge: 'FTU',
          accent: '#DC2626',
          urlPath: 'facebook.com/FTUAdmissions',
          mobileLabel: 'Mobile Feed · Outreach & Events',
          desktopLabel: 'MacBook Feed · Official Notices',
        },
        assets: [
          {
            device: 'mobile',
            src: '/forum/ftu-social1.png',
            title: 'K64 Incoming Group Launch - Brave\u00A0The\u00A0Storm',
            caption:
              'Playful textured crimson card welcoming the 2007 cohort into FTU’s official freshman community.',
            fbTime: '1d · Public',
            fbText:
              'Welcome K64 (2007 cohort)! Join the official Foreign Trade University freshman community - Brave\u00A0The\u00A0Storm.',
            fbStats: { likes: '2.4K', comments: '312', shares: '420' },
            fit: 'cover',
            bg: '#09090C',
          },
          {
            device: 'mobile',
            src: '/forum/ftu-social2.png',
            title: 'Portal Closing 1-Week Countdown',
            caption:
              'High-urgency frosted crimson layout spotlighting the PT\u00A01, 3, 4 registration deadline.',
            fbTime: '4d · Public',
            fbText:
              'Only 1 week left before the PT\u00A01, 3, 4 undergraduate registration portal closes. Double-check your application details today!',
            fbStats: { likes: '1.5K', comments: '198', shares: '385' },
            fit: 'cover',
            bg: '#09090C',
          },
          {
            device: 'mobile',
            src: '/forum/ftu-social5.png',
            title: 'Admissions Consultation Webinar',
            caption:
              'Date-forward card hierarchy optimizing webinar registration clarity across Facebook and Zalo.',
            fbTime: '1w · Public',
            fbText:
              'Join our live 2025 Admissions Consultation Webinar with FTU faculty and advisors to answer all your major and application questions.',
            fbStats: { likes: '1.1K', comments: '124', shares: '190' },
            fit: 'cover',
            bg: '#09090C',
          },
          {
            device: 'desktop',
            src: '/forum/ftu-social6.png',
            title: '2025 Undergraduate Admission Methods',
            caption:
              '3D geometric crystal accents framing key admission method disclosures with bold readability.',
            fbTime: '2d · Public',
            fbText:
              'Official overview of Foreign Trade University 2025 undergraduate admission methods, eligibility criteria, and timeline.',
            fbStats: { likes: '3.2K', comments: '410', shares: '890' },
            fit: 'cover',
            bg: '#09090C',
          },
          {
            device: 'desktop',
            src: '/forum/ftu-social3.png',
            title: 'Trial Registration System Launch',
            caption:
              'High-contrast inverted pill tags drawing immediate eye focus to critical system open status.',
            fbTime: '5d · Public',
            fbText:
              'The trial online registration portal is now open. Applicants can log in and practice submitting documents ahead of the official window.',
            fbStats: { likes: '1.9K', comments: '246', shares: '510' },
            fit: 'cover',
            bg: '#09090C',
          },
          {
            device: 'desktop',
            src: '/forum/ftu-social4.png',
            title: 'Official 2025 Admissions Disclosure',
            caption:
              'Clean white-centered editorial card with metallic institution pill for formal announcements.',
            fbTime: '2w · Public',
            fbText:
              'Official 2025 Undergraduate Admissions Information published by the Office of Training Management - Foreign Trade University.',
            fbStats: { likes: '2.7K', comments: '285', shares: '740' },
            fit: 'cover',
            bg: '#09090C',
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
    subtitle: 'F1 Pit-Stop Key Visual for FTU\u00A0Open\u00A0Day\u00A02024',
    client: 'FTU Open Day 2024 · Crew Recruitment',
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
      'A top-down Formula\u00A01 pit-stop concept ("Station\u00A063") built to recruit event collaborators for FTU\u00A0Open\u00A0Day\u00A02024 - illustrated in Illustrator and finished in Photoshop.',
    conceptNote:
      'Running a campus-wide open day feels a lot like a 2-second pit stop: everyone has a role and timing is everything. Framing the crew from above at "Station\u00A063" (a nod to cohort K63) made recruitment feel far more fun than a plain text poster.',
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
        title: 'Final Key Visual Composites',
        description:
          'Finished widescreen cover and square avatar adaptations for FTU\u00A0Open\u00A0Day\u00A02024 crew recruitment. Hover either format for notes or click to zoom.',
        layout: 'hover-bleed',
        assets: [
          {
            src: '/forum/kv-ctv_back.png',
            title: 'Widescreen Event Cover (16:9)',
            caption:
              'Track-inspired banner pairing the Station\u00A063 pit scene with the event recruitment layout.',
            creditBadge: 'Solo KV · 16:9',
            creditHighlight: true,
            fit: 'cover',
            imgClassName: 'scale-[1.22]',
            bg: '#09090D',
            span: 'sm:col-span-2 lg:col-span-8',
            aspect: 'aspect-[16/9]',
          },
          {
            src: '/forum/kv-ctv_avt.png',
            title: 'Square Pit-Box Avatar (1:1)',
            caption:
              'Centered overhead pit-box crop accented with checkered flags for square social feeds.',
            creditBadge: 'Solo KV · 1:1',
            fit: 'cover',
            imgClassName: 'scale-[1.28]',
            bg: '#09090D',
            span: 'sm:col-span-2 lg:col-span-4',
            aspect: 'aspect-square lg:aspect-auto lg:h-full',
          },
        ],
      },
      {
        index: '02',
        title: 'Key Visual Craft Breakdown',
        description:
          'Core vector assets illustrated in Illustrator and polished in Photoshop. Hover each element for notes or click to inspect.',
        layout: 'hover-bleed',
        assets: [
          {
            src: '/forum/kv-ctv_xeduachinh.png',
            title: 'Station\u00A063 Pit Box & Red F1 Car',
            caption:
              'Top-down vector illustration of the main crimson race car, Station\u00A063 fuel rig, and six synchronized pit crew members.',
            creditBadge: 'Solo KV · Centerpiece',
            creditHighlight: true,
            fit: 'stage',
            stageBg:
              'radial-gradient(circle at 50% 42%, rgba(250,204,21,0.22) 0%, rgba(225,29,72,0.2) 48%, #100C18 100%)',
            span: 'sm:col-span-1 lg:col-span-6',
            aspect: 'aspect-[4/3.6]',
          },
          {
            src: '/forum/kv-ctv_text.png',
            title: 'Custom Racing Event Wordmark',
            caption:
              'Bold italic racing typography flanked by fading checkered flags.',
            creditBadge: 'Solo KV · Type',
            fit: 'stage',
            stageBg:
              'radial-gradient(circle at 50% 50%, rgba(239,68,68,0.28) 0%, rgba(250,204,21,0.12) 52%, #100C18 100%)',
            span: 'sm:col-span-1 lg:col-span-6',
            aspect: 'aspect-[4/3.6]',
          },
        ],
      },
    ],
  },
];

// Standalone single-piece visuals and side projects - image + 1 short line each
export const OTHER_CREATIVE_PROJECTS = [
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
export const CREATIVE_VIDEOS = [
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

export const CREATIVE_DISCIPLINES = [
  'Brand Identity',
  'Key Visuals',
  'Vector Illustration',
  'Editorial Layout',
  'Event POSM',
  'Social Systems',
  'Typography',
  'Video & Motion',
];

export const PORTFOLIO_PROJECT_CATALOG = CREATIVE_PROJECTS.map((project) => ({
  id: project.id,
  title: project.title,
  org: project.orgBadge,
}));

export const BUSINESS_SECTION_ORDER = ['biz-hero', 'work', 'education', 'contact'];

export const PORTFOLIO_SECTION_ORDER = [
  'creative-hero',
  'creative-works',
  'creative-videos',
  'creative-other',
  'creative-craft',
  'creative-contact',
];

export const SECTION_LABELS = {
  'biz-hero': 'Hero & Summary',
  work: 'Work Experience',
  education: 'Education & IELTS',
  contact: 'Contact Footer',
  'creative-hero': 'Hero & Studio Bio',
  'creative-works': 'Featured Works',
  'creative-videos': 'Video Production',
  'creative-other': 'Other Projects',
  'creative-craft': 'Tools & Craft',
  'creative-contact': 'Studio Contact',
};

export const ADMIN_TABS = ['command', 'traffic', 'health', 'settings'];

export const LEGACY_ADMIN_TAB_ALIASES = {
  overview: 'command',
  funnel: 'traffic',
  sessions: 'command',
  content: 'traffic',
};
