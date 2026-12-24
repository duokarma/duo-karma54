import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ArrowUpRight, CheckCircle2, ChevronRight } from 'lucide-react';
import { MarketingShell } from '@/components/marketing/MarketingShell';
import {
  FOUNDER_PROFILES_LIST,
  buildFounderPersonEntity,
} from '@/data/founders';
import {
  DUOKARMA_FAQS,
  VERIFIED_TECHNOLOGIES,
  buildFaqPageEntity,
} from '@/data/duo-facts';
import { ORGANIZATION_ID, SITE_URL, WEBSITE_ID, useSeoMeta } from '@/lib/seo';
import { trackSeoEvent } from '@/lib/analytics';

export function AboutPage() {
  const jsonLd = useMemo(
    () => ({
      '@context': 'https://schema.org',
      '@graph': [
        {
          '@type': 'AboutPage',
          '@id': `${SITE_URL}/about#webpage`,
          url: `${SITE_URL}/about`,
          name: 'About DuoKarma | Technology & Software Engineering Company — Moiz Dheela & Hatim Suttar',
          description:
            'DuoKarma is a technology and software engineering company in Gandhinagar, Gujarat, India, co-founded by Moiz Dheela and Hatim Suttar.',
          isPartOf: { '@id': WEBSITE_ID },
          about: { '@id': ORGANIZATION_ID },
          mainEntity: FOUNDER_PROFILES_LIST.map((f) => ({ '@id': f.schemaId })),
        },
        ...FOUNDER_PROFILES_LIST.map(buildFounderPersonEntity),
        buildFaqPageEntity(`${SITE_URL}/about`),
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
    title: 'About DuoKarma | Technology & Software Engineering Company — Moiz Dheela & Hatim Suttar',
    description:
      'DuoKarma is a technology and software engineering company in Gandhinagar, Gujarat, India, co-founded by Moiz Dheela and Hatim Suttar. It builds custom software, SaaS products, web applications, ERP and CRM systems, and AI automation for businesses.',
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

          <div
            className="text-[11px] uppercase tracking-[0.2em] text-[#B9A078] mb-3"
            style={{ fontFamily: "'IBM Plex Mono', monospace" }}
          >
            TECHNOLOGY &amp; SOFTWARE ENGINEERING COMPANY
          </div>
          <h1
            className="text-3xl sm:text-5xl font-normal tracking-[-0.025em] max-w-[820px]"
            style={{ fontFamily: "'Fraunces', serif", lineHeight: 1.1 }}
          >
            DuoKarma — Engineering Custom Software, Web Apps &amp; AI Systems
          </h1>
          <p className="mt-5 text-[16px] sm:text-[18px] leading-[1.7] text-[#C6CEDB] max-w-[740px]">
            Serving businesses across India and worldwide, DuoKarma designs and builds websites, custom web applications, ERP/CRM platforms, admin dashboards, and AI automation systems tailored to real business workflows.
          </p>
        </div>
      </section>

      {/* Equal Co-Founders Attribution */}
      <section className="px-[5%] py-16 sm:py-20 border-b border-[#DED6C5]">
        <div className="max-w-[1100px] mx-auto">
          <div className="mb-10 max-w-[720px]">
            <div
              className="text-[11px] uppercase tracking-[0.18em] text-[#8C6F47] mb-2"
              style={{ fontFamily: "'IBM Plex Mono', monospace" }}
            >
              CO-FOUNDERS OF DUOKARMA
            </div>
            <h2
              className="text-2xl sm:text-4xl font-normal text-[#191815]"
              style={{ fontFamily: "'Fraunces', serif" }}
            >
              Meet the Founders of DuoKarma
            </h2>
            <p className="mt-3 text-[15px] leading-[1.7] text-[#575147]">
              DuoKarma is led equally by co-founders Hatim Suttar and Moiz Dheela, partnering directly with clients from requirements discovery through production release.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {FOUNDER_PROFILES_LIST.map((founder) => (
              <article
                key={founder.id}
                className="rounded-2xl border border-[#DED6C5] bg-white p-6 sm:p-8 flex flex-col"
              >
                <div className="flex items-center gap-5 mb-5">
                  <div className="w-20 h-20 sm:w-24 sm:h-24 shrink-0 rounded-full p-1 border border-[#8C6F47]/35 bg-[#FAF7F0]">
                    <div className="w-full h-full rounded-full overflow-hidden bg-[#181715]">
                      <img
                        src={founder.image}
                        alt={founder.alt}
                        width={96}
                        height={96}
                        loading="lazy"
                        className="w-full h-full object-cover object-top scale-[1.04]"
                      />
                    </div>
                  </div>
                  <div>
                    <div
                      className="text-[11px] uppercase tracking-[0.16em] text-[#8C6F47]"
                      style={{ fontFamily: "'IBM Plex Mono', monospace" }}
                    >
                      {founder.fullRole}
                    </div>
                    <h3
                      className="mt-1 text-2xl font-normal text-[#191815]"
                      style={{ fontFamily: "'Fraunces', serif" }}
                    >
                      <Link
                        to={founder.profilePath}
                        onClick={() =>
                          trackSeoEvent('founder_profile_click', {
                            founder_name: founder.name,
                            destination: 'internal_profile',
                          })
                        }
                        className="hover:text-[#8C6F47] transition-colors"
                      >
                        {founder.name}
                      </Link>
                    </h3>
                  </div>
                </div>

                <p className="text-[15px] leading-[1.7] text-[#24221F] mb-5 flex-1">
                  {founder.extendedBio}
                </p>

                <div className="pt-4 border-t border-[#DED6C5] flex flex-wrap items-center justify-between gap-3">
                  <Link
                    to={founder.profilePath}
                    onClick={() =>
                      trackSeoEvent('founder_profile_click', {
                        founder_name: founder.name,
                        destination: 'internal_profile',
                      })
                    }
                    className="inline-flex items-center gap-1.5 text-[13.5px] font-semibold text-[#8C6F47] hover:text-[#191815]"
                  >
                    <span>Read Profile</span>
                    <ArrowRight size={14} />
                  </Link>
                  <a
                    href={founder.externalProfileUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={founder.externalAriaLabel}
                    onClick={() =>
                      trackSeoEvent('founder_profile_click', {
                        founder_name: founder.name,
                        destination: founder.externalPlatform,
                      })
                    }
                    className="inline-flex items-center gap-1.5 text-[13px] font-medium text-[#575147] hover:text-[#191815]"
                  >
                    <span>{founder.externalAriaLabel}</span>
                    <ArrowUpRight size={14} />
                  </a>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Approach & Technology */}
      <section className="px-[5%] py-16 sm:py-20 bg-[#EFE9DC]/45 border-b border-[#DED6C5]">
        <div className="max-w-[1100px] mx-auto grid grid-cols-1 lg:grid-cols-12 gap-12">
          <div className="lg:col-span-5">
            <div
              className="text-[11px] uppercase tracking-[0.18em] text-[#8C6F47] mb-2"
              style={{ fontFamily: "'IBM Plex Mono', monospace" }}
            >
              TECHNOLOGY &amp; EXPERTISE
            </div>
            <h2
              className="text-2xl sm:text-3xl font-normal text-[#191815]"
              style={{ fontFamily: "'Fraunces', serif" }}
            >
              Built for Long-Term Operational Reliability
            </h2>
            <p className="mt-4 text-[15px] leading-[1.7] text-[#575147]">
              Rather than forcing businesses into rigid off-the-shelf software, DuoKarma engineers connected public websites and role-scoped internal dashboards using proven modern web and desktop technologies.
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Link
                to="/services"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#191815] text-[#FAF8F2] text-[13px] font-medium hover:bg-[#8C6F47] transition-colors"
              >
                <span>Explore Services</span>
                <ArrowRight size={14} />
              </Link>
              <Link
                to="/work"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full border border-[#191815]/25 text-[#191815] text-[13px] font-medium hover:border-[#8C6F47] transition-colors"
              >
                <span>View Selected Work</span>
              </Link>
            </div>
          </div>

          <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-4">
            {VERIFIED_TECHNOLOGIES.map((tech) => (
              <div
                key={tech.name}
                className="rounded-xl border border-[#DED6C5] bg-white p-5 space-y-1.5"
              >
                <div className="flex items-center gap-2 text-[15px] font-semibold text-[#191815]">
                  <CheckCircle2 size={15} className="text-[#8C6F47] shrink-0" />
                  <span>{tech.name}</span>
                </div>
                <p className="text-[13.5px] leading-[1.6] text-[#575147]">{tech.usage}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Factual FAQ */}
      <section className="px-[5%] py-16 sm:py-20">
        <div className="max-w-[920px] mx-auto">
          <div
            className="text-[11px] uppercase tracking-[0.18em] text-[#8C6F47] mb-2"
            style={{ fontFamily: "'IBM Plex Mono', monospace" }}
          >
            FREQUENTLY ASKED QUESTIONS
          </div>
          <h2
            className="text-2xl sm:text-3xl font-normal text-[#191815] mb-8"
            style={{ fontFamily: "'Fraunces', serif" }}
          >
            About DuoKarma &amp; Our Co-Founders
          </h2>
          <div className="space-y-4">
            {DUOKARMA_FAQS.map((item) => (
              <div
                key={item.question}
                className="rounded-xl border border-[#DED6C5] bg-white p-5 sm:p-6"
              >
                <h3
                  className="text-[18px] font-normal text-[#191815] mb-2"
                  style={{ fontFamily: "'Fraunces', serif" }}
                >
                  {item.question}
                </h3>
                <p className="text-[14.5px] leading-[1.7] text-[#575147]">{item.answer}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </MarketingShell>
  );
}
