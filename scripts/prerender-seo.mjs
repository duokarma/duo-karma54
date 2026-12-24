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

const HOME_SERVICES = [
  {
    id: 'website-development',
    name: 'Website Development',
    description:
      'Editorial marketing websites and multi-page web platforms engineered for fast load performance, clean mobile responsiveness, structured metadata, and clear conversion journeys.',
  },
  {
    id: 'web-application-development',
    name: 'Web Application Development',
    description:
      'Modular full-stack web software built with modern frontend frameworks, typed APIs, and relational databases to handle field operations, client bookings, and multi-branch teams.',
  },
  {
    id: 'ui-ux-design',
    name: 'UI/UX Design',
    description:
      'Proportional typography, cohesive design systems, and device-tested interaction flows that work smoothly for both executive portals and consumer-facing websites.',
  },
  {
    id: 'ai-integration-automation',
    name: 'AI Integration and Automation',
    description:
      'Grounded AI website assistants, WhatsApp inquiry automation, calendar scheduling integrations, and background tasks that reduce manual repetitive admin work.',
  },
  {
    id: 'custom-business-software',
    name: 'Custom Business Software',
    description:
      'Purpose-built software for salons, clinics, education consultancies, retail counters, gyms, banquet venues, and distribution teams aligned to exact daily business logic.',
  },
  {
    id: 'admin-dashboards-crm',
    name: 'Admin Dashboards and CRM Development',
    description:
      'Role-based internal dashboards and custom CRM pipelines connecting public website enquiries directly to owner oversight, multi-branch analytics, and staff coordination.',
  },
];

const HOME_FAQS = [
  {
    question: 'What is DuoKarma?',
    answer:
      'DuoKarma is a technology and software engineering company in Gandhinagar, Gujarat, India, co-founded by Moiz Dheela and Hatim Suttar. It builds custom software, SaaS products, web applications, ERP and CRM systems, and AI automation for businesses.',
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
];

const buildFaqSchema = (pageUrl) => ({
  '@type': 'FAQPage',
  '@id': `${pageUrl}#faq`,
  mainEntity: HOME_FAQS.map((item) => ({
    '@type': 'Question',
    name: item.question,
    acceptedAnswer: {
      '@type': 'Answer',
      text: item.answer,
    },
  })),
});

const buildServiceSchemas = () =>
  HOME_SERVICES.map((svc) => ({
    '@type': 'Service',
    '@id': `${SITE_URL}/services#${svc.id}`,
    name: svc.name,
    serviceType: svc.name,
    description: svc.description,
    provider: { '@id': ORGANIZATION_ID },
    areaServed: ['India', 'Worldwide'],
    url: `${SITE_URL}/services`,
  }));

const HOME_SCHEMA = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'WebPage',
      '@id': `${SITE_URL}/#webpage`,
      url: `${SITE_URL}/`,
      name: 'DuoKarma | Technology & Software Engineering Company — Custom Software, SaaS & AI',
      description:
        'DuoKarma is a technology and software engineering company in Gandhinagar, Gujarat, India, co-founded by Moiz Dheela and Hatim Suttar. It builds custom software, SaaS products, web applications, ERP and CRM systems, and AI automation for businesses.',
      isPartOf: { '@id': WEBSITE_ID },
      about: { '@id': ORGANIZATION_ID },
    },
    ...buildServiceSchemas(),
    buildFaqSchema(`${SITE_URL}/`),
  ],
};

