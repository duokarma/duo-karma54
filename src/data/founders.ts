import { ORGANIZATION_ID, SITE_URL } from '@/lib/seo';

export interface FounderProfile {
  id: 'moiz' | 'hatim';
  slug: 'moiz-dheela' | 'hatim-suttar';
  chapter: string;
  name: string;
  role: string;
  fullRole: string;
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
  metaTitle: string;
  metaDescription: string;
}

export const FOUNDER_PROFILES_LIST: readonly FounderProfile[] = [
  {
    id: 'moiz',
    slug: 'moiz-dheela',
    chapter: '01',
    name: 'Moiz Dheela',
    role: 'Co-Founder',
    fullRole: 'Co-Founder of DuoKarma',
    backdrop: 'CO-FOUNDER',
    image: '/founders/moiz.jpg',
    alt: 'Moiz Dheela — Co-Founder of DuoKarma',
    profilePath: '/founders/moiz-dheela',
    schemaId: `${SITE_URL}/founders/moiz-dheela#person`,
    externalProfileUrl: 'https://www.linkedin.com/in/moiz-dheela-7829bb31b/',
    externalPlatform: 'LinkedIn',
    externalAriaLabel: 'Moiz Dheela on LinkedIn',
    bio: "Leads DuoKarma's vision and business direction, focusing on building practical technology solutions that solve real business problems.",
    extendedBio:
      'Moiz Dheela leads product strategy, operational discovery, and client delivery at DuoKarma. He works closely with business owners to translate day-to-day bottlenecks into clear software requirements—across custom ERP/CRM systems, multi-branch portals, and AI-assisted workflows.',
    focusAreas: [
      'Product strategy & business operations architecture',
      'Custom ERP, CRM & multi-branch management systems',
      'Client scoping, delivery oversight & long-term partnership',
    ],
    metaTitle: 'Moiz Dheela — Co-Founder of DuoKarma | Technology & Software Engineering Company',
    metaDescription:
      'Moiz Dheela is Co-Founder of DuoKarma, a technology and software engineering company in Gandhinagar, Gujarat, India building custom software, SaaS products, web applications, and AI business solutions.',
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
    bio: "Helps shape DuoKarma's technical direction, turning ideas and business requirements into reliable, thoughtfully engineered software.",
    extendedBio:
      'Hatim Suttar leads technical architecture, full-stack development, and AI automation at DuoKarma. He turns complex operational requirements into fast, maintainable web applications, role-scoped admin dashboards, and reliable backend integrations.',
    focusAreas: [
      'Full-stack web application & platform architecture',
      'AI-powered assistants & business workflow automation',
      'UI/UX engineering, database design & production reliability',
    ],
    metaTitle: 'Hatim Suttar — Co-Founder of DuoKarma | Technology & Software Engineering Company',
    metaDescription:
      'Hatim Suttar is Co-Founder of DuoKarma, a technology and software engineering company in Gandhinagar, Gujarat, India specializing in custom software, SaaS products, web apps, and AI automation.',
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
    jobTitle: founder.role,
    description: founder.extendedBio,
    image: `${SITE_URL}${founder.image}`,
    url: `${SITE_URL}${founder.profilePath}`,
    sameAs: [founder.externalProfileUrl],
    worksFor: {
      '@type': 'Organization',
      '@id': ORGANIZATION_ID,
      name: 'DuoKarma',
      url: `${SITE_URL}/`,
    },
  };
}

export function buildFounderProfileJsonLd(founder: FounderProfile): Record<string, unknown> {
  const pageUrl = `${SITE_URL}${founder.profilePath}`;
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
        mainEntity: { '@id': founder.schemaId },
      },
      buildFounderPersonEntity(founder),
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
        name: 'Moiz Dheela & Hatim Suttar — Co-Founders of DuoKarma | Technology & Software Engineering',
        description:
          'Meet Moiz Dheela and Hatim Suttar, Co-Founders of DuoKarma, a technology and software engineering company in Gandhinagar, Gujarat, India.',
        isPartOf: { '@id': `${SITE_URL}/#website` },
        about: { '@id': ORGANIZATION_ID },
        mainEntity: FOUNDER_PROFILES_LIST.map((f) => ({ '@id': f.schemaId })),
      },
      ...FOUNDER_PROFILES_LIST.map(buildFounderPersonEntity),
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
