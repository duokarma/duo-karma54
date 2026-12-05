export interface FolioProject {
  id: string;
  number: string;
  name: string;
  category: string;
  overview: string;
  features: string[];
  stack: string[];
  accentColor: string;
  liveUrl?: string;
  screenshots: string[];
  logoUrl?: string;
}

export const FOLIO_PROJECTS: FolioProject[] = [
  {
    id: 'ten11',
    number: '01',
    name: 'TEN11',
    category: 'Luxury Salon Operating System',
    overview:
      'Production salon administration system built for TEN11 to coordinate customers, staff schedules, inventory tracking, and branch finances in a secured dashboard.',
    features: [
      'Smart operational dashboard with real-time branch overview',
      'Customer visit records & staff schedule management',
      'Inventory tracking and daily financial ledgers',
    ],
    stack: ['React', 'TypeScript', 'Tailwind CSS', 'Vercel'],
    accentColor: '#C5A46D',
    liveUrl: 'https://tens-11.vercel.app/',
    screenshots: ['/folio/ten11-1.jpg'],
    logoUrl: '/apps/ten11-logo.jpg',
  },
  {
    id: 'alvoun',
    number: '02',
    name: 'ALVOUN',
    category: 'Field Sales & Route Operations PWA',
    overview:
      'Installable Progressive Web App engineered for Alvoun to support field sales, distribution workflows, route operations, and offline-capable mobile sessions.',
    features: [
      'Encrypted session authentication for field teams',
      'Installable PWA support for fast mobile & offline access',
      'Field sales, distribution & route operations dashboard',
    ],
    stack: ['React', 'TypeScript', 'PWA', 'Vercel'],
    accentColor: '#1E6B73',
    liveUrl: 'https://alvoun.vercel.app',
    screenshots: ['/folio/alvoun-1.jpg'],
    logoUrl: '/apps/alvoun-logo.png',
  },
  {
    id: 'pathway',
    number: '03',
    name: 'PATHWAY',
    category: 'Education Consultancy & Admin Suite',
    overview:
      'Public web presence and dedicated companion administration portal built for Pathway Education Consultancy in Dahod to manage admissions counselling and visa guidance.',
    features: [
      'Editorial brand showcase paired with dedicated admin console',
      'Live ticker for exam dates, university intakes & visa timelines',
      'Structured consultation flows and inquiry routing',
    ],
    stack: ['React', 'TypeScript', 'Tailwind CSS', 'Vercel'],
    accentColor: '#3E8E7E',
    liveUrl: 'https://pathway-gamma-nine.vercel.app/',
    screenshots: ['/folio/pathway-1.jpg', '/folio/pathway-2.jpg'],
    logoUrl: '/apps/pathway-logo.png',
  },
  {
    id: 'level-up',
    number: '04',
    name: 'LEVEL UP',
    category: 'Pool & Snooker Club Operations',
    overview:
      'Real-time arena management terminal engineered for Level Up Pool & Snooker Club featuring role-based floor manager & owner access, table timers, and F&B billing.',
    features: [
      'Role-scoped terminal authentication (Manager & Club Owner)',
      'Live snooker & pool table session timer tracking',
      'Integrated floor operations and F&B billing console',
    ],
    stack: ['React', 'TypeScript', 'Tailwind CSS', 'Vercel'],
    accentColor: '#10B981',
    liveUrl: 'https://level-up-six-wheat.vercel.app/',
    screenshots: ['/folio/levelup-1.jpg'],
    logoUrl: '/apps/levelup-logo.svg',
  },
  {
    id: 'wow-salon',
    number: '05',
    name: 'WOW SALON',
    category: 'Multi-Branch Web & Admin Portal',
    overview:
      'Public luxury grooming website and companion branch management console unifying stylist appointments, service catalogs, GST billing, and client history.',
    features: [
      'Customer website integrated with multi-branch admin portal',
      'Unified stylist scheduling & service catalog management',
      'Client digital visit history & automated invoicing',
    ],
    stack: ['React', 'TypeScript', 'Tailwind CSS', 'Supabase'],
    accentColor: '#D4AC6E',
    liveUrl: 'https://www.wowsalon.in/',
    screenshots: ['/folio/wow-salon-1.jpg', '/folio/wow-salon-2.jpg'],
    logoUrl: '/apps/wow-salon-logo.webp',
  },
  {
    id: 'al-sayab',
    number: '06',
    name: 'AL SAYAB CONCIERGE',
    category: 'WhatsApp Automation & CRM Suite',
    overview:
      'Interactive Dubai real-estate concierge and automated CRM workspace demonstrating live WhatsApp inquiry handling, brochure dispatch, and lead pipeline sync.',
    features: [
      'Interactive WhatsApp Business concierge conversation flow',
      'Automated brochure & payment-plan card dispatch',
      'Live 4-stage agency CRM lead qualification pipeline',
    ],
    stack: ['React', 'TypeScript', 'Framer Motion', 'Tailwind CSS'],
    accentColor: '#C5A46D',
    liveUrl: '/demo/al-sayab',
    screenshots: ['/folio/al-sayab-1.jpg'],
  },
];
