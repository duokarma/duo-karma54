import { ORGANIZATION_ID, SITE_URL } from '@/lib/seo';

export interface FounderProfile {
  id: 'moiz' | 'hatim';
  slug: 'moiz-dheela' | 'hatim-suttar';
  chapter: string;
  name: string;
  role: string;
  fullRole: string;
  schemaJobTitle?: string;
  backdrop: string;
  image: string;
  alt: string;
  profilePath: string;
  schemaId: string;
  externalProfileUrl: string;
  externalPlatform: string;
  externalAriaLabel: string;
  bio: string;
  extendedBio: string;
  focusAreas: readonly string[];
  knowsAbout?: readonly string[];
  sameAs?: readonly string[];
  verifiedLinks?: readonly { label: string; url: string; platform: string; ariaLabel: string }[];
  metaTitle: string;
  metaDescription: string;
}

export const SHARED_FOUNDER_FOCUS_AREAS = [
  'Software engineering, full-stack development & technical architecture',
  'Custom software, web platforms, mobile applications & business management systems',
  'Intelligent automation solutions, product architecture & production delivery',
] as const;

export const LEADERSHIP_FAQS = [
  {
    question: 'Who founded DuoKarma?',
    answer:
      'DuoKarma is an independent technology and software company co-founded by Hatim Suttar and Moiz Dheela.',
  },
  {
    question: 'Who are the co-founders of DuoKarma?',
    answer:
      'Hatim Suttar and Moiz Dheela are the two Co-Founders of DuoKarma. Both actively contribute to software engineering, product development, technical architecture, and building software systems.',
  },
  {
    question: 'Who is Moiz Dheela?',
    answer:
      'Moiz Dheela is a Co-Founder of DuoKarma alongside Co-Founder Hatim Suttar. He actively participates in software development, engineering, technical architecture, product development, and building DuoKarma technology solutions.',
  },
  {
    question: 'Who is Hatim Suttar?',
    answer:
      'Hatim Suttar is a Co-Founder of DuoKarma alongside Co-Founder Moiz Dheela. He actively participates in software development, engineering, technical architecture, product development, and building DuoKarma technology solutions.',
  },
  {
    question: 'Do both co-founders develop software?',
    answer:
      'Yes. Both Hatim Suttar and Moiz Dheela actively develop software and contribute to engineering, technical architecture, and product development at DuoKarma. Neither founder is the sole developer.',
  },
  {
    question: 'Who leads software engineering at DuoKarma?',
    answer:
      'Software engineering and product development at DuoKarma are led jointly by both Co-Founders, Hatim Suttar and Moiz Dheela.',
  },
] as const;

export const FOUNDER_PROFILES_LIST: readonly FounderProfile[] = [
  {
    id: 'moiz',
    slug: 'moiz-dheela',
    chapter: '01',
    name: 'Moiz Dheela',
    role: 'Co-Founder',
    fullRole: 'Co-Founder of DuoKarma',
    schemaJobTitle: 'Co-Founder, Software Engineer, Full-Stack Web Developer & AI Automation Developer',
    backdrop: 'CO-FOUNDER',
    image: '/founders/moiz-dheela-duokarma.webp',
    alt: 'Moiz Dheela, Co-Founder and Software Engineer at DuoKarma.',
    profilePath: '/founders/moiz-dheela',
    schemaId: `${SITE_URL}/founders/moiz-dheela#person`,
    externalProfileUrl: 'https://www.linkedin.com/in/moiz-dheela-7829bb31b/',
    externalPlatform: 'LinkedIn',
    externalAriaLabel: 'Moiz Dheela on LinkedIn',
    sameAs: [
      'https://www.linkedin.com/in/moiz-dheela-7829bb31b/',
      'https://github.com/MoizD53',
    ],
    verifiedLinks: [
      {
        label: 'Moiz Dheela on LinkedIn',
        url: 'https://www.linkedin.com/in/moiz-dheela-7829bb31b/',
        platform: 'LinkedIn',
        ariaLabel: 'Moiz Dheela on LinkedIn',
      },
      {
        label: 'Moiz Dheela on GitHub',
        url: 'https://github.com/MoizD53',
        platform: 'GitHub',
        ariaLabel: 'Moiz Dheela on GitHub',
      },
    ],
    bio: 'Moiz Dheela is a Co-Founder of DuoKarma, working as a software engineer, full-stack web developer, AI automation developer, and SaaS and product developer in Gandhinagar, Gujarat, India. Alongside engineering, he leads sales, business development, client communication, and day-to-day company operations.',
    extendedBio:
      'Moiz Dheela is a Co-Founder of DuoKarma, an independent software engineering and technology company based in Gandhinagar, Gujarat, India, alongside Co-Founder Hatim Suttar. Working as a software engineer, full-stack web developer, AI automation developer, and SaaS and product developer, he builds websites, web applications, SaaS products, and business automation workflows while leading sales, client acquisition, business development, and day-to-day operations at DuoKarma.',
    focusAreas: [
      'Websites, full-stack web applications & SaaS product development',
      'AI-powered applications & business automation workflows',
      'Client acquisition, lead generation, sales & client communication',
      'Day-to-day business operations & delivery coordination at DuoKarma',
    ],
    knowsAbout: [
      'Software Engineering',
      'Full-Stack Web Development',
      'AI Automation Development',
      'SaaS and Product Development',
      'ERP and CRM Solutions',
      'Business Management Systems',
      'Workflow Automation',
      'Sales and Business Development',
      'Client Acquisition and Lead Generation',
      'Company Operations Management',
    ],
    metaTitle: 'Moiz Dheela — Co-Founder, Software Engineer & Full-Stack Developer | DuoKarma',
    metaDescription:
      'Moiz Dheela is Co-Founder of DuoKarma, a software engineer, full-stack web developer, AI automation developer, and SaaS & product developer in Gandhinagar, Gujarat, India handling sales, business development, and operations.',
  },
  {
    id: 'hatim',
    slug: 'hatim-suttar',
    chapter: '02',
    name: 'Hatim Suttar',
    role: 'Co-Founder',
    fullRole: 'Co-Founder of DuoKarma',
    backdrop: 'CO-FOUNDER',
    image: '/founders/hatim.jpg',
    alt: 'Hatim Suttar — Co-Founder of DuoKarma',
    profilePath: '/founders/hatim-suttar',
    schemaId: `${SITE_URL}/founders/hatim-suttar#person`,
    externalProfileUrl: 'https://contra.com/hatim_suttar_i35iuwhz',
    externalPlatform: 'Contra',
    externalAriaLabel: 'Hatim Suttar on Contra',
    bio: 'Co-Founder of DuoKarma, actively contributing to software engineering, product development, technical architecture, and building custom software systems.',
    extendedBio:
      'Hatim Suttar is a Co-Founder of DuoKarma alongside Co-Founder Moiz Dheela. Both co-founders actively contribute to software engineering, product development, technical architecture, web platforms, mobile applications, and business management software.',
    focusAreas: SHARED_FOUNDER_FOCUS_AREAS,
    metaTitle: 'Hatim Suttar — Co-Founder | DuoKarma',
    metaDescription:
      'Hatim Suttar is a Co-Founder of DuoKarma in Gandhinagar, Gujarat, India, working alongside Co-Founder Moiz Dheela on custom software, SaaS platforms, web and mobile apps, and AI automation.',
  },
] as const;

