import { useMemo } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowRight, CheckCircle2, ChevronRight } from 'lucide-react';
import { MarketingShell } from '@/components/marketing/MarketingShell';
import { SERVICE_PAGES, getServiceBySlug } from '@/data/seo-services';
import { FOLIO_PROJECTS } from '@/components/landing/magazine/folio-projects';
import { ORGANIZATION_ID, SITE_URL, useSeoMeta } from '@/lib/seo';
import { NotFoundPage } from '@/pages/not-found';

export function ServiceDetailPage() {
  const { slug = '' } = useParams<{ slug: string }>();
  const service = getServiceBySlug(slug);

  const jsonLd = useMemo(() => {
    if (!service) return null;
    const url = `${SITE_URL}${service.path}`;
    return {
      '@context': 'https://schema.org',
      '@graph': [
        {
          '@type': 'Service',
          '@id': `${url}#service`,
          name: service.h1,
          description: service.metaDescription,
          url,
          provider: { '@id': ORGANIZATION_ID },
          areaServed: [{ '@type': 'Country', name: 'India' }, 'Worldwide'],
        },
        {
          '@type': 'BreadcrumbList',
          itemListElement: [
            { '@type': 'ListItem', position: 1, name: 'Home', item: `${SITE_URL}/` },
            { '@type': 'ListItem', position: 2, name: service.h1, item: url },
          ],
        },
        {
          '@type': 'FAQPage',
          mainEntity: service.faqs.map((f) => ({
            '@type': 'Question',
            name: f.question,
            acceptedAnswer: { '@type': 'Answer', text: f.answer },
          })),
        },
      ],
    };
  }, [service]);

  useSeoMeta(
    service
      ? {
          title: service.metaTitle,
          description: service.metaDescription,
          canonicalPath: service.path,
          robots: 'index, follow',
          jsonLd,
        }
      : {
          title: 'Service Not Found | DuoKarma',
          description: 'The requested DuoKarma service page was not found.',
          robots: 'noindex, nofollow',
        }
  );

  if (!service) {
    return <NotFoundPage />;
  }

  const relatedProjects = FOLIO_PROJECTS.filter((p) =>
    service.relatedWorkSlugs.includes(p.id)
  );
  const otherServices = SERVICE_PAGES.filter((s) => s.slug !== service.slug);

  return (
    <MarketingShell>
      {/* Hero Band */}
      <section className="px-[5%] py-16 sm:py-24 bg-[#15171C] text-[#FAF8F2] border-b border-[#252830]">
        <div className="max-w-[1100px] mx-auto">
          <nav
            aria-label="Breadcrumb"
            className="flex items-center gap-2 text-[11px] uppercase tracking-[0.16em] text-[#A2AAB7] mb-6"
            style={{ fontFamily: "'IBM Plex Mono', monospace" }}
          >
            <Link to="/" className="hover:text-[#DFC8A2] transition-colors">
              Home
            </Link>
            <ChevronRight size={12} />
            <span className="text-[#DFC8A2]">{service.eyebrow}</span>
          </nav>

          <h1
            className="text-3xl sm:text-5xl font-normal tracking-[-0.025em] text-[#FAF8F2] max-w-[820px]"
            style={{ fontFamily: "'Fraunces', serif", lineHeight: 1.1 }}
          >
            {service.h1}
          </h1>
          <p className="mt-5 text-[16px] sm:text-[18px] leading-[1.7] text-[#C6CEDB] max-w-[700px]">
            {service.subtitle}
          </p>

          <div className="mt-8 flex flex-wrap items-center gap-4">
            <a
              href="#footer"
              className="inline-flex items-center gap-2.5 h-11 px-6 rounded-full bg-[#FAF8F2] hover:bg-[#EFE9DC] text-[#111318] text-[13.5px] font-semibold transition-colors"
            >
              <span>Discuss Your Project</span>
              <ArrowRight size={15} />
            </a>
            <Link
              to="/work"
              className="inline-flex items-center gap-2 h-11 px-5 rounded-full border border-white/20 text-[13.5px] font-medium text-[#FAF8F2] hover:border-[#DFC8A2] hover:text-[#DFC8A2] transition-colors"
            >
              <span>Explore Case Studies</span>
            </Link>
          </div>
        </div>
      </section>

      {/* Capabilities + India/International Context */}
      <section className="px-[5%] py-16 sm:py-24 border-b border-[#DED6C5]">
        <div className="max-w-[1100px] mx-auto grid grid-cols-1 lg:grid-cols-12 gap-12">
          <div className="lg:col-span-7">
            <div
              className="text-[11px] uppercase tracking-[0.18em] text-[#8C6F47] mb-3"
              style={{ fontFamily: "'IBM Plex Mono', monospace" }}
            >
              ENGINEERING CAPABILITIES
            </div>
            <h2
              className="text-2xl sm:text-3xl font-normal text-[#191815] mb-8"
              style={{ fontFamily: "'Fraunces', serif" }}
            >
              Built around real daily operations
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              {service.capabilities.map((cap) => (
                <article
                  key={cap.title}
                  className="rounded-xl border border-[#DED6C5] bg-white/70 p-6"
                >
                  <h3
                    className="text-lg font-medium text-[#191815] mb-2"
                    style={{ fontFamily: "'Fraunces', serif" }}
                  >
                    {cap.title}
                  </h3>
                  <p className="text-[14.5px] leading-[1.65] text-[#575147]">{cap.detail}</p>
                </article>
              ))}
            </div>
          </div>

          <aside className="lg:col-span-5 space-y-6">
            <div className="rounded-xl border border-[#DED6C5] bg-[#FAF7F0] p-6">
              <div
                className="text-[11px] uppercase tracking-[0.16em] text-[#8C6F47] mb-2"
                style={{ fontFamily: "'IBM Plex Mono', monospace" }}
              >
                INDIA &amp; GLOBAL DELIVERY
              </div>
              <p className="text-[14.5px] leading-[1.65] text-[#24221F] mb-3">
                {service.indiaFocus}
              </p>
              <p className="text-[14.5px] leading-[1.65] text-[#575147]">
                {service.internationalFocus}
              </p>
            </div>

            <div className="rounded-xl border border-[#DED6C5] bg-white/70 p-6">
              <div
                className="text-[11px] uppercase tracking-[0.16em] text-[#8C6F47] mb-3"
                style={{ fontFamily: "'IBM Plex Mono', monospace" }}
              >
                COMMON APPLICATIONS
              </div>
              <ul className="space-y-2.5">
                {service.useCases.map((item) => (
                  <li key={item} className="flex items-start gap-2.5 text-[14.5px] text-[#24221F]">
                    <CheckCircle2 size={16} className="text-[#8C6F47] shrink-0 mt-0.5" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          </aside>
        </div>
      </section>

      {/* Related Case Studies */}
      {relatedProjects.length > 0 && (
        <section className="px-[5%] py-16 sm:py-20 border-b border-[#DED6C5] bg-[#EFE9DC]/45">
          <div className="max-w-[1100px] mx-auto">
            <div className="flex flex-wrap items-end justify-between gap-4 mb-8">
              <div>
                <div
                  className="text-[11px] uppercase tracking-[0.18em] text-[#8C6F47] mb-2"
                  style={{ fontFamily: "'IBM Plex Mono', monospace" }}
                >
                  VERIFIED PRODUCTION WORK
                </div>
                <h2
                  className="text-2xl sm:text-3xl font-normal text-[#191815]"
                  style={{ fontFamily: "'Fraunces', serif" }}
                >
                  Related Systems Built by DuoKarma
                </h2>
              </div>
              <Link
                to="/work"
                className="text-[13px] font-medium text-[#8C6F47] hover:underline"
              >
                View all case studies →
              </Link>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {relatedProjects.map((proj) => (
                <Link
                  key={proj.id}
                  to={`/work/${proj.id}`}
                  className="group rounded-xl border border-[#DED6C5] bg-white p-5 hover:border-[#8C6F47] transition-colors flex flex-col"
                >
                  <div className="aspect-[16/10] rounded-lg overflow-hidden bg-[#15171C] mb-4">
                    <img
                      src={proj.screenshots[0]}
                      alt={`${proj.name} — ${proj.category}`}
                      width={800}
                      height={500}
                      loading="lazy"
                      className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-300"
                    />
                  </div>
                  <div
                    className="text-[11px] uppercase tracking-[0.14em] text-[#8C6F47] mb-1"
                    style={{ fontFamily: "'IBM Plex Mono', monospace" }}
                  >
                    {proj.category}
                  </div>
                  <h3
                    className="text-xl font-medium text-[#191815] mb-2"
                    style={{ fontFamily: "'Fraunces', serif" }}
                  >
                    {proj.name}
                  </h3>
                  <p className="text-[14px] leading-[1.6] text-[#575147] line-clamp-3">
                    {proj.overview}
                  </p>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* FAQs + Other Services */}
      <section className="px-[5%] py-16 sm:py-20">
        <div className="max-w-[1100px] mx-auto grid grid-cols-1 lg:grid-cols-12 gap-12">
          <div className="lg:col-span-7">
            <div
              className="text-[11px] uppercase tracking-[0.18em] text-[#8C6F47] mb-2"
              style={{ fontFamily: "'IBM Plex Mono', monospace" }}
            >
              FREQUENTLY ASKED QUESTIONS
            </div>
            <h2
              className="text-2xl sm:text-3xl font-normal text-[#191815] mb-6"
              style={{ fontFamily: "'Fraunces', serif" }}
            >
              Common Questions
            </h2>
            <div className="space-y-4">
              {service.faqs.map((faq) => (
                <div
                  key={faq.question}
                  className="rounded-xl border border-[#DED6C5] bg-white/80 p-5"
                >
                  <h3 className="text-[16px] font-semibold text-[#191815] mb-2">
                    {faq.question}
                  </h3>
                  <p className="text-[14.5px] leading-[1.65] text-[#575147]">{faq.answer}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="lg:col-span-5">
            <div
              className="text-[11px] uppercase tracking-[0.18em] text-[#8C6F47] mb-2"
              style={{ fontFamily: "'IBM Plex Mono', monospace" }}
            >
              EXPLORE MORE SERVICES
            </div>
            <h2
              className="text-2xl font-normal text-[#191815] mb-6"
              style={{ fontFamily: "'Fraunces', serif" }}
            >
              Other Capabilities
            </h2>
            <div className="space-y-3">
              {otherServices.map((other) => (
                <Link
                  key={other.slug}
                  to={other.path}
                  className="block rounded-xl border border-[#DED6C5] bg-white/70 p-4 hover:border-[#8C6F47] transition-colors"
                >
                  <div className="text-[15px] font-semibold text-[#191815]">{other.h1}</div>
                  <div className="text-[13px] text-[#575147] mt-1 line-clamp-2">
                    {other.subtitle}
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </div>
      </section>
    </MarketingShell>
  );
}
