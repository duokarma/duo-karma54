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
const ORGANIZATION_ID = `${SITE_URL}/#organization`;
const WEBSITE_ID = `${SITE_URL}/#website`;
const OG_IMAGE_URL = `${SITE_URL}/og-image.jpg`;

function escapeHtml(str) {
  return str
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

const HOME_SCHEMA = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'WebPage',
      '@id': `${SITE_URL}/#webpage`,
      url: `${SITE_URL}/`,
      name: 'DuoKarma — Software Engineering & AI Agency | Custom Software, ERP/CRM & AI Solutions',
      description:
        'DuoKarma is a software engineering and AI agency in Gandhinagar, Gujarat, India, co-founded by Moiz Dheela and Hatim Suttar, building custom web apps, ERP/CRM platforms, and AI automation.',
      isPartOf: { '@id': WEBSITE_ID },
      about: { '@id': ORGANIZATION_ID },
    },
    {
      '@type': 'Service',
      '@id': `${SITE_URL}/#service-custom-software`,
      name: 'Custom Software & Web Application Development',
      serviceType: 'Software Engineering',
      provider: { '@id': ORGANIZATION_ID },
      areaServed: ['India', 'Worldwide'],
      description:
        'Full-stack websites, progressive web apps, and custom business software tailored to operational requirements.',
    },
    {
      '@type': 'Service',
      '@id': `${SITE_URL}/#service-erp-crm`,
      name: 'Custom ERP, CRM & Admin Portals',
      serviceType: 'Enterprise Resource Planning & CRM',
      provider: { '@id': ORGANIZATION_ID },
      areaServed: ['India', 'Worldwide'],
      description:
        'Role-based dashboards, multi-branch operations consoles, GST billing, inventory control, and sales pipelines.',
    },
    {
      '@type': 'Service',
      '@id': `${SITE_URL}/#service-ai-automation`,
      name: 'AI Business Assistants & Workflow Automation',
      serviceType: 'Artificial Intelligence Solutions',
      provider: { '@id': ORGANIZATION_ID },
      areaServed: ['India', 'Worldwide'],
      description:
        'Grounded AI assistants, automated lead qualification, scheduling integrations, and backend workflow automation.',
    },
    {
      '@type': 'FAQPage',
      '@id': `${SITE_URL}/#faq`,
      mainEntity: [
        {
          '@type': 'Question',
          name: 'Who are the co-founders of DuoKarma?',
          acceptedAnswer: {
            '@type': 'Answer',
            text: 'DuoKarma is co-founded by Moiz Dheela and Hatim Suttar in Gandhinagar, Gujarat, India.',
          },
        },
        {
          '@type': 'Question',
          name: 'What does DuoKarma build?',
          acceptedAnswer: {
            '@type': 'Answer',
            text: 'DuoKarma engineers custom software, web applications, business management systems, ERP and CRM platforms, role-based admin dashboards, and AI workflow automation for growing businesses.',
          },
        },
        {
          '@type': 'Question',
          name: 'Where is DuoKarma located and who does it serve?',
          acceptedAnswer: {
            '@type': 'Answer',
            text: 'DuoKarma is based in Gandhinagar, Gujarat, India and delivers software engineering and AI solutions for businesses in India and worldwide.',
          },
        },
      ],
    },
  ],
};

const HOME_NOSCRIPT = `<noscript><main style="max-width:780px;margin:40px auto;padding:24px;font-family:sans-serif;color:#F5F2EB;background:#111318;"><h1>DuoKarma — Software Engineering &amp; AI Agency</h1><p>DuoKarma is a software engineering and AI agency in Gandhinagar, Gujarat, India, co-founded by <a href="/founders/moiz-dheela">Moiz Dheela</a> and <a href="/founders/hatim-suttar">Hatim Suttar</a>.</p><p>We design and engineer custom web applications, ERP and CRM platforms, role-based admin portals, and AI workflow automation for businesses in India and worldwide.</p><nav aria-label="Primary links"><ul><li><a href="/founders">DuoKarma Founders (Moiz Dheela &amp; Hatim Suttar)</a></li><li><a href="/founders/moiz-dheela">Moiz Dheela — Co-Founder of DuoKarma</a></li><li><a href="/founders/hatim-suttar">Hatim Suttar — Co-Founder of DuoKarma</a></li><li><a href="/work">Selected Production Work</a></li><li><a href="/insights">Engineering Insights</a></li></ul></nav></main></noscript>`;

