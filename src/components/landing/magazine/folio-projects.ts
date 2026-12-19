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
      'Production salon administration system engineered for TEN11 to coordinate customers, staff schedules, inventory tracking, QR receipts, and daily branch finances inside a secured obsidian-and-gold dashboard.',
    features: [
      'Smart operational dashboard with real-time branch overview',
      'Customer visit records, packages & staff schedule management',
      'Product inventory tracking & automated PDF GST invoices',
      'Daily expense ledgers, accounts & revenue reporting',
    ],
    stack: ['React', 'TypeScript', 'Tailwind CSS', 'Supabase', 'jsPDF'],
    accentColor: '#C9A45C',
    bg: '#1A1408',
    screenshots: ['/folio/ten11-1.jpg'],
    logoUrl: '/apps/ten11-logo.jpg',
  },
  {
    id: 'alvoun',
    number: '02',
    name: 'ALVOUN',
    category: 'Field Sales & Route Operations PWA',
    sector: 'Distribution & Wholesale',
    platform: 'Next.js Installable PWA',
    status: 'Production',
    overview:
      'Installable Progressive Web App engineered for Alvoun field teams to run route operations, customer billing, procurement batches, dues tracking, and territory maps across mobile and desktop.',
    features: [
      'Encrypted role-based authentication for field sales teams',
      'Installable offline-capable PWA with fast mobile workflows',
      'Interactive Leaflet territory maps & route assignment console',
      'Daily sales, receivables, stock batches & Excel reporting',
    ],
    stack: ['Next.js', 'TypeScript', 'Prisma', 'LibSQL', 'Leaflet'],
    accentColor: '#1F7A74',
    bg: '#E4DCC8',
    screenshots: ['/folio/alvoun-1.jpg'],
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
      'Editorial public web presence paired with a dedicated Next.js Admin CRM built for Pathway Education Consultancy in Dahod to manage admissions counselling, visa timelines, document uploads, and push alerts.',
    features: [
      'Editorial brand showcase paired with internal Admin CRM',
      'Live ticker for exam dates, university intakes & visa timelines',
      'Document vault with Cloudflare R2 storage & web push alerts',
      'Structured consultation flows, analytics & inquiry routing',
    ],
    stack: ['Next.js', 'TypeScript', 'Supabase', 'Recharts', 'Cloudflare R2'],
    accentColor: '#E0A43A',
    bg: '#10243D',
    screenshots: ['/folio/pathway-1.jpg', '/folio/pathway-2.jpg'],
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
      'Real-time arena management terminal engineered for Level Up Pool & Snooker Club featuring role-scoped Floor Manager & Owner access, live table timers, udhar tracking, and F&B billing.',
    features: [
      'Role-scoped terminal access (Floor Manager & Club Owner)',
      'Live snooker & pool table session timers with custom rates',
      'Integrated floor operations, payments & udhar balance ledger',
      'Daily collections, expense tracking & staff shift overview',
    ],
    stack: ['Next.js', 'TypeScript', 'Supabase', 'Tailwind CSS'],
    accentColor: '#3FBF7F',
    bg: '#0C1A14',
    screenshots: ['/folio/levelup-1.jpg'],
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
      'Public luxury grooming website with GSAP/Lenis motion paired with a dedicated multi-branch administration console unifying stylist appointments, service catalogs, GST PDF billing, and client history.',
    features: [
      'Luxury customer website integrated with branch admin portal',
      'Unified stylist scheduling, commissions & service catalogs',
      'Client digital visit history, memberships & GST invoicing',
      'Real-time branch analytics & expense reporting charts',
    ],
    stack: ['React', 'TypeScript', 'GSAP', 'Supabase', 'jsPDF'],
    accentColor: '#D9A0A8',
    bg: '#241418',
    screenshots: ['/folio/wow-salon-1.jpg', '/folio/wow-salon-2.jpg'],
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
      'Luxury black-and-gold POS billing and inventory system built for AL-BHURANI Sweets & Dry Items outlets featuring plug-and-play USB/webcam barcode scanning, thermal label printing, and daily accounts.',
    features: [
      'USB scanner & live webcam barcode scanning with POS audio chime',
      'In-house CODE128 thermal sticker generator (50mm × 35mm labels)',
      'Fast 80mm GST receipt billing (Cash, UPI QR & Card splits)',
      'Real-time stock deduction, batch tracking & low-stock alerts',
    ],
    stack: ['React', 'TypeScript', 'LibSQL', 'JsBarcode', 'html5-qrcode'],
    accentColor: '#D4AF37',
    bg: '#16120B',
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
      'White-label, offline-first gym and fitness club desktop suite packaged for Windows. Each gym runs with an isolated local SQLite database, encrypted backups, QR check-in, and optional multi-device cloud sync.',
    features: [
      '100% offline SQLite (WAL) operations with isolated gym data',
      'Hardware QR/RFID & webcam member attendance check-in/out',
      'AES-256-GCM encrypted backups, RBAC & Ed25519 offline licensing',
      'GST billing, thermal receipts, WhatsApp links & analytics charts',
    ],
    stack: ['Electron', 'React', 'TypeScript', 'SQLite', 'Kysely'],
    accentColor: '#38BDF8',
    bg: '#0E1726',
    screenshots: [],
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
    features: [
      'Dedicated appointment calendar & service package console',
      'Customer history tracking with repeat-visit insights',
      'Staff assignment, commission logs & expense tracking',
      'Instant PDF invoices, inventory control & account ledgers',
    ],
    stack: ['React', 'TypeScript', 'Tailwind CSS', 'Supabase', 'jsPDF'],
    accentColor: '#C5A267',
    bg: '#1B1612',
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
      'Interactive Dubai real-estate concierge and automated CRM workspace demonstrating live WhatsApp inquiry qualification, instant brochure dispatch, payment-plan cards, and 4-stage pipeline sync.',
    features: [
      'Interactive WhatsApp Business AI concierge conversation flow',
      'Automated property brochure & payment-plan card dispatch',
      'Live 4-stage agency CRM lead qualification pipeline',
      'Instant buyer scoring & broker handover simulation',
    ],
    stack: ['React', 'TypeScript', 'Framer Motion', 'Tailwind CSS'],
    accentColor: '#4F9CF0',
    bg: '#0F1A2A',
    demoUrl: '/demo/dubai-real-estate',
    screenshots: ['/folio/al-sayab-1.jpg'],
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
      'Elegant digital venue platform built for Evan-e-Hakimi & Qadri Hall in Dahod, presenting dual banquet halls, photography galleries, instant hall availability checks, and direct management contact.',
    features: [
      'Dual-venue showcase for Evan-e-Hakimi & Qadri Hall',
      'Direct check-hall-availability enquiry flow',
      'One-tap call & coordination access to venue management',
      'Refined gold-and-ivory editorial visual presentation',
    ],
    stack: ['React', 'TypeScript', 'Tailwind CSS', 'Vercel'],
    accentColor: '#D4B478',
    bg: '#1C1915',
    screenshots: ['/folio/hakimi-1.jpg'],
  },
];
