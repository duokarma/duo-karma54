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

const OFFICIAL_POSITIONING =
  'DuoKarma is an independent software engineering and technology company based in Gandhinagar, Gujarat, India, building custom software, SaaS platforms, web and mobile apps, ERP/CRM systems, and AI-powered automation.';

const HOME_SERVICES = [
  {
    id: 'website-development',
    name: 'Web Platforms & Websites',
    description:
      'Editorial websites and multi-page web platforms engineered for fast load performance, clean mobile responsiveness, structured metadata, and clear user journeys.',
  },
  {
    id: 'web-mobile-applications',
    name: 'Web & Mobile Application Development',
    description:
      'Modular full-stack web software, Progressive Web Apps, and iOS/Android mobile applications built with modern frameworks, typed APIs, and relational databases.',
  },
  {
    id: 'ui-ux-design',
    name: 'UI/UX Design',
    description:
      'Proportional typography, cohesive design systems, and device-tested interaction flows that work smoothly for both operational portals and customer-facing software.',
  },
  {
    id: 'ai-integration-automation',
    name: 'Intelligent Automation Solutions',
    description:
      'Grounded website assistants, WhatsApp inquiry automation, calendar scheduling integrations, and automated tasks that eliminate manual repetitive admin work.',
  },
  {
    id: 'custom-business-software',
    name: 'Custom Business Software',
    description:
      'Purpose-built software for salons, clinics, education consultancies, retail counters, gyms, banquet venues, and distribution teams aligned to exact daily business logic.',
  },
  {
    id: 'admin-dashboards-crm',
    name: 'Business Management, ERP & CRM Systems',
    description:
      'Role-based internal dashboards and custom ERP/CRM pipelines connecting public enquiries directly to owner oversight, multi-branch analytics, and staff coordination.',
  },
];

const buildServiceSchemas = () =>
  HOME_SERVICES.map((svc) => ({
    '@type': 'Service',
    '@id': `${SITE_URL}/#${svc.id}`,
    name: svc.name,
    serviceType: svc.name,
    description: svc.description,
    provider: { '@id': ORGANIZATION_ID },
    url: `${SITE_URL}/`,
  }));

const HOME_SCHEMA = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'WebPage',
      '@id': `${SITE_URL}/#webpage`,
      url: `${SITE_URL}/`,
      name: 'DuoKarma | Custom Software, SaaS & AI Engineering',
      description: OFFICIAL_POSITIONING,
      isPartOf: { '@id': WEBSITE_ID },
      about: { '@id': ORGANIZATION_ID },
    },
    ...buildServiceSchemas(),
  ],
};

