export interface ServiceFaq {
  question: string;
  answer: string;
}

export interface ServicePageData {
  slug: string;
  path: string;
  eyebrow: string;
  metaTitle: string;
  metaDescription: string;
  h1: string;
  subtitle: string;
  indiaFocus: string;
  internationalFocus: string;
  capabilities: {
    title: string;
    detail: string;
  }[];
  useCases: string[];
  relatedWorkSlugs: string[];
  faqs: ServiceFaq[];
}

export const SERVICE_PAGES: ServicePageData[] = [
  {
    slug: 'custom-software',
    path: '/services/custom-software',
    eyebrow: 'CUSTOM SOFTWARE & WEB APPLICATIONS',
    metaTitle: 'Custom Software & Web Application Development India | DuoKarma',
    metaDescription:
      'DuoKarma engineers bespoke web applications, customer portals, and business software in India for growing Indian and international companies.',
    h1: 'Custom Software & Web Application Development',
    subtitle:
      'Tailored web platforms, customer booking portals, and operational software built around how your business actually works—without forcing teams into rigid off-the-shelf templates.',
    indiaFocus:
      'Designed for Indian businesses moving beyond scattered spreadsheets, manual WhatsApp coordination, and disconnected tools into unified, reliable software.',
    internationalFocus:
      'Engineered to modern web standards with clean TypeScript architecture, responsive UX, and remote collaboration for international teams.',
    capabilities: [
      {
        title: 'Bespoke Web Applications & PWAs',
        detail:
          'Fast, installable Progressive Web Apps and responsive web platforms built with React, TypeScript, and clean API architectures.',
      },
      {
        title: 'Booking & Customer Portals',
        detail:
          'Direct reservation websites, live availability calendars, enquiry routing, and client-facing portals connected to your internal back office.',
      },
      {
        title: 'Role-Based Access & Data Security',
        detail:
          'Server-enforced permissions separating public visitors, staff roles, and business owners with audited workflows.',
      },
      {
        title: 'Long-Term Maintainability',
        detail:
          'Modular, strongly typed codebases structured for clear handoff and continuous product evolution as requirements grow.',
      },
    ],
    useCases: [
      'Hospitality, farmhouse, and venue reservation platforms',
      'Education consultancy portals with live intake tickers and enquiry workflows',
      'Offline-capable Progressive Web Apps for field teams',
      'Multi-branch service websites integrated with internal operations',
    ],
    relatedWorkSlugs: ['pathway', 'alvoun', 'wow-salon'],
    faqs: [
      {
        question: 'When should a business choose custom software over off-the-shelf tools?',
        answer:
          'When off-the-shelf tools force your team into manual workarounds, duplicate data entry across spreadsheets, or pay-per-seat costs for features you do not use, custom software aligns directly with your workflow.',
      },
      {
        question: 'Does DuoKarma work with clients outside India?',
        answer:
          'Yes. DuoKarma is based in India and partners remotely with both Indian and international businesses, maintaining clear milestone communication and production deployment.',
      },
      {
        question: 'What technologies does DuoKarma build with?',
        answer:
          'We primarily engineer web applications using React, TypeScript, Tailwind CSS, Node/serverless APIs, PostgreSQL/Supabase, Turso, and Vercel.',
      },
    ],
  },
  {
    slug: 'erp-crm-systems',
    path: '/services/erp-crm-systems',
    eyebrow: 'BUSINESS MANAGEMENT · ERP & CRM',
    metaTitle: 'Custom ERP & CRM Software Development India | DuoKarma',
    metaDescription:
      'Unified custom ERP, CRM, inventory, GST billing, and business management software built in India by DuoKarma for multi-branch and operations-heavy teams.',
    h1: 'Custom ERP & CRM Business Management Systems',
    subtitle:
      'Connected internal platforms unifying leads, sales pipelines, customer history, inventory, GST invoicing, and branch-level financial reporting in one place.',
    indiaFocus:
      'Built for Indian operational realities—including GST-ready invoicing, multi-branch stock tracking, field sales route visibility, and daily cash/ledger reconciliation.',
    internationalFocus:
      'Structured around clean multi-role access, pipeline automation, and custom reporting tailored to international service and distribution businesses.',
    capabilities: [
      {
        title: 'Custom CRM & Sales Pipelines',
        detail:
          'Capture enquiries directly from your website or WhatsApp, assign leads, track follow-ups, and maintain complete customer interaction logs.',
      },
      {
        title: 'Inventory, Suppliers & Stock Control',
        detail:
          'Track stock movements, service catalogs, supplier records, and multi-branch usage without spreadsheet version conflicts.',
      },
      {
        title: 'Billing, Expenses & Financial Ledgers',
        detail:
          'Automated invoicing, GST-ready billing workflows, expense tracking, and daily revenue visibility scoped to authorized owner roles.',
      },
      {
        title: 'Field Sales & Route Operations',
        detail:
          'Mobile-friendly, offline-capable PWA workflows for field representatives managing customer visits and distribution orders.',
      },
    ],
    useCases: [
      'Multi-branch salon and retail management with GST billing',
      'Field sales and distribution route operations',
      'Lead-to-quote-to-project pipelines for service firms',
      'Centralized owner financial and operational reporting',
    ],
    relatedWorkSlugs: ['alvoun', 'ten11', 'wow-salon'],
    faqs: [
      {
        question: 'Can a custom ERP replace multiple disconnected tools and spreadsheets?',
        answer:
          'Yes. Instead of syncing customer records, inventory, and billing manually across separate apps, a unified ERP/CRM keeps one source of truth across departments.',
      },
      {
        question: 'Can you include GST invoicing and branch-level permissions?',
        answer:
          'Yes. We build role-scoped access for floor managers, staff, and owners, alongside GST-compliant billing and branch financial ledgers.',
      },
      {
        question: 'How does DuoKarma secure sensitive business and financial data?',
        answer:
          'Authentication, role checks, and database access policies are enforced server-side so staff only see the modules required for their role.',
      },
    ],
  },
  {
    slug: 'admin-dashboards',
    path: '/services/admin-dashboards',
    eyebrow: 'ADMIN PORTALS & OPERATIONS TERMINALS',
    metaTitle: 'Custom Admin Dashboards & SaaS Portals | DuoKarma',
    metaDescription:
      'Bespoke admin dashboards, SaaS interfaces, and real-time operations terminals for bookings, staff schedules, timers, and billing—engineered by DuoKarma.',
    h1: 'Custom Admin Dashboards & Operations Portals',
    subtitle:
      'Purpose-built control panels for owners, managers, and front-desk teams—engineered for speed, clarity, and zero training friction.',
    indiaFocus:
      'Built for Indian hospitality venues, salons, clubs, fitness studios, and consultancies needing fast daily terminals with manager/owner role separation.',
    internationalFocus:
      'Clean, responsive SaaS dashboards and internal tools built with modern component systems, real-time updates, and strict data boundaries.',
    capabilities: [
      {
        title: 'Real-Time Operations Terminals',
        detail:
          'Live session timers, table/room occupancy tracking, appointment calendars, and integrated point-of-sale billing.',
      },
      {
        title: 'Staff Scheduling & Customer Records',
        detail:
          'Manage stylist or team schedules, client visit history, memberships, and daily attendance in one unified interface.',
      },
      {
        title: 'Owner vs. Manager Role Scoping',
        detail:
          'Separate daily floor-manager workflows from sensitive owner-level financial summaries and configuration controls.',
      },
      {
        title: 'Executive Analytics & Reporting',
        detail:
          'Clear visual summaries of bookings, utilization, revenue, and operational bottlenecks without cluttered charts.',
      },
    ],
    useCases: [
      'Pool & snooker club table timers and F&B billing consoles',
      'Luxury salon appointment, staff, and inventory dashboards',
      'Education consultancy admissions and intake consoles',
      'Property and venue availability management portals',
    ],
    relatedWorkSlugs: ['ten11', 'level-up', 'pathway'],
    faqs: [
      {
        question: 'Can staff and managers use the dashboard on tablets or phones?',
        answer:
          'Yes. Every admin portal we build is responsive across desktop, tablet, and mobile viewports so floor teams can operate from any device.',
      },
      {
        question: 'Can an admin dashboard connect directly to our public website?',
        answer:
          'Yes. Public bookings, contact enquiries, and catalog updates can sync live between your website and internal dashboard.',
      },
    ],
  },
  {
    slug: 'ai-automation',
    path: '/services/ai-automation',
    eyebrow: 'AI ASSISTANTS & WORKFLOW AUTOMATION',
    metaTitle: 'AI Business Assistants & Workflow Automation India | DuoKarma',
    metaDescription:
      'Deploy custom AI website assistants, automated lead qualification, Google Meet booking, and WhatsApp workflow automation engineered by DuoKarma.',
    h1: 'AI Business Assistants & Workflow Automation',
    subtitle:
      'Practical AI assistants and backend automations that qualify leads, answer customer questions from your real knowledge base, book meetings, and notify your team automatically.',
    indiaFocus:
      'Built for Indian businesses where fast enquiry response, WhatsApp team notifications, and structured lead qualification directly impact conversion.',
    internationalFocus:
      'Multilingual AI assistant experiences and calendar/API integrations designed for global customer-facing websites.',
    capabilities: [
      {
        title: 'Custom Website AI Concierges',
        detail:
          'Customer-facing AI assistants grounded in your verified services, documentation, and pricing logic—never generic scripted bots.',
      },
      {
        title: 'Automated Lead Qualification & Routing',
        detail:
          'Understand visitor requirements, timeline, and scope conversationally, store structured summaries, and notify your team immediately.',
      },
      {
        title: 'Calendar & Meeting Automation',
        detail:
          'Check real calendar availability, prevent double-bookings, and create meeting links and confirmations automatically.',
      },
      {
        title: 'API & Notification Workflows',
        detail:
          'Connect website events, CRM stages, email confirmations, and team alerts without manual copy-pasting.',
      },
    ],
    useCases: [
      '24/7 customer-facing AI assistants for service businesses',
      'Automated enquiry qualification and WhatsApp/email team alerts',
      'Real-time calendar slot checking and meeting scheduling',
      'Internal operational automations linking forms, CRM, and billing',
    ],
    relatedWorkSlugs: ['al-sayab', 'pathway', 'alvoun'],
    faqs: [
      {
        question: 'How is an AI business assistant different from a basic rule-based chatbot?',
        answer:
          'Instead of forcing visitors through rigid button trees, an AI assistant understands natural questions, qualifies project context, and triggers real backend workflows like lead capture and scheduling.',
      },
      {
        question: 'Are AI API keys and customer data kept secure?',
        answer:
          'Yes. All AI model calls, knowledge retrieval, and database writes run server-side with strict validation and rate limiting—never exposing credentials in the browser.',
      },
    ],
  },
];

export function getServiceBySlug(slug: string): ServicePageData | undefined {
  return SERVICE_PAGES.find((s) => s.slug === slug);
}
