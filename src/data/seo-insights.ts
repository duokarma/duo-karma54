export interface InsightArticle {
  slug: string;
  title: string;
  metaTitle: string;
  metaDescription: string;
  category: string;
  publishedAt: string;
  readTime: string;
  summary: string;
  relatedServicePath: string;
  relatedServiceLabel: string;
  relatedWorkPath?: string;
  relatedWorkLabel?: string;
  sections: {
    heading: string;
    paragraphs: string[];
  }[];
}

export const INSIGHT_ARTICLES: InsightArticle[] = [
  {
    slug: 'custom-erp-vs-spreadsheets-india',
    title: 'Custom ERP & Business Management vs. Spreadsheets for Growing Indian Teams',
    metaTitle: 'Custom ERP vs. Spreadsheets for Indian Businesses | DuoKarma Insights',
    metaDescription:
      'Learn when growing Indian businesses should move from scattered spreadsheets and manual WhatsApp updates to a unified custom ERP and CRM system.',
    category: 'ERP & OPERATIONS',
    publishedAt: '2026-12-13',
    readTime: '4 min read',
    summary:
      'Spreadsheets work well in the first months of a business, but multi-branch teams, field sales, and GST billing quickly expose version conflicts and blind spots.',
    relatedServicePath: '/services/erp-crm-systems',
    relatedServiceLabel: 'Explore Custom ERP & CRM Systems',
    relatedWorkPath: '/work/alvoun',
    relatedWorkLabel: 'Case Study: Alvoun Field PWA',
    sections: [
      {
        heading: 'Where Spreadsheets Start Costing Operational Time',
        paragraphs: [
          'Most service and distribution businesses start with a combination of spreadsheets, messaging groups, and standalone billing tools. At low volume, manual handoffs feel fast.',
          'Once multiple branches, field representatives, or floor managers enter the picture, the same customer or stock record gets updated in two places—creating discrepancies in inventory, follow-ups, and daily cash reconciliation.',
        ],
      },
      {
        heading: 'Why Off-the-Shelf Suites Often Sit Unused',
        paragraphs: [
          'Generic ERP products frequently ship with dozens of rigid screens built for unrelated industries. Teams end up exporting data back into spreadsheets just to track their actual workflow.',
          'A custom-engineered operations system models your exact roles—for example, separating floor-manager daily terminals from owner-level financial ledgers—so staff adopt it immediately.',
        ],
      },
      {
        heading: 'Designing for Real Field & Branch Conditions',
        paragraphs: [
          'For field sales teams or multi-branch outlets across India, mobile responsiveness, offline-capable Progressive Web App (PWA) caching, and GST-ready invoicing are essential—not optional add-ons.',
        ],
      },
    ],
  },
  {
    slug: 'multi-branch-salon-booking-gst-operations',
    title: 'Unifying Multi-Branch Appointments, Staff Schedules & GST Billing',
    metaTitle: 'Multi-Branch Salon & Service Booking Operations | DuoKarma Insights',
    metaDescription:
      'How connecting public booking websites with internal branch dashboards eliminates double bookings and streamlines stylist scheduling and GST invoicing.',
    category: 'ADMIN PORTALS',
    publishedAt: '2026-12-13',
    readTime: '4 min read',
    summary:
      'When your public website, front-desk calendar, and GST billing console share one database, multi-branch service businesses eliminate manual re-entry.',
    relatedServicePath: '/services/admin-dashboards',
    relatedServiceLabel: 'Explore Custom Admin Dashboards',
    relatedWorkPath: '/work/wow-salon',
    relatedWorkLabel: 'Case Study: WOW Salon Portal',
    sections: [
      {
        heading: 'The Cost of Disconnected Website Enquiries',
        paragraphs: [
          'Many hospitality, salon, and venue businesses run an attractive marketing website that simply sends form enquiries to email—leaving front-desk staff to manually check availability and re-type customer details.',
        ],
      },
      {
        heading: 'One Connected System: Website + Branch Console',
        paragraphs: [
          'By pairing the customer-facing site with a role-scoped admin portal, service catalogs stay synchronized, stylist schedules update in real time, and client visit history feeds directly into automated GST invoicing.',
          'Owners gain a unified view across branches without calling managers for end-of-day summaries.',
        ],
      },
    ],
  },
  {
    slug: 'ai-business-assistants-lead-qualification',
    title: 'How AI Business Assistants Qualify Leads & Automate Scheduling Without Scripted Bots',
    metaTitle: 'AI Business Assistants & Automated Lead Qualification | DuoKarma Insights',
    metaDescription:
      'Understand how modern AI website concierges answer customer questions from verified knowledge, qualify project scope, and automate calendar bookings.',
    category: 'AI & AUTOMATION',
    publishedAt: '2026-12-13',
    readTime: '4 min read',
    summary:
      'Visitors rarely want to click through rigid 10-step button trees. Grounded AI assistants conduct natural conversations while enforcing strict backend validation.',
    relatedServicePath: '/services/ai-automation',
    relatedServiceLabel: 'Explore AI Assistants & Automation',
    relatedWorkPath: '/work/al-sayab',
    relatedWorkLabel: 'Case Study: Al Sayab Concierge',
    sections: [
      {
        heading: 'Moving Beyond Rule-Based Chat Trees',
        paragraphs: [
          'Traditional website widgets force visitors to pick from rigid menu buttons before they can ask a simple question about scope, timelines, or existing project support.',
          'An AI business assistant grounded in verified company knowledge can answer naturally across languages while keeping every response aligned with actual services.',
        ],
      },
      {
        heading: 'Connecting Conversation to Real Backend Workflows',
        paragraphs: [
          'The real value is not just chat—it is structured action: capturing qualified lead summaries, checking live calendar availability to prevent double bookings, sending confirmations, and alerting the team via WhatsApp or email.',
          'Keeping all model calls, validation, and database operations server-side ensures customer data and API credentials remain protected.',
        ],
      },
    ],
  },
];

export function getInsightBySlug(slug: string): InsightArticle | undefined {
  return INSIGHT_ARTICLES.find((a) => a.slug === slug);
}