const HOME_BODY_HTML = `<div id="root"></div><noscript><main style="max-width:960px;margin:0 auto;padding:48px 24px;font-family:'Inter',system-ui,sans-serif;color:#FAF8F2;background:#090E1A;">
  <header style="margin-bottom:40px;border-bottom:1px solid rgba(255,255,255,0.1);padding-bottom:24px;">
    <nav aria-label="Primary Navigation" style="display:flex;flex-wrap:wrap;gap:16px;font-size:14px;">
      <a href="/" style="color:#DFC8A2;">Home</a>
      <a href="/founders" style="color:#FAF8F2;">Founders</a>
      <a href="/insights" style="color:#FAF8F2;">Insights</a>
      <a href="/contact" style="color:#FAF8F2;">Contact</a>
    </nav>
  </header>
  <section>
    <h1 style="font-family:'Fraunces',serif;font-size:44px;line-height:1.1;margin:0 0 16px;">Your vision, engineered.</h1>
    <p style="font-size:17px;line-height:1.7;color:#D7DCE4;max-width:680px;">${escapeHtml(OFFICIAL_POSITIONING)}</p>
  </section>
  <section style="margin-top:40px;">
    <h2 style="font-family:'Fraunces',serif;font-size:28px;">About DuoKarma</h2>
    <p style="line-height:1.7;color:#C6CEDB;">DuoKarma is an independent technology and software company co-founded by <a href="/founders/hatim-suttar" style="color:#DFC8A2;">Hatim Suttar</a> and <a href="/founders/moiz-dheela" style="color:#DFC8A2;">Moiz Dheela</a>. Both Co-Founders contribute actively to software engineering, product development, technical architecture, web platforms, mobile applications, business management systems, and intelligent automation solutions.</p>
    <p style="line-height:1.7;color:#C6CEDB;">DuoKarma Business Hub is an internal business management platform developed for DuoKarma's own operations—distinct from the custom software, websites, mobile applications, and client management systems DuoKarma builds for businesses.</p>
  </section>
  <section style="margin-top:40px;">
    <h2 style="font-family:'Fraunces',serif;font-size:28px;">Core Engineering Capabilities</h2>
    <ul style="line-height:1.8;color:#C6CEDB;">
      <li>Web Platforms &amp; Websites — Fast, responsive websites and platforms structured for reliability and search crawlability.</li>
      <li>Web &amp; Mobile Application Development — Full-stack web applications, Progressive Web Apps, and mobile applications tailored to real workflows.</li>
      <li>UI/UX Design — Clear, approachable interfaces designed around daily team speed.</li>
      <li>Intelligent Automation Solutions — Grounded website assistants, automated lead qualification, and workflow integrations.</li>
      <li>Custom Business Software — Dedicated software systems replacing disconnected spreadsheets and manual records.</li>
      <li>Business Management, ERP &amp; CRM Systems — Secure management consoles uniting leads, branches, staff schedules, and reporting.</li>
    </ul>
  </section>
  <section style="margin-top:40px;">
    <h2 style="font-family:'Fraunces',serif;font-size:28px;">Selected Production Systems</h2>
    <ul style="line-height:1.8;color:#C6CEDB;">
      <li>TEN11 — Luxury Salon Operating System</li>
      <li>ALVOUN — Field Sales &amp; Route Operations PWA</li>
      <li>PATHWAY — Education Consultancy &amp; Admin CRM</li>
      <li>LEVEL UP — Pool &amp; Snooker Club Operations</li>
      <li>WOW SALON — Multi-Branch Web &amp; Admin Portal</li>
      <li>AL-BHURANI — Franchise POS &amp; Barcode Inventory</li>
      <li>DUOKARMA GYMOS — Offline-First Gym Management Desktop App</li>
    </ul>
  </section>
  <footer style="margin-top:48px;padding-top:24px;border-top:1px solid rgba(255,255,255,0.1);font-size:14px;color:#A2AAB7;">
    <p>DuoKarma — Independent Software Engineering &amp; Technology Company · Gandhinagar, Gujarat, India · <a href="mailto:duokarma54@gmail.com" style="color:#DFC8A2;">duokarma54@gmail.com</a> · <a href="tel:+919313846266" style="color:#DFC8A2;">+91 9313846266</a></p>
  </footer>
</main></noscript>`;