const HOME_BODY_HTML = `<div id="root"><main style="max-width:960px;margin:0 auto;padding:48px 24px;font-family:'Inter',system-ui,sans-serif;color:#FAF8F2;background:#090E1A;">
  <header style="margin-bottom:40px;border-bottom:1px solid rgba(255,255,255,0.1);padding-bottom:24px;">
    <nav aria-label="Primary Navigation" style="display:flex;flex-wrap:wrap;gap:16px;font-size:14px;">
      <a href="/" style="color:#DFC8A2;">Home</a>
      <a href="/about" style="color:#FAF8F2;">About</a>
      <a href="/services" style="color:#FAF8F2;">Services</a>
      <a href="/work" style="color:#FAF8F2;">Selected Work</a>
      <a href="/founders" style="color:#FAF8F2;">Founders</a>
      <a href="/insights" style="color:#FAF8F2;">Insights</a>
      <a href="/contact" style="color:#FAF8F2;">Contact</a>
    </nav>
  </header>
  <section>
    <h1 style="font-family:'Fraunces',serif;font-size:44px;line-height:1.1;margin:0 0 16px;">We build products. We engineer possibilities.</h1>
    <p style="font-size:17px;line-height:1.7;color:#D7DCE4;max-width:660px;">As a technology and software engineering company, we design, develop and scale software products, SaaS platforms, web applications, and custom business management systems built around real operations.</p>
  </section>
  <section style="margin-top:40px;">
    <h2 style="font-family:'Fraunces',serif;font-size:28px;">Why DuoKarma</h2>
    <p style="line-height:1.7;color:#C6CEDB;">DuoKarma is a technology and software engineering company in Gandhinagar, Gujarat, India, co-founded by <a href="/founders/moiz-dheela" style="color:#DFC8A2;">Moiz Dheela</a> and <a href="/founders/hatim-suttar" style="color:#DFC8A2;">Hatim Suttar</a>. It builds custom software, SaaS products, web applications, ERP and CRM systems, and AI automation for businesses in India and worldwide.</p>
  </section>
  <section style="margin-top:40px;">
    <h2 style="font-family:'Fraunces',serif;font-size:28px;">Core Engineering Capabilities</h2>
    <ul style="line-height:1.8;color:#C6CEDB;">
      <li><a href="/services#website-development" style="color:#DFC8A2;">Website Development</a> — Fast, responsive websites structured for brand authority and search crawlability.</li>
      <li><a href="/services#web-application-development" style="color:#DFC8A2;">Web Application Development</a> — Full-stack web applications and Progressive Web Apps tailored to real operational workflows.</li>
      <li><a href="/services#ui-ux-design" style="color:#DFC8A2;">UI/UX Design</a> — Clear, approachable interfaces designed around daily team speed.</li>
      <li><a href="/services#ai-integration-automation" style="color:#DFC8A2;">AI Integration and Automation</a> — Grounded AI business assistants, automated lead qualification, and workflow integrations.</li>
      <li><a href="/services#custom-business-software" style="color:#DFC8A2;">Custom Business Software</a> — Dedicated software systems replacing disconnected spreadsheets and manual records.</li>
      <li><a href="/services#admin-dashboards-crm" style="color:#DFC8A2;">Admin Dashboards and CRM Development</a> — Secure management consoles uniting leads, branches, staff schedules, and reporting.</li>
    </ul>
  </section>
  <section style="margin-top:40px;">
    <h2 style="font-family:'Fraunces',serif;font-size:28px;">Selected Production Systems</h2>
    <ul style="line-height:1.8;color:#C6CEDB;">
      <li><a href="/work/ten11" style="color:#DFC8A2;">TEN11</a> — Luxury Salon Operating System</li>
      <li><a href="/work/alvoun" style="color:#DFC8A2;">ALVOUN</a> — Field Sales &amp; Route Operations PWA</li>
      <li><a href="/work/pathway" style="color:#DFC8A2;">PATHWAY</a> — Education Consultancy &amp; Admin CRM</li>
      <li><a href="/work/level-up" style="color:#DFC8A2;">LEVEL UP</a> — Pool &amp; Snooker Club Operations</li>
      <li><a href="/work/wow-salon" style="color:#DFC8A2;">WOW SALON</a> — Multi-Branch Web &amp; Admin Portal</li>
      <li><a href="/work/al-bhurani" style="color:#DFC8A2;">AL-BHURANI</a> — Franchise POS &amp; Barcode Inventory</li>
      <li><a href="/work/duokarma-gymos" style="color:#DFC8A2;">DUOKARMA GYMOS</a> — Offline-First Gym Management OS</li>
    </ul>
  </section>
  <footer style="margin-top:48px;padding-top:24px;border-top:1px solid rgba(255,255,255,0.1);font-size:14px;color:#A2AAB7;">
    <p>DuoKarma — Technology &amp; Software Engineering Company · Gandhinagar, Gujarat, India · <a href="mailto:duokarma54@gmail.com" style="color:#DFC8A2;">duokarma54@gmail.com</a> · <a href="tel:+919313846266" style="color:#DFC8A2;">+91 9313846266</a></p>
  </footer>
</main></div>`;