const ROUTES = [
  {
    path: '/founders',
    title: 'Moiz Dheela & Hatim Suttar — Co-Founders of DuoKarma | Software Engineering & AI Agency',
    description:
      'Meet Moiz Dheela and Hatim Suttar, Co-Founders of DuoKarma—a software engineering and AI agency in Gandhinagar, Gujarat, India.',
    type: 'CollectionPage',
    breadcrumbName: 'Founders',
    noscriptHtml: `<noscript><main><h1>Moiz Dheela &amp; Hatim Suttar — Co-Founders of DuoKarma</h1><p>DuoKarma is a software engineering and AI agency in Gandhinagar, Gujarat, India, led equally by Co-Founders <a href="/founders/moiz-dheela">Moiz Dheela</a> and <a href="/founders/hatim-suttar">Hatim Suttar</a>.</p></main></noscript>`,
  },
  {
    path: '/founders/moiz-dheela',
    title: 'Moiz Dheela — Co-Founder of DuoKarma | Software Engineering & AI Agency',
    description:
      'Moiz Dheela is Co-Founder of DuoKarma, a software engineering and AI agency in Gandhinagar, Gujarat, India building custom software, web applications, and AI business solutions.',
    type: 'ProfilePage',
    schemaId: `${SITE_URL}/#moiz-dheela`,
    breadcrumbName: 'Moiz Dheela',
    noscriptHtml: `<noscript><main><h1>Moiz Dheela — Co-Founder of DuoKarma</h1><p>Moiz Dheela leads product strategy, operational discovery, and client delivery at <a href="/">DuoKarma</a> alongside Co-Founder <a href="/founders/hatim-suttar">Hatim Suttar</a> in Gandhinagar, Gujarat, India.</p></main></noscript>`,
  },
  {
    path: '/founders/hatim-suttar',
    title: 'Hatim Suttar — Co-Founder of DuoKarma | Software Engineering & AI Agency',
    description:
      'Hatim Suttar is Co-Founder of DuoKarma, a software engineering and AI agency in Gandhinagar, Gujarat, India specializing in custom software, web apps, and AI automation.',
    type: 'ProfilePage',
    schemaId: `${SITE_URL}/#hatim-suttar`,
    breadcrumbName: 'Hatim Suttar',
    noscriptHtml: `<noscript><main><h1>Hatim Suttar — Co-Founder of DuoKarma</h1><p>Hatim Suttar leads technical architecture, full-stack development, UI/UX engineering, and AI automation at <a href="/">DuoKarma</a> alongside Co-Founder <a href="/founders/moiz-dheela">Moiz Dheela</a> in Gandhinagar, Gujarat, India.</p><p><a href="https://contra.com/hatim_suttar_i35iuwhz" rel="noopener noreferrer">Hatim Suttar on Contra</a></p></main></noscript>`,
  },
  {
    path: '/work',
    title: 'Selected Work | DuoKarma',
    description:
      'Explore real production systems engineered by DuoKarma: salon operating systems, field sales PWAs, education consultancy portals, club terminals, and multi-branch dashboards.',
    type: 'CollectionPage',
    breadcrumbName: 'Work',
  },
  {
    path: '/work/ten11',
    title: 'TEN11 — Luxury Salon Operating System | DuoKarma',
    description:
      'Production salon administration system built for TEN11 to coordinate customers, staff schedules, inventory tracking, and branch finances in a secured dashboard.',
    type: 'SoftwareApplication',
    breadcrumbName: 'TEN11',
  },
  {
    path: '/work/alvoun',
    title: 'ALVOUN — Field Sales & Route Operations PWA | DuoKarma',
    description:
      'Installable Progressive Web App engineered for Alvoun to support field sales, distribution workflows, route operations, and offline-capable mobile sessions.',
    type: 'SoftwareApplication',
    breadcrumbName: 'ALVOUN',
  },
  {
    path: '/work/pathway',
    title: 'PATHWAY — Education Consultancy & Admin Suite | DuoKarma',
    description:
      'Public web presence and dedicated companion administration portal built for Pathway Education Consultancy in Dahod to manage admissions counselling and visa guidance.',
    type: 'SoftwareApplication',
    breadcrumbName: 'PATHWAY',
  },
  {
    path: '/work/level-up',
    title: 'LEVEL UP — Pool & Snooker Club Operations | DuoKarma',
    description:
      'Real-time arena management terminal engineered for Level Up Pool & Snooker Club featuring role-based floor manager & owner access, table timers, and F&B billing.',
    type: 'SoftwareApplication',
    breadcrumbName: 'LEVEL UP',
  },
  {
    path: '/work/wow-salon',
    title: 'WOW SALON — Multi-Branch Web & Admin Portal | DuoKarma',
    description:
      'Public luxury grooming website and companion branch management console unifying stylist appointments, service catalogs, GST billing, and client history.',
    type: 'SoftwareApplication',
    breadcrumbName: 'WOW SALON',
  },
  {
    path: '/work/al-sayab',
    title: 'AL SAYAB CONCIERGE — WhatsApp Automation & CRM Suite | DuoKarma',
    description:
      'Interactive Dubai real-estate concierge and automated CRM workspace demonstrating live WhatsApp inquiry handling, brochure dispatch, and lead pipeline sync.',
    type: 'SoftwareApplication',
    breadcrumbName: 'AL SAYAB CONCIERGE',
  },
  {
    path: '/work/al-bhurani',
    title: 'AL-BHURANI — Franchise POS & Barcode Inventory | DuoKarma',
    description:
      'Luxury black-and-gold POS billing, USB/webcam barcode scanning, thermal label printing, and stock management system engineered for AL-BHURANI Sweets & Dry Items.',
    type: 'SoftwareApplication',
    breadcrumbName: 'AL-BHURANI',
  },
  {
    path: '/work/duokarma-gymos',
    title: 'DUOKARMA GYMOS — Offline-First Gym Management OS | DuoKarma',
    description:
      'White-label, offline-first Windows desktop gym and fitness club management software with SQLite WAL storage, QR check-in, encrypted backups, and GST billing.',
    type: 'SoftwareApplication',
    breadcrumbName: 'DUOKARMA GYMOS',
  },
  {
    path: '/work/vj-hair-salon',
    title: 'VJ HAIR & BEAUTY — Salon Management & Billing Suite | DuoKarma',
    description:
      'Bespoke salon management and executive dashboard crafted for VJ Hair & Beauty Studio for appointments, client profiles, staff commissions, and PDF billing.',
    type: 'SoftwareApplication',
    breadcrumbName: 'VJ HAIR & BEAUTY',
  },
  {
    path: '/work/evan-e-hakimi',
    title: 'EVAN-E-HAKIMI — Banquet Venue & Hall Booking Web | DuoKarma',
    description:
      'Digital venue platform built for Evan-e-Hakimi & Qadri Hall in Dahod presenting dual banquet halls, photography, availability checks, and direct contact.',
    type: 'SoftwareApplication',
    breadcrumbName: 'EVAN-E-HAKIMI',
  },
  {
    path: '/insights',
    title: 'Engineering Insights & Guides | DuoKarma',
    description:
      'Practical guides on custom ERP/CRM systems, multi-branch operations portals, and AI business automation for Indian and global businesses.',
    type: 'Blog',
    breadcrumbName: 'Insights',
  },
  {
    path: '/insights/custom-erp-vs-spreadsheets-india',
    title: 'Custom ERP vs. Spreadsheets for Indian Businesses | DuoKarma Insights',
    description:
      'Learn when growing Indian businesses should move from scattered spreadsheets and manual WhatsApp updates to a unified custom ERP and CRM system.',
    type: 'Article',
    publishedAt: '2026-12-13',
    breadcrumbName: 'Custom ERP vs. Spreadsheets',
  },
  {
    path: '/insights/multi-branch-salon-booking-gst-operations',
    title: 'Multi-Branch Salon & Service Booking Operations | DuoKarma Insights',
    description:
      'How connecting public booking websites with internal branch dashboards eliminates double bookings and streamlines stylist scheduling and GST invoicing.',
    type: 'Article',
    publishedAt: '2026-12-13',
    breadcrumbName: 'Multi-Branch Salon Operations',
  },
  {
    path: '/insights/ai-business-assistants-lead-qualification',
    title: 'AI Business Assistants & Automated Lead Qualification | DuoKarma Insights',
    description:
      'Understand how modern AI website concierges answer customer questions from verified knowledge, qualify project scope, and automate calendar bookings.',
    type: 'Article',
    publishedAt: '2026-12-13',
    breadcrumbName: 'AI Business Assistants',
  },
  {
    path: '/demo/dubai-real-estate',
    title: 'Dubai Real Estate Interactive Demo | DuoKarma',
    description:
      'Interactive Dubai real-estate showcase and automated WhatsApp lead-qualification & CRM demo engineered by DuoKarma.',
    type: 'WebPage',
    breadcrumbName: 'Dubai Real Estate Demo',
  },
  {
    path: '/privacy-policy',
    title: 'Privacy Policy | DuoKarma',
    description:
      'Read how DuoKarma handles consultation inquiries, website storage, and data protection.',
    type: 'WebPage',
    breadcrumbName: 'Privacy Policy',
  },
  {
    path: '/cookie-policy',
    title: 'Cookie Policy | DuoKarma',
    description:
      'Review DuoKarma cookie categories, strictly necessary storage, and consent preferences.',
    type: 'WebPage',
    breadcrumbName: 'Cookie Policy',
  },
];

