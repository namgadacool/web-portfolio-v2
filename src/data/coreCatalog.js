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
    workplaceCaption: 'Viettel Group · Talent Program Auditorium',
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
        'Viettel Group is Vietnam’s leading telecommunications and technology corporation, running flagship national talent acquisition initiatives (including Viettel Talent 2026 and Viettel AI Race 2026) to attract top young tech and business talent.',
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
    workplaceCaption: 'FTU Office of Training Management · Admissions Outreach Booth',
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
        'Digital metrics reflect the official Facebook admissions hub, our primary driver of applicant portal traffic, supported by cross-channel communications on YouTube, Zalo, and live campus events.',
    },
  },
  {
    id: 'ftu-community-forum',
    company: 'FTU Community Forum',
    subUnit: 'Media Department',
    role: 'Deputy of Media Department',
    period: 'Nov 2024 – Oct 2025',
    workplaceImage: '/image_workplace/nhts2025.jpeg',
    workplaceCaption: 'FTU Community Forum · Organizing Crew at NHTS 2025',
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
        'Quantified results capture our flagship Facebook community page, the central hub for student engagement, supplemented by supporting video and cross-platform visual deliverables.',
    },
  },
];

export const CREATIVE_PROJECT_IDS_LIST = [
  'viettel-ai-race-2026',
  'viettel-talent-ecosystem',
  'bullseye-in-s19ht',
  'nhts-ftu-2025',
  'ftu-admissions-social',
  'ctv-nhts-station-63',
];

export const OTHER_CREATIVE_IDS_LIST = ['ves-scholarship'];

export const CREATIVE_VIDEO_IDS_LIST = [
  'vfc-2024-changemakers-recap',
  'viettel-talent-2026-phase1-closing',
];

export const PORTFOLIO_PROJECT_CATALOG = [
  { id: 'viettel-ai-race-2026', title: 'Viettel AI Race 2026', org: 'Viettel Group' },
  { id: 'viettel-talent-ecosystem', title: 'Viettel Talent 2026', org: 'Viettel Group' },
  { id: 'bullseye-in-s19ht', title: 'Bullseye in S19HT', org: 'FTU Forum' },
  { id: 'nhts-ftu-2025', title: 'FTU Open Day 2025', org: 'FTU' },
  { id: 'ftu-admissions-social', title: 'FTU Admissions Social Suite', org: 'FTU' },
  { id: 'ctv-nhts-station-63', title: 'Station 63 - Crew Recruitment', org: 'FTU' },
];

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