const ROUTES = [
  {
    path: '/about',
    title: 'About DuoKarma | Technology & Software Engineering Company — Moiz Dheela & Hatim Suttar',
    description:
      'DuoKarma is a technology and software engineering company in Gandhinagar, Gujarat, India, co-founded by Moiz Dheela and Hatim Suttar. It builds custom software, SaaS products, web applications, ERP and CRM systems, and AI automation for businesses.',
    type: 'AboutPage',
    breadcrumbName: 'About',
    h1: 'DuoKarma — Engineering Custom Software, Web Apps & AI Systems',
    bodyHtml: `<section style="margin-top:28px;"><h2 style="font-family:'Fraunces',serif;font-size:24px;">Co-Founders of DuoKarma</h2><p style="line-height:1.7;color:#C6CEDB;">DuoKarma is led equally by co-founders <a href="/founders/moiz-dheela" style="color:#DFC8A2;">Moiz Dheela</a> and <a href="/founders/hatim-suttar" style="color:#DFC8A2;">Hatim Suttar</a> in Gandhinagar, Gujarat, India.</p></section><section style="margin-top:24px;"><h2 style="font-family:'Fraunces',serif;font-size:24px;">Frequently Asked Questions</h2><ul style="line-height:1.8;color:#C6CEDB;"><li><strong>What is DuoKarma?</strong> DuoKarma is a technology and software engineering company in Gandhinagar, Gujarat, India, co-founded by Moiz Dheela and Hatim Suttar.</li><li><strong>Does DuoKarma build custom business software and ERP/CRM systems?</strong> Yes, tailored to each client workflow.</li></ul></section>`,
  },
  {
    path: '/services',
    title: 'Software Engineering & AI Services | DuoKarma',
    description:
      'Custom Website Development, Web Applications, UI/UX Design, AI Automation, Custom Business Software, and Admin Dashboards & CRM engineered by DuoKarma.',
    type: 'ServicesPage',
    breadcrumbName: 'Services',
    h1: 'Custom Software, Web Applications & AI Solutions',
    bodyHtml: `<section style="margin-top:28px;"><h2 style="font-family:'Fraunces',serif;font-size:24px;">Core Software Engineering Services</h2><ul style="line-height:1.8;color:#C6CEDB;"><li>Website Development</li><li>Web Application Development</li><li>UI/UX Design</li><li>AI Integration and Automation</li><li>Custom Business Software (ERP, POS, Operations)</li><li>Admin Dashboards and CRM Development</li></ul><p style="margin-top:16px;"><a href="/work" style="color:#DFC8A2;">Explore Selected Work</a> · <a href="/contact" style="color:#DFC8A2;">Contact DuoKarma</a></p></section>`,
  },
  {
    path: '/contact',
    title: 'Contact DuoKarma | Technology & Software Engineering Company',
    description:
      'Get in touch with DuoKarma to discuss custom software, SaaS products, web applications, ERP/CRM portals, or AI automation.',
    type: 'ContactPage',
    breadcrumbName: 'Contact',
    h1: 'Start a Conversation with DuoKarma',
    bodyHtml: `<section style="margin-top:28px;"><h2 style="font-family:'Fraunces',serif;font-size:24px;">Official Business Contact</h2><ul style="line-height:1.8;color:#C6CEDB;"><li>Email: <a href="mailto:duokarma54@gmail.com" style="color:#DFC8A2;">duokarma54@gmail.com</a></li><li>Phone / WhatsApp: <a href="tel:+919313846266" style="color:#DFC8A2;">+91 9313846266</a></li><li>Location: Gandhinagar, Gujarat, India (serving India &amp; international clients)</li></ul></section>`,
  },
  {
    path: '/founders',
    title: 'Moiz Dheela & Hatim Suttar — Co-Founders of DuoKarma | Technology & Software Engineering',
    description:
      'Meet Moiz Dheela and Hatim Suttar, Co-Founders of DuoKarma, a technology and software engineering company in Gandhinagar, Gujarat, India.',
    type: 'CollectionPage',
    breadcrumbName: 'Founders',
    h1: 'Moiz Dheela & Hatim Suttar — Co-Founders of DuoKarma',
    bodyHtml: `<section style="margin-top:28px;"><ul style="line-height:1.8;color:#C6CEDB;"><li><a href="/founders/moiz-dheela" style="color:#DFC8A2;">Moiz Dheela</a> — Co-Founder (Product Strategy, Operational Discovery &amp; Client Delivery)</li><li><a href="/founders/hatim-suttar" style="color:#DFC8A2;">Hatim Suttar</a> — Co-Founder (Technical Architecture, Full-Stack Development &amp; AI Automation)</li></ul></section>`,
  },
  {
    path: '/founders/moiz-dheela',
    title: 'Moiz Dheela — Co-Founder of DuoKarma | Technology & Software Engineering Company',
    description:
      'Moiz Dheela is Co-Founder of DuoKarma, a technology and software engineering company in Gandhinagar, Gujarat, India building custom software, SaaS products, web applications, and AI business solutions.',
    type: 'ProfilePage',
    schemaId: `${SITE_URL}/founders/moiz-dheela#person`,
    breadcrumbName: 'Moiz Dheela',
    h1: 'Moiz Dheela — Co-Founder of DuoKarma',
    bodyHtml: `<section style="margin-top:24px;"><p style="line-height:1.7;color:#C6CEDB;">Moiz Dheela leads product strategy, operational discovery, and client delivery at <a href="/" style="color:#DFC8A2;">DuoKarma</a> alongside Co-Founder <a href="/founders/hatim-suttar" style="color:#DFC8A2;">Hatim Suttar</a>.</p><p><a href="https://www.linkedin.com/in/moiz-dheela-7829bb31b/" rel="noopener noreferrer" style="color:#DFC8A2;">Moiz Dheela on LinkedIn</a></p></section>`,
  },
  {
    path: '/founders/hatim-suttar',
    title: 'Hatim Suttar — Co-Founder of DuoKarma | Technology & Software Engineering Company',
    description:
      'Hatim Suttar is Co-Founder of DuoKarma, a technology and software engineering company in Gandhinagar, Gujarat, India specializing in custom software, SaaS products, web apps, and AI automation.',
    type: 'ProfilePage',
    schemaId: `${SITE_URL}/founders/hatim-suttar#person`,
    breadcrumbName: 'Hatim Suttar',
    h1: 'Hatim Suttar — Co-Founder of DuoKarma',
    bodyHtml: `<section style="margin-top:24px;"><p style="line-height:1.7;color:#C6CEDB;">Hatim Suttar leads technical architecture, full-stack development, UI/UX engineering, and AI automation at <a href="/" style="color:#DFC8A2;">DuoKarma</a> alongside Co-Founder <a href="/founders/moiz-dheela" style="color:#DFC8A2;">Moiz Dheela</a>.</p><p><a href="https://contra.com/hatim_suttar_i35iuwhz" rel="noopener noreferrer" style="color:#DFC8A2;">Hatim Suttar on Contra</a></p></section>`,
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
      'Public web presence and dedicated companion administration portal built for Pathway Education Consultancy to manage admissions counselling and visa guidance.',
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
      'Digital venue platform built for Evan-e-Hakimi & Qadri Hall presenting dual banquet halls, photography, availability checks, and direct contact.',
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
  if (route.type === 'AboutPage') {
    return {
      '@context': 'https://schema.org',
      '@graph': [
        {
          '@type': 'AboutPage',
          '@id': `${canonical}#webpage`,
          url: canonical,
          name: route.title,
          description: route.description,
          isPartOf: { '@id': WEBSITE_ID },
          about: { '@id': ORGANIZATION_ID },
          mainEntity: [
            { '@id': `${SITE_URL}/founders/moiz-dheela#person` },
            { '@id': `${SITE_URL}/founders/hatim-suttar#person` },
          ],
        },
        buildFaqSchema(canonical),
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

  if (route.type === 'ServicesPage') {
    return {
      '@context': 'https://schema.org',
      '@graph': [
        {
          '@type': 'CollectionPage',
          '@id': `${canonical}#webpage`,
          url: canonical,
          name: route.title,
          description: route.description,
          isPartOf: { '@id': WEBSITE_ID },
          about: { '@id': ORGANIZATION_ID },
        },
        ...buildServiceSchemas(),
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
                  { '@id': `${SITE_URL}/founders/moiz-dheela#person` },
                  { '@id': `${SITE_URL}/founders/hatim-suttar#person` },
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
    const isProduct = route.path === '/work/duokarma-gymos';
    return {
      '@context': 'https://schema.org',
      '@graph': [
        isProduct
          ? {
              '@type': 'SoftwareApplication',
              '@id': `${canonical}#app`,
              name: route.title.replace(/\s*\|\s*DuoKarma$/, ''),
              applicationCategory: 'BusinessApplication',
              operatingSystem: 'Windows',
              description: route.description,
              url: canonical,
              creator: { '@id': ORGANIZATION_ID },
            }
          : {
              '@type': 'CreativeWork',
              '@id': `${canonical}#work`,
              name: route.title.replace(/\s*\|\s*DuoKarma$/, ''),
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
          author: [
            { '@id': `${SITE_URL}/founders/moiz-dheela#person` },
            { '@id': `${SITE_URL}/founders/hatim-suttar#person` },
          ],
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
  return `<div id="root"><main style="max-width:960px;margin:0 auto;padding:48px 24px;font-family:'Inter',system-ui,sans-serif;color:#FAF8F2;background:#15171C;">
  <header style="margin-bottom:32px;border-bottom:1px solid rgba(255,255,255,0.1);padding-bottom:20px;">
    <nav aria-label="Primary Navigation" style="display:flex;flex-wrap:wrap;gap:16px;font-size:14px;">
      <a href="/" style="color:#DFC8A2;">Home</a>
      <a href="/about" style="color:#FAF8F2;">About</a>
      <a href="/services" style="color:#FAF8F2;">Services</a>
      <a href="/work" style="color:#FAF8F2;">Work</a>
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
    <p>DuoKarma — Technology &amp; Software Engineering Company · Gandhinagar, Gujarat, India · <a href="/privacy-policy" style="color:#DFC8A2;">Privacy Policy</a> · <a href="/cookie-policy" style="color:#DFC8A2;">Cookie Policy</a></p>
  </footer>
</main></div>`;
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

  html = html.replace('<div id="root"></div>', buildRouteBodyHtml(route));

  const outDir = path.join(distDir, route.path.replace(/^\/+/, ''));
  fs.mkdirSync(outDir, { recursive: true });
  fs.writeFileSync(path.join(outDir, 'index.html'), html, 'utf8');
}

// 2. Enhance root dist/index.html with homepage Service + FAQ schema + visible semantic body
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

// 4. Generate dist/sitemap.xml directly from canonical indexable routes
const SITEMAP_DATE = '2026-12-24';
const sitemapEntries = [
  { loc: `${SITE_URL}/`, lastmod: SITEMAP_DATE, changefreq: 'weekly', priority: '1.0' },
  ...ROUTES.map((route) => {
    const isLegal = route.path === '/privacy-policy' || route.path === '/cookie-policy';
    const isCore = ['/about', '/services', '/contact', '/founders', '/founders/moiz-dheela', '/founders/hatim-suttar', '/work', '/insights'].includes(route.path);
    return {
      loc: `${SITE_URL}${route.path}`,
      lastmod: route.publishedAt || SITEMAP_DATE,
      changefreq: isLegal ? 'yearly' : 'monthly',
      priority: isLegal ? '0.3' : isCore ? '0.9' : '0.75',
    };
  }),
];
const sitemapXml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${sitemapEntries
  .map(
    (entry) =>
      `  <url>\n    <loc>${entry.loc}</loc>\n    <lastmod>${entry.lastmod}</lastmod>\n    <changefreq>${entry.changefreq}</changefreq>\n    <priority>${entry.priority}</priority>\n  </url>`
  )
  .join('\n')}\n</urlset>\n`;
fs.writeFileSync(path.join(distDir, 'sitemap.xml'), sitemapXml, 'utf8');

console.log(
  `Pre-rendered SEO HTML shells for ${ROUTES.length + 1} public routes + private admin noindex shell + sitemap.xml (${sitemapEntries.length} URLs).`
);