function buildRouteSchema(route, canonical) {
  if (route.type === 'ProfilePage' && route.schemaId) {
    return {
      '@context': 'https://schema.org',
      '@graph': [
        {
          '@type': 'ProfilePage',
          '@id': `${canonical}#webpage`,
          url: canonical,
          name: route.title,
          description: route.description,
          isPartOf: { '@id': WEBSITE_ID },
          mainEntity: { '@id': route.schemaId },
        },
        {
          '@type': 'BreadcrumbList',
          itemListElement: [
            { '@type': 'ListItem', position: 1, name: 'Home', item: `${SITE_URL}/` },
            { '@type': 'ListItem', position: 2, name: 'Founders', item: `${SITE_URL}/founders` },
            { '@type': 'ListItem', position: 3, name: route.breadcrumbName, item: canonical },
          ],
        },
      ],
    };
  }

  if (route.type === 'CollectionPage' || route.type === 'Blog') {
    const isFounders = route.path === '/founders';
    return {
      '@context': 'https://schema.org',
      '@graph': [
        {
          '@type': route.type,
          '@id': `${canonical}#webpage`,
          url: canonical,
          name: route.title,
          description: route.description,
          isPartOf: { '@id': WEBSITE_ID },
          about: { '@id': ORGANIZATION_ID },
          ...(isFounders
            ? {
                mainEntity: [
                  { '@id': `${SITE_URL}/#moiz-dheela` },
                  { '@id': `${SITE_URL}/#hatim-suttar` },
                ],
              }
            : route.type === 'Blog'
              ? { publisher: { '@id': ORGANIZATION_ID } }
              : {}),
        },
        {
          '@type': 'BreadcrumbList',
          itemListElement: [
            { '@type': 'ListItem', position: 1, name: 'Home', item: `${SITE_URL}/` },
            { '@type': 'ListItem', position: 2, name: route.breadcrumbName, item: canonical },
          ],
        },
      ],
    };
  }

  if (route.type === 'SoftwareApplication') {
    return {
      '@context': 'https://schema.org',
      '@graph': [
        {
          '@type': 'SoftwareApplication',
          '@id': `${canonical}#app`,
          name: route.title.replace(/\s*\|\s*DuoKarma$/, ''),
          applicationCategory: 'BusinessApplication',
          operatingSystem: 'Web',
          description: route.description,
          url: canonical,
          creator: { '@id': ORGANIZATION_ID },
        },
        {
          '@type': 'BreadcrumbList',
          itemListElement: [
            { '@type': 'ListItem', position: 1, name: 'Home', item: `${SITE_URL}/` },
            { '@type': 'ListItem', position: 2, name: 'Work', item: `${SITE_URL}/work` },
            { '@type': 'ListItem', position: 3, name: route.breadcrumbName, item: canonical },
          ],
        },
      ],
    };
  }

  if (route.type === 'Article') {
    return {
      '@context': 'https://schema.org',
      '@graph': [
        {
          '@type': 'Article',
          '@id': `${canonical}#article`,
          headline: route.title.replace(/\s*\|\s*DuoKarma Insights$/, ''),
          description: route.description,
          datePublished: route.publishedAt,
          dateModified: route.publishedAt,
          url: canonical,
          image: OG_IMAGE_URL,
          author: { '@id': ORGANIZATION_ID },
          publisher: { '@id': ORGANIZATION_ID },
        },
        {
          '@type': 'BreadcrumbList',
          itemListElement: [
            { '@type': 'ListItem', position: 1, name: 'Home', item: `${SITE_URL}/` },
            { '@type': 'ListItem', position: 2, name: 'Insights', item: `${SITE_URL}/insights` },
            { '@type': 'ListItem', position: 3, name: route.breadcrumbName, item: canonical },
          ],
        },
      ],
    };
  }

  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'WebPage',
        '@id': `${canonical}#webpage`,
        url: canonical,
        name: route.title,
        description: route.description,
        isPartOf: { '@id': WEBSITE_ID },
        about: { '@id': ORGANIZATION_ID },
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Home', item: `${SITE_URL}/` },
          { '@type': 'ListItem', position: 2, name: route.breadcrumbName, item: canonical },
        ],
      },
    ],
  };
}

