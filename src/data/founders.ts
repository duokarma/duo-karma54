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

export const SHARED_FOUNDER_FOCUS_AREAS = [
  'Software engineering, full-stack development & technical architecture',
  'Product development, custom ERP/CRM systems & web applications',
  'Technical decision-making, client collaboration & production delivery',
] as const;

export const LEADERSHIP_FAQS = [
  {
    question: 'Who founded DuoKarma?',
    answer:
      'DuoKarma was co-founded by Moiz Dheela and Hatim Suttar in Gandhinagar, Gujarat, India.',
  },
  {
    question: 'Who are the co-founders of DuoKarma?',
    answer:
      'Moiz Dheela and Hatim Suttar are the two equal Co-Founders of DuoKarma. Both actively contribute to software engineering, product development, technical architecture, and building digital solutions.',
  },
  {
    question: 'Who is Moiz Dheela?',
    answer:
      'Moiz Dheela is a Co-Founder of DuoKarma alongside Hatim Suttar. He actively participates in software development, engineering, technical decisions, product development, and building DuoKarma technology solutions.',
  },
  {
    question: 'Who is Hatim Suttar?',
    answer:
      'Hatim Suttar is a Co-Founder of DuoKarma alongside Moiz Dheela. He actively participates in software development, engineering, technical decisions, product development, and building DuoKarma technology solutions.',
  },
  {
    question: 'Do both co-founders develop software?',
    answer:
      'Yes. Both Moiz Dheela and Hatim Suttar actively develop software and contribute to engineering, technical architecture, and product development at DuoKarma. Neither founder is the sole developer.',
  },
  {
    question: 'Who leads software engineering at DuoKarma?',
    answer:
      'Software engineering and product development at DuoKarma are led jointly by both equal Co-Founders, Moiz Dheela and Hatim Suttar.',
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
    backdrop: 'CO-FOUNDER',
    image: '/founders/moiz.jpg',
    alt: 'Moiz Dheela — Co-Founder of DuoKarma',
    profilePath: '/founders/moiz-dheela',
    schemaId: `${SITE_URL}/founders/moiz-dheela#person`,
    externalProfileUrl: 'https://www.linkedin.com/in/moiz-dheela-7829bb31b/',
    externalPlatform: 'LinkedIn',
    externalAriaLabel: 'Moiz Dheela on LinkedIn',
    bio: 'Co-Founder of DuoKarma, actively contributing to software engineering, product development, technical decisions, and building practical digital solutions for businesses.',
    extendedBio:
      'Moiz Dheela is a Co-Founder of DuoKarma alongside Hatim Suttar. Both founders actively participate in software development, engineering, technical architecture, product development, and building DuoKarma’s technology solutions.',
    focusAreas: SHARED_FOUNDER_FOCUS_AREAS,
    metaTitle: 'Moiz Dheela — Co-Founder of DuoKarma | Technology & Software Engineering Company',
    metaDescription:
      'Moiz Dheela is a Co-Founder of DuoKarma in Gandhinagar, Gujarat, India. Alongside Co-Founder Hatim Suttar, both actively contribute to software engineering, product development, technical architecture, and building digital solutions.',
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
    bio: 'Co-Founder of DuoKarma, actively contributing to software engineering, product development, technical decisions, and building practical digital solutions for businesses.',
    extendedBio:
      'Hatim Suttar is a Co-Founder of DuoKarma alongside Moiz Dheela. Both founders actively participate in software development, engineering, technical architecture, product development, and building DuoKarma’s technology solutions.',
    focusAreas: SHARED_FOUNDER_FOCUS_AREAS,
    metaTitle: 'Hatim Suttar — Co-Founder of DuoKarma | Technology & Software Engineering Company',
    metaDescription:
      'Hatim Suttar is a Co-Founder of DuoKarma in Gandhinagar, Gujarat, India. Alongside Co-Founder Moiz Dheela, both actively contribute to software engineering, product development, technical architecture, and building digital solutions.',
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
