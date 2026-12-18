import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ArrowUpRight, CheckCircle2, ChevronRight, MapPin } from 'lucide-react';
import { MarketingShell } from '@/components/marketing/MarketingShell';
import { FOUNDER_PROFILES_LIST } from '@/data/founders';
import { SERVICE_PAGES } from '@/data/seo-services';
import { ORGANIZATION_ID, SITE_URL, WEBSITE_ID, useSeoMeta } from '@/lib/seo';

const CORE_PILLARS = [
  'Software development & custom web applications',
  'Business management software, ERP & CRM systems',
  'AI-powered solutions & automated workflow assistants',
  'UI/UX design, product engineering & digital products',
];

export function AboutPage() {
  const jsonLd = useMemo(
    () => ({
      '@context': 'https://schema.org',
      '@graph': [
        {
          '@type': 'AboutPage',
          '@id': `${SITE_URL}/about#webpage`,
          url: `${SITE_URL}/about`,
          name: 'About DuoKarma | Software Engineering & AI Agency',
          description:
            'DuoKarma is a software engineering and AI agency in Gandhinagar, Gujarat, India, co-founded by Moiz Dheela and Hatim Suttar.',
          isPartOf: { '@id': WEBSITE_ID },
          about: { '@id': ORGANIZATION_ID },
          mainEntity: { '@id': ORGANIZATION_ID },
        },
        {
          '@type': 'BreadcrumbList',
          itemListElement: [
            { '@type': 'ListItem', position: 1, name: 'Home', item: `${SITE_URL}/` },
            { '@type': 'ListItem', position: 2, name: 'About', item: `${SITE_URL}/about` },
          ],
        },
      ],
    }),
    []
  );

  useSeoMeta({
    title: 'About DuoKarma | Software Engineering & AI Agency',
    description:
      'DuoKarma is a software engineering and AI agency in Gandhinagar, Gujarat, India, co-founded by Moiz Dheela and Hatim Suttar, building custom software, web apps, and AI automation.',
    canonicalPath: '/about',
    robots: 'index, follow',
    jsonLd,
  });

  return (
    <MarketingShell>
      <section className="px-[5%] py-16 sm:py-24 bg-[#15171C] text-[#FAF8F2] border-b border-[#252830]">
        <div className="max-w-[1100px] mx-auto">
          <nav
            aria-label="Breadcrumb"
            className="flex items-center gap-2 text-[11px] uppercase tracking-[0.16em] text-[#A2AAB7] mb-6"
            style={{ fontFamily: "'IBM Plex Mono', monospace" }}
          >
            <Link to="/" className="hover:text-[#DFC8A2]">
              Home
            </Link>
            <ChevronRight size={12} />
            <span className="text-[#DFC8A2]">About DuoKarma</span>
          </nav>

          <h1
            className="text-3xl sm:text-5xl font-normal tracking-[-0.025em] max-w-[820px]"
            style={{ fontFamily: "'Fraunces', serif", lineHeight: 1.1 }}
          >
            DuoKarma — Software Engineering &amp; AI Agency
          </h1>

          <p className="mt-4 flex items-center gap-2 text-[13.5px] text-[#A2AAB7]">
            <MapPin size={14} className="text-[#B9A078] shrink-0" />
            <span>Gandhinagar, Gujarat, India · Serving clients across India &amp; worldwide</span>
          </p>

          <p className="mt-5 text-[16px] sm:text-[18px] leading-[1.7] text-[#C6CEDB] max-w-[740px]">
            DuoKarma is an independent software engineering and AI company co-founded by Moiz Dheela and Hatim Suttar. We build custom web applications, internal business systems, ERP/CRM platforms, and AI workflow automation for organizations that have outgrown spreadsheets and disconnected tools.
          </p>

          <div className="mt-8 flex flex-wrap items-center gap-4">
            <Link
              to="/"
              className="inline-flex items-center gap-2 h-11 px-6 rounded-full bg-[#FAF8F2] hover:bg-[#EFE9DC] text-[#111318] text-[13.5px] font-semibold transition-colors"
            >
              <span>DuoKarma Official Homepage</span>
              <ArrowRight size={15} />
            </Link>
            <Link
              to="/founders"
              className="inline-flex items-center gap-2 h-11 px-5 rounded-full border border-white/20 text-[13.5px] font-medium text-[#FAF8F2] hover:border-[#DFC8A2] hover:text-[#DFC8A2] transition-colors"
            >
              <span>Meet the Co-Founders</span>
            </Link>
          </div>
        </div>
      </section>

      <section className="px-[5%] py-16 sm:py-20 border-b border-[#DED6C5]">
        <div className="max-w-[1100px] mx-auto grid grid-cols-1 lg:grid-cols-12 gap-12">
          <div className="lg:col-span-6 space-y-6">
            <div>
              <div
                className="text-[11px] uppercase tracking-[0.18em] text-[#8C6F47] mb-2"
                style={{ fontFamily: "'IBM Plex Mono', monospace" }}
              >
                WHAT WE BUILD
              </div>
              <h2
                className="text-2xl sm:text-3xl font-normal text-[#191815]"
                style={{ fontFamily: "'Fraunces', serif" }}
              >
                Practical Software Built Around Real Operations
              </h2>
            </div>

            <p className="text-[15.5px] leading-[1.75] text-[#24221F]">
              Every system engineered by DuoKarma is shaped around how a company operates day to day—replacing fragile spreadsheets and disconnected chats with structured, role-scoped software built to run reliably for years.
            </p>

            <ul className="space-y-3">
              {CORE_PILLARS.map((item) => (
                <li
                  key={item}
                  className="flex items-start gap-3 rounded-xl border border-[#DED6C5] bg-white p-4 text-[14.5px] text-[#24221F]"
                >
                  <CheckCircle2 size={17} className="text-[#8C6F47] shrink-0 mt-0.5" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="lg:col-span-6 space-y-5">
            <div
              className="text-[11px] uppercase tracking-[0.18em] text-[#8C6F47]"
              style={{ fontFamily: "'IBM Plex Mono', monospace" }}
            >
              CO-FOUNDERS OF DUOKARMA
            </div>
            {FOUNDER_PROFILES_LIST.map((founder) => (
              <article
                key={founder.id}
                className="rounded-2xl border border-[#DED6C5] bg-white p-6 flex flex-col sm:flex-row sm:items-center gap-5"
              >
                <div className="w-20 h-20 shrink-0 rounded-full p-1 border border-[#8C6F47]/35 bg-[#FAF7F0]">
                  <div className="w-full h-full rounded-full overflow-hidden bg-[#181715]">
                    <img
                      src={founder.image}
                      alt={founder.alt}
                      width={80}
                      height={80}
                      loading="lazy"
                      className="w-full h-full object-cover object-top scale-[1.04]"
                    />
                  </div>
                </div>

                <div className="flex-1 min-w-0">
                  <div
                    className="text-[11px] uppercase tracking-[0.15em] text-[#8C6F47]"
                    style={{ fontFamily: "'IBM Plex Mono', monospace" }}
                  >
                    {founder.fullRole}
                  </div>
                  <h3
                    className="text-2xl font-normal text-[#191815] mt-0.5 mb-1.5"
                    style={{ fontFamily: "'Fraunces', serif" }}
                  >
                    <Link to={founder.profilePath} className="hover:text-[#8C6F47] transition-colors">
                      {founder.name}
                    </Link>
                  </h3>
                  <p className="text-[14px] leading-[1.6] text-[#575147] mb-3">{founder.bio}</p>
                  <div className="flex flex-wrap items-center gap-4 text-[13px]">
                    <Link
                      to={founder.profilePath}
                      className="font-semibold text-[#8C6F47] hover:text-[#191815]"
                    >
                      Founder Profile →
                    </Link>
                    <a
                      href={founder.externalProfileUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={founder.externalAriaLabel}
                      className="inline-flex items-center gap-1 font-medium text-[#575147] hover:text-[#191815]"
                    >
                      <span>{founder.externalPlatform}</span>
                      <ArrowUpRight size={13} />
                    </a>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="px-[5%] py-14 sm:py-16 bg-[#EFE9DC]/45">
        <div className="max-w-[1100px] mx-auto">
          <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
            <h2
              className="text-2xl font-normal text-[#191815]"
              style={{ fontFamily: "'Fraunces', serif" }}
            >
              Core Services &amp; Production Systems
            </h2>
            <div className="flex flex-wrap items-center gap-5">
              <Link
                to="/work"
                className="inline-flex items-center gap-2 text-[13.5px] font-semibold text-[#8C6F47] hover:text-[#191815]"
              >
                <span>View Case Studies</span>
                <ArrowRight size={14} />
              </Link>
              <Link
                to="/insights"
                className="inline-flex items-center gap-2 text-[13.5px] font-semibold text-[#8C6F47] hover:text-[#191815]"
              >
                <span>Engineering Insights</span>
                <ArrowRight size={14} />
              </Link>
            </div>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {SERVICE_PAGES.map((s) => (
              <Link
                key={s.slug}
                to={s.path}
                className="rounded-xl border border-[#DED6C5] bg-white p-4 hover:border-[#8C6F47] transition-colors"
              >
                <div className="text-[14.5px] font-semibold text-[#191815]">{s.h1}</div>
              </Link>
            ))}
          </div>
        </div>
      </section>
    </MarketingShell>
  );
}
