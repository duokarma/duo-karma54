import fs from 'node:fs';
import path from 'node:path';

const distDir = path.resolve(process.cwd(), 'dist');
const templatePath = path.join(distDir, 'index.html');

if (!fs.existsSync(templatePath)) {
  console.error('dist/index.html not found; skipping SEO pre-render.');
  process.exit(1);
}

const templateHtml = fs.readFileSync(templatePath, 'utf8');
const SITE_URL = 'https://duokarma.in';

const ROUTES = [
  {
    path: '/about',
    title: 'About DuoKarma | Software Engineering & AI Agency',
    description:
      'DuoKarma is a software engineering and AI agency in Gandhinagar, Gujarat, India, co-founded by Moiz Dheela and Hatim Suttar, building custom software, web apps, and AI automation.',
    type: 'AboutPage',
  },
  {
    path: '/founders',
    title: 'DuoKarma Founders | Moiz Dheela & Hatim Suttar',
    description:
      'Meet Moiz Dheela and Hatim Suttar, Co-Founders of DuoKarma—a software engineering and AI agency in Gandhinagar, Gujarat, India.',
    type: 'CollectionPage',
  },
  {
    path: '/founders/moiz-dheela',
    title: 'Moiz Dheela — Co-Founder of DuoKarma | Software Engineering & AI Agency',
    description:
      'Moiz Dheela is Co-Founder of DuoKarma, a software engineering and AI agency in Gandhinagar, Gujarat, India building custom software, web applications, and AI business solutions.',
    type: 'ProfilePage',
    schemaId: `${SITE_URL}/#moiz-dheela`,
  },
  {
    path: '/founders/hatim-suttar',
    title: 'Hatim Suttar — Co-Founder of DuoKarma | Software Engineering & AI Agency',
    description:
      'Hatim Suttar is Co-Founder of DuoKarma, a software engineering and AI agency in Gandhinagar, Gujarat, India specializing in custom software, web apps, and AI automation.',
    type: 'ProfilePage',
    schemaId: `${SITE_URL}/#hatim-suttar`,
  },
  {
    path: '/work',
    title: 'Selected Work & Case Studies | DuoKarma',
    description:
      'Explore real production systems engineered by DuoKarma: salon operating systems, field sales PWAs, education consultancy portals, club terminals, and multi-branch dashboards.',
    type: 'CollectionPage',
  },
  {
    path: '/work/ten11',
    title: 'TEN11 — Luxury Salon Operating System Case Study | DuoKarma',
    description:
      'Production salon administration system built for TEN11 to coordinate customers, staff schedules, inventory tracking, and branch finances in a secured dashboard.',
    type: 'SoftwareApplication',
  },
  {
    path: '/work/alvoun',
    title: 'ALVOUN — Field Sales & Route Operations PWA Case Study | DuoKarma',
    description:
      'Installable Progressive Web App engineered for Alvoun to support field sales, distribution workflows, route operations, and offline-capable mobile sessions.',
    type: 'SoftwareApplication',
  },
  {
    path: '/work/pathway',
    title: 'PATHWAY — Education Consultancy & Admin Suite Case Study | DuoKarma',
    description:
      'Public web presence and dedicated companion administration portal built for Pathway Education Consultancy in Dahod to manage admissions counselling and visa guidance.',
    type: 'SoftwareApplication',
  },
  {
    path: '/work/level-up',
    title: 'LEVEL UP — Pool & Snooker Club Operations Case Study | DuoKarma',
    description:
      'Real-time arena management terminal engineered for Level Up Pool & Snooker Club featuring role-based floor manager & owner access, table timers, and F&B billing.',
    type: 'SoftwareApplication',
  },
  {
    path: '/work/wow-salon',
    title: 'WOW SALON — Multi-Branch Web & Admin Portal Case Study | DuoKarma',
    description:
      'Public luxury grooming website and companion branch management console unifying stylist appointments, service catalogs, GST billing, and client history.',
    type: 'SoftwareApplication',
  },
  {
    path: '/work/al-sayab',
    title: 'AL SAYAB CONCIERGE — WhatsApp Automation & CRM Suite Case Study | DuoKarma',
    description:
      'Interactive Dubai real-estate concierge and automated CRM workspace demonstrating live WhatsApp inquiry handling, brochure dispatch, and lead pipeline sync.',
    type: 'SoftwareApplication',
  },
  {
    path: '/work/al-bhurani',
    title: 'AL-BHURANI — Franchise POS & Barcode Inventory Case Study | DuoKarma',
    description:
      'Luxury black-and-gold POS billing, USB/webcam barcode scanning, thermal label printing, and stock management system engineered for AL-BHURANI Sweets & Dry Items.',
    type: 'SoftwareApplication',
  },
  {
    path: '/work/duokarma-gymos',
    title: 'DUOKARMA GYMOS — Offline-First Gym Management OS Case Study | DuoKarma',
    description:
      'White-label, offline-first Windows desktop gym and fitness club management software with SQLite WAL storage, QR check-in, encrypted backups, and GST billing.',
    type: 'SoftwareApplication',
  },
  {
    path: '/work/vj-hair-salon',
    title: 'VJ HAIR & BEAUTY — Salon Management & Billing Suite Case Study | DuoKarma',
    description:
      'Bespoke salon management and executive dashboard crafted for VJ Hair & Beauty Studio for appointments, client profiles, staff commissions, and PDF billing.',
    type: 'SoftwareApplication',
  },
  {
    path: '/work/evan-e-hakimi',
    title: 'EVAN-E-HAKIMI — Banquet Venue & Hall Booking Web Case Study | DuoKarma',
    description:
      'Digital venue platform built for Evan-e-Hakimi & Qadri Hall in Dahod presenting dual banquet halls, photography, availability checks, and direct contact.',
    type: 'SoftwareApplication',
  },
  {
    path: '/insights',
    title: 'Engineering Insights & Guides | DuoKarma',
    description:
      'Practical guides on custom ERP/CRM systems, multi-branch operations portals, and AI business automation for Indian and global businesses.',
    type: 'Blog',
  },
  {
    path: '/insights/custom-erp-vs-spreadsheets-india',
    title: 'Custom ERP vs. Spreadsheets for Indian Businesses | DuoKarma Insights',
    description:
      'Learn when growing Indian businesses should move from scattered spreadsheets and manual WhatsApp updates to a unified custom ERP and CRM system.',
    type: 'Article',
  },
  {
    path: '/insights/multi-branch-salon-booking-gst-operations',
    title: 'Multi-Branch Salon & Service Booking Operations | DuoKarma Insights',
    description:
      'How connecting public booking websites with internal branch dashboards eliminates double bookings and streamlines stylist scheduling and GST invoicing.',
    type: 'Article',
  },
  {
    path: '/insights/ai-business-assistants-lead-qualification',
    title: 'AI Business Assistants & Automated Lead Qualification | DuoKarma Insights',
    description:
      'Understand how modern AI website concierges answer customer questions from verified knowledge, qualify project scope, and automate calendar bookings.',
    type: 'Article',
  },
  {
    path: '/demo/dubai-real-estate',
    title: 'Dubai Real Estate Interactive Demo | DuoKarma',
    description:
      'Interactive Dubai real-estate showcase and automated WhatsApp lead-qualification & CRM demo engineered by DuoKarma.',
    type: 'WebPage',
  },
  {
    path: '/privacy-policy',
    title: 'Privacy Policy | DuoKarma',
    description:
      'Read how DuoKarma handles consultation inquiries, website storage, and data protection.',
    type: 'WebPage',
  },
  {
    path: '/cookie-policy',
    title: 'Cookie Policy | DuoKarma',
    description:
      'Review DuoKarma cookie categories, strictly necessary storage, and consent preferences.',
    type: 'WebPage',
  },
];