const ROUTES = [
  {
    path: '/contact',
    title: 'Contact DuoKarma | Custom Software & AI Engineering',
    description:
      'Get in touch with DuoKarma in Gandhinagar, Gujarat, India to discuss custom software, SaaS platforms, web and mobile apps, ERP/CRM systems, or AI-powered automation.',
    type: 'ContactPage',
    breadcrumbName: 'Contact',
    h1: 'Start a Conversation with DuoKarma',
    bodyHtml: `<section style="margin-top:28px;"><h2 style="font-family:'Fraunces',serif;font-size:24px;">Official Business Contact</h2><ul style="line-height:1.8;color:#C6CEDB;"><li>Location: Gandhinagar, Gujarat, India</li><li>Email: <a href="mailto:duokarma54@gmail.com" style="color:#DFC8A2;">duokarma54@gmail.com</a></li><li>Phone / WhatsApp: <a href="tel:+919313846266" style="color:#DFC8A2;">+91 9313846266</a></li><li>Co-Founders: <a href="/founders/hatim-suttar" style="color:#DFC8A2;">Hatim Suttar</a> &amp; <a href="/founders/moiz-dheela" style="color:#DFC8A2;">Moiz Dheela</a></li></ul></section>`,
  },
  {
    path: '/founders',
    title: 'Founders: Hatim Suttar & Moiz Dheela | DuoKarma',
    description:
      'Meet Hatim Suttar and Moiz Dheela, the Co-Founders of DuoKarma, an independent software engineering and technology company in Gandhinagar, Gujarat, India.',
    type: 'CollectionPage',
    breadcrumbName: 'Founders',
    h1: 'Hatim Suttar & Moiz Dheela — Co-Founders of DuoKarma',
    bodyHtml: `<section style="margin-top:28px;"><ul style="line-height:1.8;color:#C6CEDB;"><li><a href="/founders/hatim-suttar" style="color:#DFC8A2;">Hatim Suttar</a> — Co-Founder of DuoKarma (Software Engineering, Product Development &amp; Technical Architecture) · <a href="https://contra.com/hatim_suttar_i35iuwhz" rel="noopener noreferrer" style="color:#DFC8A2;">Contra</a></li><li><a href="/founders/moiz-dheela" style="color:#DFC8A2;">Moiz Dheela</a> — Co-Founder of DuoKarma (Software Engineering, Full-Stack Web Development, AI Automation, SaaS, Sales &amp; Operations) · <a href="https://www.linkedin.com/in/moiz-dheela-7829bb31b/" rel="noopener noreferrer" style="color:#DFC8A2;">LinkedIn</a> · <a href="https://github.com/MoizD53" rel="noopener noreferrer" style="color:#DFC8A2;">GitHub</a></li></ul></section><section style="margin-top:28px;"><h2 style="font-family:'Fraunces',serif;font-size:24px;">Frequently Asked Questions About DuoKarma's Co-Founders</h2><dl style="line-height:1.7;color:#C6CEDB;"><dt><strong>Who founded DuoKarma?</strong></dt><dd>DuoKarma is an independent technology and software company co-founded by Hatim Suttar and Moiz Dheela.</dd><dt><strong>Who are the co-founders of DuoKarma?</strong></dt><dd>Hatim Suttar and Moiz Dheela are the two Co-Founders of DuoKarma. Both actively contribute to software engineering, product development, technical architecture, and building software systems.</dd><dt><strong>Do both co-founders develop software?</strong></dt><dd>Yes. Both Hatim Suttar and Moiz Dheela actively develop software and contribute to engineering, technical architecture, and product development at DuoKarma. Neither founder is the sole developer.</dd><dt><strong>Who leads software engineering at DuoKarma?</strong></dt><dd>Software engineering and product development at DuoKarma are led jointly by both Co-Founders, Hatim Suttar and Moiz Dheela.</dd></dl></section>`,
  },
  {
    path: '/founders/moiz-dheela',
    title: 'Moiz Dheela — Co-Founder, Software Engineer & Full-Stack Developer | DuoKarma',
    description:
      'Moiz Dheela is Co-Founder of DuoKarma, a software engineer, full-stack web developer, AI automation developer, and SaaS & product developer in Gandhinagar, Gujarat, India handling sales, business development, and operations.',
    type: 'ProfilePage',
    schemaId: `${SITE_URL}/founders/moiz-dheela#person`,
    ogImage: `${SITE_URL}/founders/moiz-dheela-duokarma.webp`,
    ogImageAlt: 'Moiz Dheela, Co-Founder and Software Engineer at DuoKarma.',
    breadcrumbName: 'Moiz Dheela',
    h1: 'Moiz Dheela — Co-Founder of DuoKarma',
    bodyHtml: `<section style="margin-top:24px;"><h2 style="font-family:'Fraunces',serif;font-size:24px;">Professional Introduction</h2><p style="line-height:1.7;color:#C6CEDB;">Moiz Dheela is a Co-Founder of <a href="/" style="color:#DFC8A2;">DuoKarma</a>, an independent software engineering and technology company based in Gandhinagar, Gujarat, India, alongside Co-Founder <a href="/founders/hatim-suttar" style="color:#DFC8A2;">Hatim Suttar</a>. Working as a software engineer, full-stack web developer, AI automation developer, and SaaS and product developer, he builds websites, web applications, SaaS products, and business automation workflows while leading sales, client acquisition, business development, and day-to-day operations at DuoKarma.</p></section><section style="margin-top:24px;"><h2 style="font-family:'Fraunces',serif;font-size:24px;">What I Do</h2><ul style="line-height:1.8;color:#C6CEDB;"><li>Develop websites, web applications and SaaS products.</li><li>Build AI-powered applications and business automation workflows.</li><li>Handle client acquisition, lead generation and sales.</li><li>Manage client communication and business development.</li><li>Handle and coordinate DuoKarma's day-to-day business operations.</li></ul></section><section style="margin-top:24px;"><h2 style="font-family:'Fraunces',serif;font-size:24px;">Core Expertise</h2><ul style="line-height:1.8;color:#C6CEDB;"><li>Co-Founder of DuoKarma</li><li>Software Engineer</li><li>Full-Stack Web Developer</li><li>AI Automation Developer</li><li>SaaS &amp; Product Developer</li><li>Sales &amp; Business Development Professional</li><li>Company Operations Manager</li></ul></section><section style="margin-top:24px;"><h2 style="font-family:'Fraunces',serif;font-size:24px;">Technology Stack</h2><ul style="line-height:1.8;color:#C6CEDB;"><li>React &amp; TypeScript</li><li>Next.js</li><li>Tailwind CSS &amp; Framer Motion</li><li>Supabase &amp; PostgreSQL</li><li>Prisma, LibSQL &amp; SQLite</li><li>Electron</li><li>Cloudflare R2 &amp; Vercel</li></ul></section><section style="margin-top:24px;"><h2 style="font-family:'Fraunces',serif;font-size:24px;">Notable Projects at DuoKarma</h2><ul style="line-height:1.8;color:#C6CEDB;"><li>TEN11 — Luxury Salon Operating System</li><li>ALVOUN — Field Sales &amp; Route Operations PWA</li><li>PATHWAY — Education Consultancy &amp; Admin CRM</li><li>LEVEL UP — Pool &amp; Snooker Club Operations</li><li>WOW SALON — Multi-Branch Web &amp; Admin Portal</li><li>AL-BHURANI — Franchise POS &amp; Barcode Inventory</li></ul></section><section style="margin-top:24px;"><h2 style="font-family:'Fraunces',serif;font-size:24px;">Sales &amp; Business Development</h2><p style="line-height:1.7;color:#C6CEDB;">Moiz manages client acquisition, lead generation, sales conversations, and ongoing client communication at DuoKarma, aligning business requirements with practical software solutions.</p></section><section style="margin-top:24px;"><h2 style="font-family:'Fraunces',serif;font-size:24px;">Company Operations</h2><p style="line-height:1.7;color:#C6CEDB;">Moiz handles and coordinates DuoKarma's day-to-day business operations across internal workflows, client onboarding, scheduling, and delivery coordination.</p><p><a href="https://www.linkedin.com/in/moiz-dheela-7829bb31b/" rel="noopener noreferrer" style="color:#DFC8A2;">Moiz Dheela on LinkedIn</a> · <a href="https://github.com/MoizD53" rel="noopener noreferrer" style="color:#DFC8A2;">Moiz Dheela on GitHub</a> · <a href="/" style="color:#DFC8A2;">DuoKarma Official Website</a></p></section>`,
  },
  {
    path: '/founders/hatim-suttar',
    title: 'Hatim Suttar — Co-Founder | DuoKarma',
    description:
      'Hatim Suttar is a Co-Founder of DuoKarma in Gandhinagar, Gujarat, India, working alongside Co-Founder Moiz Dheela on custom software, SaaS platforms, web and mobile apps, and AI automation.',
    type: 'ProfilePage',
    schemaId: `${SITE_URL}/founders/hatim-suttar#person`,
    breadcrumbName: 'Hatim Suttar',
    h1: 'Hatim Suttar — Co-Founder of DuoKarma',
    bodyHtml: `<section style="margin-top:24px;"><p style="line-height:1.7;color:#C6CEDB;">Hatim Suttar is a Co-Founder of <a href="/" style="color:#DFC8A2;">DuoKarma</a> alongside Co-Founder <a href="/founders/moiz-dheela" style="color:#DFC8A2;">Moiz Dheela</a>. Both co-founders actively contribute to software engineering, product development, technical architecture, web platforms, mobile applications, and business management software.</p><p><a href="https://contra.com/hatim_suttar_i35iuwhz" rel="noopener noreferrer" style="color:#DFC8A2;">Hatim Suttar on Contra</a></p></section>`,
  },
  {
    path: '/insights',
    title: 'Engineering Insights & Guides | DuoKarma',
    description:
      'Practical guides on custom ERP and CRM systems, business management platforms, and intelligent automation solutions.',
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
  if (route.type === 'ContactPage') {
    return {
      '@context': 'https://schema.org',
      '@graph': [
        {
          '@type': 'ContactPage',
          '@id': `${canonical}#webpage`,
          url: canonical,
          name: route.title,
          description: route.description,
          isPartOf: { '@id': WEBSITE_ID },
          about: { '@id': ORGANIZATION_ID },
          mainEntity: { '@id': ORGANIZATION_ID },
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

  if (route.type === 'ProfilePage' && route.schemaId) {
    const isMoiz = route.path === '/founders/moiz-dheela';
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
          ...(isMoiz ? { about: { '@id': ORGANIZATION_ID } } : {}),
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
                  { '@id': `${SITE_URL}/founders/hatim-suttar#person` },
                  { '@id': `${SITE_URL}/founders/moiz-dheela#person` },
                ],
              }
            : route.type === 'Blog'
              ? { publisher: { '@id': ORGANIZATION_ID } }
              : {}),
        },
        ...(isFounders
          ? [
              {
                '@type': 'FAQPage',
                '@id': `${canonical}#faq`,
                mainEntity: [
                  {
                    '@type': 'Question',
                    name: 'Who founded DuoKarma?',
                    acceptedAnswer: {
                      '@type': 'Answer',
                      text: 'DuoKarma is an independent technology and software company co-founded by Hatim Suttar and Moiz Dheela.',
                    },
                  },
                  {
                    '@type': 'Question',
                    name: 'Who are the co-founders of DuoKarma?',
                    acceptedAnswer: {
                      '@type': 'Answer',
                      text: 'Hatim Suttar and Moiz Dheela are the two Co-Founders of DuoKarma. Both actively contribute to software engineering, product development, technical architecture, and building software systems.',
                    },
                  },
                  {
                    '@type': 'Question',
                    name: 'Who is Hatim Suttar?',
                    acceptedAnswer: {
                      '@type': 'Answer',
                      text: 'Hatim Suttar is a Co-Founder of DuoKarma alongside Co-Founder Moiz Dheela. He actively participates in software development, engineering, technical architecture, product development, and building DuoKarma technology solutions.',
                    },
                  },
                  {
                    '@type': 'Question',
                    name: 'Who is Moiz Dheela?',
                    acceptedAnswer: {
                      '@type': 'Answer',
                      text: 'Moiz Dheela is a Co-Founder of DuoKarma alongside Co-Founder Hatim Suttar. He actively participates in software development, engineering, technical architecture, product development, and building DuoKarma technology solutions.',
                    },
                  },
                  {
                    '@type': 'Question',
                    name: 'Do both co-founders develop software?',
                    acceptedAnswer: {
                      '@type': 'Answer',
                      text: 'Yes. Both Hatim Suttar and Moiz Dheela actively develop software and contribute to engineering, technical architecture, and product development at DuoKarma. Neither founder is the sole developer.',
                    },
                  },
                  {
                    '@type': 'Question',
                    name: 'Who leads software engineering at DuoKarma?',
                    acceptedAnswer: {
                      '@type': 'Answer',
                      text: 'Software engineering and product development at DuoKarma are led jointly by both Co-Founders, Hatim Suttar and Moiz Dheela.',
                    },
                  },
                ],
              },
            ]
          : []),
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

function buildRouteBodyHtml(route) {
  const safeH1 = escapeHtml(route.h1 || route.title.replace(/\s*\|\s*DuoKarma(?:\s+Insights)?$/, ''));
  const safeDesc = escapeHtml(route.description);
  const extra = route.bodyHtml || '';
  return `<div id="root"></div><noscript><main style="max-width:960px;margin:0 auto;padding:48px 24px;font-family:'Inter',system-ui,sans-serif;color:#FAF8F2;background:#15171C;">
  <header style="margin-bottom:32px;border-bottom:1px solid rgba(255,255,255,0.1);padding-bottom:20px;">
    <nav aria-label="Primary Navigation" style="display:flex;flex-wrap:wrap;gap:16px;font-size:14px;">
      <a href="/" style="color:#DFC8A2;">Home</a>
      <a href="/founders" style="color:#FAF8F2;">Founders</a>
      <a href="/insights" style="color:#FAF8F2;">Insights</a>
      <a href="/contact" style="color:#FAF8F2;">Contact</a>
    </nav>
  </header>
  <article>
    <h1 style="font-family:'Fraunces',serif;font-size:38px;line-height:1.15;margin:0 0 16px;">${safeH1}</h1>
    <p style="font-size:16px;line-height:1.7;color:#C6CEDB;max-width:740px;">${safeDesc}</p>
    ${extra}
  </article>
  <footer style="margin-top:48px;padding-top:24px;border-top:1px solid rgba(255,255,255,0.1);font-size:14px;color:#A2AAB7;">
    <p>DuoKarma — Independent Technology &amp; Software Company · <a href="/privacy-policy" style="color:#DFC8A2;">Privacy Policy</a> · <a href="/cookie-policy" style="color:#DFC8A2;">Cookie Policy</a></p>
  </footer>
</main></noscript>`;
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

  if (route.ogImage) {
    html = html
      .replace(
        /<meta property="og:image" content="[^"]*"\s*\/>/,
        `<meta property="og:image" content="${route.ogImage}" />`
      )
      .replace(/\s*<meta property="og:image:width" content="[^"]*"\s*\/>/, '')
      .replace(/\s*<meta property="og:image:height" content="[^"]*"\s*\/>/, '')
      .replace(
        /<meta name="twitter:image" content="[^"]*"\s*\/>/,
        `<meta name="twitter:image" content="${route.ogImage}" />`
      );
  }
  if (route.ogImageAlt) {
    html = html
      .replace(
        /<meta property="og:image:alt" content="[^"]*"\s*\/>/,
        `<meta property="og:image:alt" content="${escapeHtml(route.ogImageAlt)}" />`
      )
      .replace(
        /<meta name="twitter:image:alt" content="[^"]*"\s*\/>/,
        `<meta name="twitter:image:alt" content="${escapeHtml(route.ogImageAlt)}" />`
      );
  }

  const routeSchema = buildRouteSchema(route, canonical);
  html = html.replace(
    '</head>',
    `    <script id="dk-route-schema" type="application/ld+json">${JSON.stringify(routeSchema)}</script>\n  </head>`
  );

  html = html.replace('<div id="root"></div>', buildRouteBodyHtml(route));

  const outDir = path.join(distDir, route.path.replace(/^\/+/, ''));
  fs.mkdirSync(outDir, { recursive: true });
  fs.writeFileSync(path.join(outDir, 'index.html'), html, 'utf8');
}

