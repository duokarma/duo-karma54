import { ORGANIZATION_ID, SITE_URL } from '@/lib/seo';

export interface DuoServiceItem {
  id: string;
  number: string;
  title: string;
  summary: string;
  details: string;
  deliverables: readonly string[];
}

export interface DuoFaqItem {
  question: string;
  answer: string;
}

export const DUOKARMA_SERVICES: readonly DuoServiceItem[] = [
  {
    id: 'website-development',
    number: '01',
    title: 'Website Development',
    summary: 'Fast, responsive websites structured for brand authority, search crawlability, and client enquiries.',
    details:
      'Editorial marketing websites and multi-page web platforms engineered for fast load performance, clean mobile responsiveness, structured metadata, and clear conversion journeys.',
    deliverables: [
      'Responsive editorial websites built on React and TypeScript',
      'Technical SEO, structured schema, and Core Web Vitals optimization',
      'Direct enquiry workflows connected to email and CRM pipelines',
    ],
  },
  {
    id: 'web-application-development',
    number: '02',
    title: 'Web Application Development',
    summary: 'Full-stack web applications and Progressive Web Apps tailored to real operational workflows.',
    details:
      'Modular full-stack web software built with modern frontend frameworks, typed APIs, and relational databases to handle field operations, client bookings, and multi-branch teams.',
    deliverables: [
      'Next.js and React web applications with strict TypeScript architecture',
      'Installable offline-resilient Progressive Web Apps (PWAs)',
      'PostgreSQL, Supabase, Prisma, and LibSQL database engineering',
    ],
  },
  {
    id: 'ui-ux-design',
    number: '03',
    title: 'UI/UX Design',
    summary: 'Clear, approachable interfaces designed around daily team speed and refined client presentation.',
    details:
      'Proportional typography, cohesive design systems, and device-tested interaction flows that work smoothly for both executive portals and consumer-facing websites.',
    deliverables: [
      'Design systems with reusable UI components and accessibility states',
      'Mobile-first layouts verified across phones, tablets, and desktops',
      'Intuitive operational screens tailored for non-technical staff adoption',
    ],
  },
  {
    id: 'ai-integration-automation',
    number: '04',
    title: 'AI Integration and Automation',
    summary: 'Practical AI business assistants, automated lead qualification, and workflow integrations.',
    details:
      'Grounded AI website assistants, WhatsApp inquiry automation, calendar scheduling integrations, and background tasks that reduce manual repetitive admin work.',
    deliverables: [
      'AI business assistants grounded in verified company knowledge',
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
    title: 'Admin Dashboards and CRM Development',
    summary: 'Secure management consoles uniting leads, branches, staff schedules, and reporting.',
    details:
      'Role-based internal dashboards and custom CRM pipelines connecting public website enquiries directly to owner oversight, multi-branch analytics, and staff coordination.',
    deliverables: [
      'Owner and manager consoles with role-based permissions',
      'Sales pipeline tracking, client history, and automated follow-ups',
      'Real-time revenue, booking, and branch performance reporting',
    ],
  },
] as const;

/** Technologies verified directly in DuoKarma production systems (folio-projects.ts). */
export const VERIFIED_TECHNOLOGIES: readonly { name: string; usage: string }[] = [
  { name: 'React & TypeScript', usage: 'Editorial websites, admin portals, POS & studio dashboards' },
  { name: 'Next.js', usage: 'Full-stack web applications, PWAs, education CRMs & club terminals' },
  { name: 'Tailwind CSS & Framer Motion', usage: 'Responsive layouts, design systems & tactile motion' },
  { name: 'Supabase & PostgreSQL', usage: 'Role-secured databases, branch sync & real-time operations' },
  { name: 'Prisma, LibSQL & SQLite', usage: 'Field PWAs, barcode POS terminals & offline-first storage' },
  { name: 'Electron', usage: 'Offline-capable Windows desktop software for fitness clubs' },
  { name: 'Cloudflare R2 & Vercel', usage: 'Protected document vaults, static edge delivery & serverless APIs' },
];

export const DUOKARMA_FAQS: readonly DuoFaqItem[] = [
  {
    question: 'What is DuoKarma?',
    answer:
      'DuoKarma is a digital agency and software engineering company co-founded by Hatim Suttar and Moiz Dheela, designing and building websites, custom web applications, ERP and CRM systems, admin dashboards, and AI automation tools for clients in India and worldwide.',
  },
  {
    question: 'Who founded DuoKarma and who are the co-founders?',
    answer:
      'DuoKarma is co-founded by Hatim Suttar and Moiz Dheela, who lead technical engineering, product strategy, and client delivery together as equal co-founders.',
  },
  {
    question: 'What services does DuoKarma offer?',
    answer:
      'DuoKarma offers Website Development, Web Application Development, UI/UX Design, AI Integration and Automation, Custom Business Software, and Admin Dashboards and CRM Development.',
  },
  {
    question: 'Does DuoKarma develop custom business software and ERP/CRM systems?',
    answer:
      'Yes. DuoKarma builds tailored business management software, custom ERP and CRM platforms, role-scoped admin portals, GST billing systems, and multi-branch operations dashboards around each client workflow.',
  },
  {
    question: 'Does DuoKarma build AI-powered applications and workflow automation?',
    answer:
      'Yes. DuoKarma builds grounded AI website assistants, automated lead qualification flows, WhatsApp concierge integrations, and scheduling automation connected directly to backend systems.',
  },
  {
    question: 'How can businesses contact DuoKarma?',
    answer:
      'Businesses in India and worldwide can reach DuoKarma by email at duokarma54@gmail.com, by phone at +91 9313846266, or via the website Contact page and Nexus assistant.',
  },
] as const;

export function buildFaqPageEntity(pageUrl: string) {
  return {
    '@type': 'FAQPage',
    '@id': `${pageUrl}#faq`,
    mainEntity: DUOKARMA_FAQS.map((item) => ({
      '@type': 'Question',
      name: item.question,
      acceptedAnswer: {
        '@type': 'Answer',
        text: item.answer,
      },
    })),
  };
}

export function buildServiceEntities() {
  return DUOKARMA_SERVICES.map((svc) => ({
    '@type': 'Service',
    '@id': `${SITE_URL}/services#${svc.id}`,
    name: svc.title,
    serviceType: svc.title,
    description: svc.details,
    provider: { '@id': ORGANIZATION_ID },
    areaServed: ['India', 'Worldwide'],
    url: `${SITE_URL}/services`,
  }));
}