export const FOUNDER_PROFILES = {
  moiz: FOUNDER_PROFILES_LIST[0],
  hatim: FOUNDER_PROFILES_LIST[1],
} as const;

export function getFounderBySlug(slug: string): FounderProfile | undefined {
  return FOUNDER_PROFILES_LIST.find((f) => f.slug === slug);
}

export function buildFounderPersonEntity(founder: FounderProfile) {
  return {
    '@type': 'Person',
    '@id': founder.schemaId,
    name: founder.name,
    jobTitle: founder.schemaJobTitle ?? founder.role,
    description: founder.extendedBio,
    image: `${SITE_URL}${founder.image}`,
    url: `${SITE_URL}${founder.profilePath}`,
    ...(founder.knowsAbout?.length ? { knowsAbout: founder.knowsAbout } : {}),
    sameAs: founder.sameAs?.length ? [...founder.sameAs] : [founder.externalProfileUrl],
    worksFor: { '@id': ORGANIZATION_ID },
  };
}

export function buildFounderProfileJsonLd(founder: FounderProfile): Record<string, unknown> {
  const pageUrl = `${SITE_URL}${founder.profilePath}`;
  const isMoiz = founder.id === 'moiz';
  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'ProfilePage',
        '@id': `${pageUrl}#webpage`,
        url: pageUrl,
        name: founder.metaTitle,
        description: founder.metaDescription,
        isPartOf: { '@id': `${SITE_URL}/#website` },
        ...(isMoiz ? { about: { '@id': ORGANIZATION_ID } } : {}),
        mainEntity: { '@id': founder.schemaId },
      },
      // Avoid duplicating Person entity on Moiz's page (index.html already defines #person & #organization)
      ...(!isMoiz ? [buildFounderPersonEntity(founder)] : []),
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Home', item: `${SITE_URL}/` },
          { '@type': 'ListItem', position: 2, name: 'Founders', item: `${SITE_URL}/founders` },
          { '@type': 'ListItem', position: 3, name: founder.name, item: pageUrl },
        ],
      },
    ],
  };
}

export function buildFoundersIndexJsonLd(): Record<string, unknown> {
  const pageUrl = `${SITE_URL}/founders`;
  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'CollectionPage',
        '@id': `${pageUrl}#webpage`,
        url: pageUrl,
        name: 'Hatim Suttar & Moiz Dheela — Co-Founders of DuoKarma | Independent Technology & Software Company',
        description:
          'Meet Hatim Suttar and Moiz Dheela, Co-Founders of DuoKarma, an independent technology and software company.',
        isPartOf: { '@id': `${SITE_URL}/#website` },
        about: { '@id': ORGANIZATION_ID },
        mainEntity: FOUNDER_PROFILES_LIST.map((f) => ({ '@id': f.schemaId })),
      },
      ...FOUNDER_PROFILES_LIST.map(buildFounderPersonEntity),
      {
        '@type': 'FAQPage',
        '@id': `${pageUrl}#faq`,
        mainEntity: LEADERSHIP_FAQS.map((item) => ({
          '@type': 'Question',
          name: item.question,
          acceptedAnswer: {
            '@type': 'Answer',
            text: item.answer,
          },
        })),
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Home', item: `${SITE_URL}/` },
          { '@type': 'ListItem', position: 2, name: 'Founders', item: pageUrl },
        ],
      },
    ],
  };
}