// 2. Enhance root dist/index.html with homepage Service + WebPage schema + semantic body
const rootHtml = templateHtml
  .replace(
    '</head>',
    `    <script id="dk-route-schema" type="application/ld+json">${JSON.stringify(HOME_SCHEMA)}</script>\n  </head>`
  )
  .replace('<div id="root"></div>', HOME_BODY_HTML);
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

// 4. Generate dist/sitemap.xml directly from canonical indexable routes (with Google Images tags)
const SITEMAP_DATE = '2027-01-01';
const IMAGE_ENTRIES = {
  '/founders': [
    {
      loc: `${SITE_URL}/founders/moiz-dheela-duokarma.webp`,
      title: 'Moiz Dheela — Co-Founder of DuoKarma',
      caption: 'Moiz Dheela, Co-Founder and Software Engineer at DuoKarma.',
    },
    {
      loc: `${SITE_URL}/founders/hatim.jpg`,
      title: 'Hatim Suttar — Co-Founder of DuoKarma',
      caption: 'Hatim Suttar — Co-Founder of DuoKarma',
    },
  ],
  '/founders/moiz-dheela': [
    {
      loc: `${SITE_URL}/founders/moiz-dheela-duokarma.webp`,
      title: 'Moiz Dheela — Co-Founder, Software Engineer & Full-Stack Web Developer at DuoKarma',
      caption: 'Moiz Dheela, Co-Founder and Software Engineer at DuoKarma.',
    },
  ],
  '/founders/hatim-suttar': [
    {
      loc: `${SITE_URL}/founders/hatim.jpg`,
      title: 'Hatim Suttar — Co-Founder of DuoKarma',
      caption: 'Hatim Suttar — Co-Founder of DuoKarma',
    },
  ],
};
const sitemapEntries = [
  { loc: `${SITE_URL}/`, lastmod: SITEMAP_DATE, changefreq: 'weekly', priority: '1.0', images: [] },
  ...ROUTES.map((route) => {
    const isLegal = route.path === '/privacy-policy' || route.path === '/cookie-policy';
    const isCore = ['/contact', '/founders', '/founders/moiz-dheela', '/founders/hatim-suttar', '/insights'].includes(route.path);
    return {
      loc: `${SITE_URL}${route.path}`,
      lastmod: route.publishedAt || SITEMAP_DATE,
      changefreq: isLegal ? 'yearly' : 'monthly',
      priority: isLegal ? '0.3' : isCore ? '0.9' : '0.75',
      images: IMAGE_ENTRIES[route.path] || [],
    };
  }),
];
const sitemapXml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"\n        xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">\n${sitemapEntries
  .map((entry) => {
    const imgXml = entry.images
      .map(
        (img) =>
          `\n    <image:image>\n      <image:loc>${img.loc}</image:loc>\n      <image:title>${escapeHtml(img.title)}</image:title>\n      <image:caption>${escapeHtml(img.caption)}</image:caption>\n    </image:image>`
      )
      .join('');
    return `  <url>\n    <loc>${entry.loc}</loc>\n    <lastmod>${entry.lastmod}</lastmod>\n    <changefreq>${entry.changefreq}</changefreq>\n    <priority>${entry.priority}</priority>${imgXml}\n  </url>`;
  })
  .join('\n')}\n</urlset>\n`;
fs.writeFileSync(path.join(distDir, 'sitemap.xml'), sitemapXml, 'utf8');

console.log(
  `Pre-rendered SEO HTML shells for ${ROUTES.length + 1} public routes + private admin noindex shell + sitemap.xml (${sitemapEntries.length} URLs).`
);
