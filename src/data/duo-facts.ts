import { ORGANIZATION_ID, SITE_URL } from '@/lib/seo';

export interface DuoServiceItem {
  id: string;
  number: string;
  title: string;
  summary: string;
  details: string;
  deliverables: readonly string[];
}

export const DUOKARMA_SERVICES: readonly DuoServiceItem[] = [
  {
    id: 'website-development',
    number: '01',
    title: 'Web Platforms & Websites',
    summary: 'Fast, responsive websites and web platforms structured for brand authority, search crawlability, and client enquiries.',
    details:
      'Editorial websites and multi-page web platforms engineered for fast load performance, clean mobile responsiveness, structured metadata, and clear user journeys.',
    deliverables: [
      'Responsive websites and web platforms built on React and TypeScript',
      'Technical SEO, structured schema, and Core Web Vitals optimization',
      'Direct enquiry workflows connected to email and CRM pipelines',
    ],
  },
  {
    id: 'web-mobile-applications',
    number: '02',
    title: 'Web & Mobile Application Development',
    summary: 'Full-stack web applications, Progressive Web Apps (PWAs), and mobile applications tailored to real operations.',
    details:
      'Modular full-stack web software, Progressive Web Apps, and iOS/Android mobile applications built with modern frameworks, typed APIs, and relational databases.',
    deliverables: [
      'Next.js and React web applications with strict TypeScript architecture',
      'Mobile applications and installable offline-resilient PWAs',
      'PostgreSQL, Supabase, Prisma, and LibSQL database engineering',
    ],
  },
  {
    id: 'ui-ux-design',
    number: '03',
    title: 'UI/UX Design',
    summary: 'Clear, approachable interfaces designed around daily team speed and refined user experience.',
    details:
      'Proportional typography, cohesive design systems, and device-tested interaction flows that work smoothly for both operational portals and customer-facing software.',
    deliverables: [
      'Design systems with reusable UI components and accessibility states',
      'Mobile-first layouts verified across phones, tablets, and desktops',
      'Intuitive operational screens tailored for non-technical team adoption',
    ],
  },
  {
    id: 'ai-integration-automation',
    number: '04',
    title: 'Intelligent Automation Solutions',
    summary: 'Practical workflow automation, grounded business assistants, and system integrations.',
    details:
      'Grounded website assistants, WhatsApp inquiry automation, calendar scheduling integrations, and automated tasks that eliminate manual repetitive admin work.',
    deliverables: [
      'Business assistants grounded in verified company knowledge',
      'Automated lead qualification and calendar scheduling workflows',
      'Server-side provider failover, validation, and webhook integrations',
    ],
  },
  {
    id: 'custom-business-software',
    number: '05',
    title: 'Custom Business Software',
    summary: 'Dedicated software systems replacing disconnected spreadsheets and manual paper records.',
    details:
      'Purpose-built software for salons, clinics, education consultancies, retail counters, gyms, banquet venues, and distribution teams aligned to exact daily business logic.',
    deliverables: [
      'Inventory tracking, barcode/QR workflows, and automated GST invoicing',
      'Offline-first desktop and cloud-synced operational suites',
      'Role-scoped authentication and audit-ready financial ledgers',
    ],
  },
  {
    id: 'admin-dashboards-crm',
    number: '06',
    title: 'Business Management, ERP & CRM Systems',
    summary: 'Secure management consoles uniting leads, branches, staff schedules, and reporting.',
    details:
      'Role-based internal dashboards and custom ERP/CRM pipelines connecting public enquiries directly to owner oversight, multi-branch analytics, and staff coordination.',
    deliverables: [
      'Owner and manager consoles with role-based permissions',
      'Sales pipeline tracking, client history, and automated follow-ups',
      'Real-time revenue, booking, and branch performance reporting',
    ],
  },
] as const;

/** Technologies verified directly in DuoKarma production systems (folio-projects.ts). */
export const VERIFIED_TECHNOLOGIES: readonly { name: string; usage: string }[] = [
  { name: 'React & TypeScript', usage: 'Web platforms, admin portals, POS & business dashboards' },
  { name: 'Next.js', usage: 'Full-stack web applications, PWAs, education CRMs & club terminals' },
  { name: 'Tailwind CSS & Framer Motion', usage: 'Responsive layouts, design systems & tactile motion' },
  { name: 'Supabase & PostgreSQL', usage: 'Role-secured databases, branch sync & real-time operations' },
  { name: 'Prisma, LibSQL & SQLite', usage: 'Field PWAs, barcode POS terminals & offline-first storage' },
  { name: 'Electron', usage: 'Offline-capable Windows desktop software for fitness clubs' },
  { name: 'Cloudflare R2 & Vercel', usage: 'Protected document vaults, static edge delivery & serverless APIs' },
];

export function buildServiceEntities() {
  return DUOKARMA_SERVICES.map((svc) => ({
    '@type': 'Service',
    '@id': `${SITE_URL}/#${svc.id}`,
    name: svc.title,
    serviceType: svc.title,
    description: svc.details,
    provider: { '@id': ORGANIZATION_ID },
    url: `${SITE_URL}/`,
  }));
}
