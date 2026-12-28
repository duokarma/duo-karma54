export type FolioMockupKind = 'pos-barcode' | 'gymos' | 'salon-studio';

export interface FolioProject {
  id: string;
  number: string;
  name: string;
  category: string;
  sector: string;
  platform: string;
  status: string;
  overview: string;
  challenge: string;
  engineered: string;
  features: string[];
  stack: string[];
  accentColor: string;
  bg: string;
  liveUrl?: string;
  demoUrl?: string;
  screenshots: string[];
  mockupKind?: FolioMockupKind;
  logoUrl?: string;
}

export const FOLIO_PROJECTS: FolioProject[] = [
  {
    id: 'ten11',
    number: '01',
    name: 'TEN11',
    category: 'Luxury Salon Operating System',
    sector: 'Luxury Grooming & Beauty',
    platform: 'Web Admin Portal',
    status: 'Production',
    overview:
      'Production salon administration system coordinating customers, staff schedules, product inventory, QR receipts, and daily branch finances inside a secured workspace.',
    challenge:
      'Daily client visits, stylist records, stock usage, and branch finances needed to move out of scattered records into one reliable, protected operating portal.',
    engineered:
      'A role-secured React and Supabase administration platform with real-time branch overview, automated PDF GST invoicing, QR receipt verification, and daily expense ledgers.',
    features: [
      'Real-time branch dashboard with daily revenue & visit tracking',
      'Customer visit records, packages & staff schedule management',
      'Product inventory tracking & automated PDF GST invoices',
      'Daily expense ledgers, accounts & revenue reporting',
    ],
    stack: ['React', 'TypeScript', 'Tailwind CSS', 'Supabase', 'jsPDF'],
    accentColor: '#C5A46D',
    bg: '#14120F',
    screenshots: ['/folio/ten11-1.webp'],
    logoUrl: '/apps/ten11-logo.jpg',
  },
  {
    id: 'alvoun',
    number: '02',
    name: 'ALVOUN',
    category: 'Field Sales & Route Operations PWA',
    sector: 'Distribution & Wholesale',
    platform: 'Installable PWA',
    status: 'Production',
    overview:
      'Installable Progressive Web App engineered for field sales teams to manage route operations, customer billing, procurement batches, dues tracking, and territory maps across mobile and desktop.',
    challenge:
      'Distributed field sales reps and office staff needed fast mobile access to route assignments, billing, and stock batches without maintaining separate native apps.',
    engineered:
      'A Next.js installable PWA backed by Prisma and LibSQL with encrypted session auth, interactive Leaflet territory maps, Excel exports, and offline-friendly field workflows.',
    features: [
      'Encrypted role-based authentication for field sales teams',
      'Installable offline-capable PWA with fast mobile workflows',
      'Interactive Leaflet territory maps & route assignment console',
      'Daily sales, receivables, stock batches & Excel reporting',
    ],
    stack: ['Next.js', 'TypeScript', 'Prisma', 'LibSQL', 'Leaflet'],
    accentColor: '#2B8A82',
    bg: '#181C1B',
    screenshots: ['/folio/alvoun-1.webp'],
    logoUrl: '/apps/alvoun-logo.png',
  },
  {
    id: 'pathway',
    number: '03',
    name: 'PATHWAY',
    category: 'Education Consultancy & Admin CRM',
    sector: 'Study Abroad & Admissions',
    platform: 'Public Website + Admin CRM',
    status: 'Production',
    overview:
      'Editorial public web presence paired with a dedicated Next.js Admin CRM built for Pathway Education Consultancy to manage admissions counselling, visa timelines, and student inquiries.',
    challenge:
      'Students needed clear guidance on exam dates, intakes, and visa steps while counsellors needed a centralized CRM to organize inquiries and student documents.',
    engineered:
      'Two connected web applications: a refined public showcase with live intake tickers and consultation booking, synced to an internal CRM with Cloudflare R2 vault storage and push alerts.',
    features: [
      'Editorial brand showcase paired with internal Admin CRM',
      'Live ticker for exam dates, university intakes & visa timelines',
      'Document vault with Cloudflare R2 storage & web push alerts',
      'Structured consultation flows, analytics & inquiry routing',
    ],
    stack: ['Next.js', 'TypeScript', 'Supabase', 'Recharts', 'Cloudflare R2'],
    accentColor: '#C5A46D',
    bg: '#121821',
    screenshots: ['/folio/pathway-1.webp', '/folio/pathway-2.webp'],
    logoUrl: '/apps/pathway-logo.png',
  },
  {
    id: 'level-up',
    number: '04',
    name: 'LEVEL UP',
    category: 'Pool & Snooker Club Operations',
    sector: 'Hospitality & Gaming Lounge',
    platform: 'Real-Time Operations Terminal',
    status: 'Production',
    overview:
      'Real-time arena management terminal for Level Up Pool & Snooker Club featuring role-scoped Floor Manager and Owner access, live table session timers, udhar tracking, and F&B billing.',
    challenge:
      'Tracking simultaneous pool and snooker tables, hourly rates, snack add-ons, and pending player balances manually created billing friction during peak hours.',
    engineered:
      'A responsive Next.js operations terminal with Supabase persistence, strict role-scoped access for floor managers and owners, live timer billing, and daily collection ledgers.',
    features: [
      'Role-scoped terminal access (Floor Manager & Club Owner)',
      'Live snooker & pool table session timers with custom rates',
      'Integrated floor operations, payments & udhar balance ledger',
      'Daily collections, expense tracking & staff shift overview',
    ],
    stack: ['Next.js', 'TypeScript', 'Supabase', 'Tailwind CSS'],
    accentColor: '#4BA87A',
    bg: '#0E1713',
    screenshots: ['/folio/levelup-1.webp'],
    logoUrl: '/apps/levelup-logo.svg',
  },
  {
    id: 'wow-salon',
    number: '05',
    name: 'WOW SALON',
    category: 'Multi-Branch Web & Admin Portal',
    sector: 'Luxury Salon & Grooming',
    platform: 'Customer Site + Admin Suite',
    status: 'Production',
    overview:
      'Public luxury grooming website paired with a multi-branch administration console unifying stylist appointments, service catalogs, GST PDF billing, and digital client history.',
    challenge:
      'Multiple busy salon branches relied on calls and paper ledgers, separating customer discovery from stylist scheduling and financial reporting.',
    engineered:
      'A motion-choreographed marketing site (GSAP + Lenis) paired with a dedicated Supabase-powered branch management console for appointments, commissions, and GST invoicing.',
    features: [
      'Luxury customer website integrated with branch admin portal',
      'Unified stylist scheduling, commissions & service catalogs',
      'Client digital visit history, memberships & GST invoicing',
      'Real-time branch analytics & expense reporting charts',
    ],
    stack: ['React', 'TypeScript', 'GSAP', 'Supabase', 'jsPDF'],
    accentColor: '#C5A46D',
    bg: '#1A1416',
    screenshots: ['/folio/wow-salon-1.webp', '/folio/wow-salon-2.webp'],
    logoUrl: '/apps/wow-salon-logo.webp',
  },
  {
    id: 'al-bhurani',
    number: '06',
    name: 'AL-BHURANI',
    category: 'Franchise POS & Barcode Inventory',
    sector: 'Sweets, Namkeen & Retail',
    platform: 'POS & Barcode Web App',
    status: 'Production Build',
    overview:
      'Black-and-gold POS billing and inventory system built for AL-BHURANI Sweets & Dry Items outlets featuring plug-and-play USB/webcam barcode scanning, thermal labels, and daily accounts.',
    challenge:
      'High-volume sweets and packaged dry-item counters needed rapid barcode scanning, batch/expiry labeling, and GST receipt printing without complex driver setup.',
    engineered:
      'A fast React + LibSQL retail terminal supporting HID barcode guns and browser cameras, CODE128 thermal label generation (50mm × 35mm), and 80mm split-payment GST receipts.',
    features: [
      'USB scanner & live webcam barcode scanning with POS audio chime',
      'In-house CODE128 thermal sticker generator (50mm × 35mm labels)',
      'Fast 80mm GST receipt billing (Cash, UPI QR & Card splits)',
      'Real-time stock deduction, batch tracking & low-stock alerts',
    ],
    stack: ['React', 'TypeScript', 'LibSQL', 'JsBarcode', 'html5-qrcode'],
    accentColor: '#C5A46D',
    bg: '#15120D',
    screenshots: [],
    mockupKind: 'pos-barcode',
  },
  {
    id: 'duokarma-gymos',
    number: '07',
    name: 'DUOKARMA GYMOS',
    category: 'Offline-First Gym Management OS',
    sector: 'Gyms & Fitness Clubs',
    platform: 'Windows Desktop App (.exe)',
    status: 'Flagship Product',
    overview:
      'White-label, offline-first gym and fitness club desktop suite packaged for Windows. Each gym runs an isolated SQLite database with encrypted backups, QR check-in, and optional cloud sync.',
    challenge:
      'Gyms cannot afford front-desk downtime during internet outages and require strict isolation of member records, payments, and branding per location.',
    engineered:
      'An Electron + React desktop application running SQLite in WAL mode with Kysely, hardware QR/RFID check-in, AES-256-GCM encrypted backups, RBAC, and Ed25519 offline licensing.',
    features: [
      '100% offline SQLite (WAL) operations with isolated gym data',
      'Hardware QR/RFID & webcam member attendance check-in/out',
      'AES-256-GCM encrypted backups, RBAC & Ed25519 offline licensing',
      'GST billing, thermal receipts, WhatsApp links & analytics charts',
    ],
    stack: ['Electron', 'React', 'TypeScript', 'SQLite', 'Kysely'],
    accentColor: '#C5A46D',
    bg: '#12151B',
    screenshots: ['/folio/gymos-1.jpg'],
    mockupKind: 'gymos',
  },
  {
    id: 'vj-hair-salon',
    number: '08',
    name: 'VJ HAIR & BEAUTY',
    category: 'Salon Management & Billing Suite',
    sector: 'Hair & Beauty Studio',
    platform: 'Web Admin Portal',
    status: 'Production',
    overview:
      'Bespoke salon management and executive dashboard crafted for VJ Hair & Beauty Studio to streamline daily appointments, client profiles, package tracking, staff commissions, and PDF billing.',
    challenge:
      'The studio needed a clean, branded portal uniting daily appointment calendars, recurring service packages, staff payouts, and client history.',
    engineered:
      'A custom React, TypeScript, and Supabase administration suite with appointment scheduling, inventory alerts, automated jsPDF billing, and owner expense visibility.',
    features: [
      'Dedicated appointment calendar & service package console',
      'Customer history tracking with repeat-visit insights',
      'Staff assignment, commission logs & expense tracking',
      'Instant PDF invoices, inventory control & account ledgers',
    ],
    stack: ['React', 'TypeScript', 'Tailwind CSS', 'Supabase', 'jsPDF'],
    accentColor: '#C5A46D',
    bg: '#161310',
    screenshots: [],
    mockupKind: 'salon-studio',
  },
  {
    id: 'al-sayab',
    number: '09',
    name: 'AL SAYAB CONCIERGE',
    category: 'WhatsApp Automation & CRM Suite',
    sector: 'Dubai Luxury Real Estate',
    platform: 'Interactive Demo & CRM',
    status: 'Live Showcase',
    overview:
      'Interactive Dubai real-estate concierge and automated CRM workspace demonstrating live WhatsApp inquiry qualification, instant brochure dispatch, payment-plan cards, and pipeline sync.',
    challenge:
      'International property buyers inquire after hours across time zones and expect instant brochures, pricing clarity, and fast broker routing.',
    engineered:
      'An interactive web showcase simulating an automated WhatsApp Business concierge connected to a live 4-stage real-estate brokerage CRM pipeline with buyer scoring and handover workflows.',
    features: [
      'Interactive WhatsApp Business AI concierge conversation flow',
      'Automated property brochure & payment-plan card dispatch',
      'Live 4-stage brokerage CRM lead qualification pipeline',
      'Instant buyer scoring & broker handover simulation',
    ],
    stack: ['React', 'TypeScript', 'Framer Motion', 'Tailwind CSS'],
    accentColor: '#C5A46D',
    bg: '#12161C',
    demoUrl: '/demo/dubai-real-estate',
    screenshots: ['/folio/al-sayab-1.webp'],
  },
  {
    id: 'evan-e-hakimi',
    number: '10',
    name: 'EVAN-E-HAKIMI',
    category: 'Banquet Venue & Hall Booking Web',
    sector: 'Events & Banquet Venues',
    platform: 'Public Venue Website',
    status: 'Live Website',
    overview:
      'Editorial venue platform built for Evan-e-Hakimi & Qadri Hall, presenting dual banquet halls, photography galleries, instant hall availability checks, and direct management contact.',
    challenge:
      'Families booking event dates needed a dignified digital showcase to compare both halls, check availability, and reach venue management directly.',
    engineered:
      'A responsive gold-and-ivory web showcase featuring dual-hall navigation, clear availability enquiry flows, and one-tap call coordination.',
    features: [
      'Dual-venue showcase for Evan-e-Hakimi & Qadri Hall',
      'Direct check-hall-availability enquiry flow',
      'One-tap call & coordination access to venue management',
      'Refined gold-and-ivory editorial visual presentation',
    ],
    stack: ['React', 'TypeScript', 'Tailwind CSS', 'Vercel'],
    accentColor: '#C5A46D',
    bg: '#171511',
    screenshots: ['/folio/hakimi-1.webp'],
  },
];