// 1. Pre-render public sub-routes
for (const route of ROUTES) {
  const canonical = `${SITE_URL}${route.path}`;
  const safeTitle = escapeHtml(route.title);
  const safeDesc = escapeHtml(route.description);

  let html = templateHtml
    .replace(/<title>.*?<\/title>/, `<title>${safeTitle}</title>`)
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

  const routeSchema = buildRouteSchema(route, canonical);
  html = html.replace(
    '</head>',
    `    <script id="dk-route-schema" type="application/ld+json">${JSON.stringify(routeSchema)}</script>\n  </head>`
  );

  if (route.noscriptHtml) {
    html = html.replace('<div id="root"></div>', `<div id="root"></div>\n    ${route.noscriptHtml}`);
  }

  const outDir = path.join(distDir, route.path.replace(/^\/+/, ''));
  fs.mkdirSync(outDir, { recursive: true });
  fs.writeFileSync(path.join(outDir, 'index.html'), html, 'utf8');
}

// 2. Enhance root dist/index.html with homepage Service + FAQ schema + noscript AEO block
const rootHtml = templateHtml
  .replace(
    '</head>',
    `    <script id="dk-route-schema" type="application/ld+json">${JSON.stringify(HOME_SCHEMA)}</script>\n  </head>`
  )
  .replace('<div id="root"></div>', `<div id="root"></div>\n    ${HOME_NOSCRIPT}`);
fs.writeFileSync(templatePath, rootHtml, 'utf8');

// 3. Pre-render private /admin/applications with explicit noindex, nofollow & no canonical
const adminHtml = templateHtml
  .replace(/<title>.*?<\/title>/, '<title>Freelancer Applications | DuoKarma Admin</title>')
  .replace(
    /<meta name="description" content="[^"]*"\s*\/>/,
    '<meta name="description" content="Private administrator review portal for DuoKarma freelancer applications." />'
  )
  .replace(
    /<meta name="robots" content="[^"]*"\s*\/>/,
    '<meta name="robots" content="noindex, nofollow" />'
  )
  .replace(/\s*<link rel="canonical" href="[^"]*"\s*\/>/, '');
const adminDir = path.join(distDir, 'admin', 'applications');
fs.mkdirSync(adminDir, { recursive: true });
fs.writeFileSync(path.join(adminDir, 'index.html'), adminHtml, 'utf8');

console.log(
  `Pre-rendered SEO HTML shells for ${ROUTES.length + 1} public routes + private admin noindex shell.`
);
