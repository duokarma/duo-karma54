import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, CheckCircle2, ChevronRight } from 'lucide-react';
import { MarketingShell } from '@/components/marketing/MarketingShell';
import { DUOKARMA_SERVICES, buildServiceEntities } from '@/data/duo-facts';
import { ORGANIZATION_ID, SITE_URL, WEBSITE_ID, useSeoMeta } from '@/lib/seo';
import { trackSeoEvent } from '@/lib/analytics';

export function ServicesPage() {
  const jsonLd = useMemo(
    () => ({
      '@context': 'https://schema.org',
      '@graph': [
        {
          '@type': 'CollectionPage',
          '@id': `${SITE_URL}/services#webpage`,
          url: `${SITE_URL}/services`,
          name: 'Software Engineering & AI Services | DuoKarma',
          description:
            'Explore DuoKarma services: Website Development, Web Application Development, UI/UX Design, AI Integration & Automation, Custom Business Software, and Admin Dashboards & CRM Development.',
          isPartOf: { '@id': WEBSITE_ID },
          about: { '@id': ORGANIZATION_ID },
        },
        ...buildServiceEntities(),
        {
          '@type': 'BreadcrumbList',
          itemListElement: [
            { '@type': 'ListItem', position: 1, name: 'Home', item: `${SITE_URL}/` },
            { '@type': 'ListItem', position: 2, name: 'Services', item: `${SITE_URL}/services` },
          ],
        },
      ],
    }),
    []
  );

  useSeoMeta({
    title: 'Software Engineering & AI Services | DuoKarma',
    description:
      'Custom Website Development, Web Applications, UI/UX Design, AI Automation, Custom Business Software, and Admin Dashboards & CRM engineered by DuoKarma.',
    canonicalPath: '/services',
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
            <span className="text-[#DFC8A2]">Services</span>
          </nav>

          <div
            className="text-[11px] uppercase tracking-[0.2em] text-[#B9A078] mb-3"
            style={{ fontFamily: "'IBM Plex Mono', monospace" }}
          >
            CAPABILITIES &amp; SYSTEMS
          </div>
          <h1
            className="text-3xl sm:text-5xl font-normal tracking-[-0.025em] max-w-[780px]"
            style={{ fontFamily: "'Fraunces', serif", lineHeight: 1.1 }}
          >
            Custom Software, Web Applications &amp; AI Solutions
          </h1>
          <p className="mt-5 text-[16px] sm:text-[18px] leading-[1.7] text-[#C6CEDB] max-w-[720px]">
            Led by co-founders <Link to="/founders/hatim-suttar" className="text-[#DFC8A2] underline underline-offset-4">Hatim Suttar</Link> and <Link to="/founders/moiz-dheela" className="text-[#DFC8A2] underline underline-offset-4">Moiz Dheela</Link>, DuoKarma builds connected customer-facing platforms and internal operational software for businesses in India and worldwide.
          </p>
        </div>
      </section>

      <section className="px-[5%] py-16 sm:py-24 border-b border-[#DED6C5]">
        <div className="max-w-[1100px] mx-auto grid grid-cols-1 md:grid-cols-2 gap-8">
          {DUOKARMA_SERVICES.map((svc) => (
            <article
              key={svc.id}
              id={svc.id}
              className="rounded-2xl border border-[#DED6C5] bg-white p-6 sm:p-8 flex flex-col hover:border-[#8C6F47] transition-colors"
              onClick={() =>
                trackSeoEvent('service_click', {
                  service_id: svc.id,
                  service_name: svc.title,
                })
              }
            >
              <div
                className="text-[11px] uppercase tracking-[0.18em] text-[#8C6F47] mb-2"
                style={{ fontFamily: "'IBM Plex Mono', monospace" }}
              >
                {svc.number} · SERVICE
              </div>
              <h2
                className="text-2xl font-normal text-[#191815] mb-3"
                style={{ fontFamily: "'Fraunces', serif" }}
              >
                {svc.title}
              </h2>
              <p className="text-[15px] leading-[1.7] text-[#24221F] mb-3">{svc.details}</p>
              <ul className="space-y-2.5 mt-auto pt-4 border-t border-[#EFE9DC]">
                {svc.deliverables.map((item) => (
                  <li key={item} className="flex items-start gap-2.5 text-[14px] text-[#575147]">
                    <CheckCircle2 size={15} className="text-[#8C6F47] shrink-0 mt-1" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </article>
          ))}
        </div>
      </section>

      <section className="px-[5%] py-14 sm:py-16 bg-[#EFE9DC]/45">
        <div className="max-w-[1100px] mx-auto flex flex-wrap items-center justify-between gap-6">
          <div>
            <h2
              className="text-2xl font-normal text-[#191815]"
              style={{ fontFamily: "'Fraunces', serif" }}
            >
              Explore Production Systems or Discuss Your Requirements
            </h2>
            <p className="mt-1.5 text-[14.5px] text-[#575147]">
              Review real client portals and software products in our selected work archive or contact DuoKarma directly.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link
              to="/work"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full border border-[#191815]/25 text-[#191815] text-[13.5px] font-medium hover:border-[#8C6F47]"
            >
              <span>View Selected Work</span>
            </Link>
            <Link
              to="/contact"
              onClick={() => trackSeoEvent('contact_click', { source: 'services_page_cta' })}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#191815] text-[#FAF8F2] text-[13.5px] font-medium hover:bg-[#8C6F47] transition-colors"
            >
              <span>Contact DuoKarma</span>
              <ArrowRight size={14} />
            </Link>
          </div>
        </div>
      </section>
    </MarketingShell>
  );
}