function escapeHtml(str) {
  return str
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

for (const route of ROUTES) {
  const canonical = `${SITE_URL}${route.path}`;
  const safeTitle = escapeHtml(route.title);
  const safeDesc = escapeHtml(route.description);

  let html = templateHtml
    .replace(/<title>.*?<\/title>/, '<title>DuoKarma</title>')
    .replace(
      /<meta name="description" content="[^"]*"\s*\/>/,
      `<meta name="description" content="${safeDesc}" />`
    )
    .replace(
      /<link rel="canonical" href="[^"]*"\s*\/>/,
      `<link rel="canonical" href="${canonical}" />`
    )
    .replace(
      /<meta property="og:url" content="[^"]*"\s*\/>/,
      `<meta property="og:url" content="${canonical}" />`
    )
    .replace(
      /<meta property="og:title" content="[^"]*"\s*\/>/,
      `<meta property="og:title" content="${safeTitle}" />`
    )
    .replace(
      /<meta property="og:description" content="[^"]*"\s*\/>/,
      `<meta property="og:description" content="${safeDesc}" />`
    )
    .replace(
      /<meta name="twitter:url" content="[^"]*"\s*\/>/,
      `<meta name="twitter:url" content="${canonical}" />`
    )
    .replace(
      /<meta name="twitter:title" content="[^"]*"\s*\/>/,
      `<meta name="twitter:title" content="${safeTitle}" />`
    )
    .replace(
      /<meta name="twitter:description" content="[^"]*"\s*\/>/,
      `<meta name="twitter:description" content="${safeDesc}" />`
    );

  if (route.type === 'Article') {
    html = html.replace(
      /<meta property="og:type" content="[^"]*"\s*\/>/,
      `<meta property="og:type" content="article" />`
    );
  } else if (route.type === 'ProfilePage') {
    html = html.replace(
      /<meta property="og:type" content="[^"]*"\s*\/>/,
      `<meta property="og:type" content="profile" />`
    );
  }

  if (route.type === 'ProfilePage' && route.schemaId) {
    const profileSchema = {
      '@context': 'https://schema.org',
      '@graph': [
        {
          '@type': 'ProfilePage',
          '@id': `${canonical}#webpage`,
          url: canonical,
          name: route.title,
          description: route.description,
          isPartOf: { '@id': `${SITE_URL}/#website` },
          mainEntity: { '@id': route.schemaId },
        },
        {
          '@type': 'BreadcrumbList',
          itemListElement: [
            { '@type': 'ListItem', position: 1, name: 'Home', item: `${SITE_URL}/` },
            { '@type': 'ListItem', position: 2, name: 'Founders', item: `${SITE_URL}/founders` },
            {
              '@type': 'ListItem',
              position: 3,
              name: route.schemaId.endsWith('moiz-dheela') ? 'Moiz Dheela' : 'Hatim Suttar',
              item: canonical,
            },
          ],
        },
      ],
    };
    html = html.replace(
      '</head>',
      `    <script id="dk-route-schema" type="application/ld+json">${JSON.stringify(profileSchema)}</script>\n  </head>`
    );
  } else if (route.type === 'AboutPage' || route.type === 'CollectionPage') {
    const pageSchema = {
      '@context': 'https://schema.org',
      '@graph': [
        {
          '@type': route.type,
          '@id': `${canonical}#webpage`,
          url: canonical,
          name: route.title,
          description: route.description,
          isPartOf: { '@id': `${SITE_URL}/#website` },
          about: { '@id': `${SITE_URL}/#organization` },
          ...(route.path === '/founders'
            ? {
                mainEntity: [
                  { '@id': `${SITE_URL}/#moiz-dheela` },
                  { '@id': `${SITE_URL}/#hatim-suttar` },
                ],
              }
            : { mainEntity: { '@id': `${SITE_URL}/#organization` } }),
        },
        {
          '@type': 'BreadcrumbList',
          itemListElement: [
            { '@type': 'ListItem', position: 1, name: 'Home', item: `${SITE_URL}/` },
            {
              '@type': 'ListItem',
              position: 2,
              name: route.path === '/about' ? 'About' : 'Founders',
              item: canonical,
            },
          ],
        },
      ],
    };
    html = html.replace(
      '</head>',
      `    <script id="dk-route-schema" type="application/ld+json">${JSON.stringify(pageSchema)}</script>\n  </head>`
    );
  }

  const outDir = path.join(distDir, route.path.replace(/^\/+/, ''));
  fs.mkdirSync(outDir, { recursive: true });
  fs.writeFileSync(path.join(outDir, 'index.html'), html, 'utf8');
}

console.log(`Pre-rendered SEO HTML shells for ${ROUTES.length} public routes.`);
