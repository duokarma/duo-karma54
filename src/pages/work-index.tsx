import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ChevronRight } from 'lucide-react';
import { MarketingShell } from '@/components/marketing/MarketingShell';
import { FOLIO_PROJECTS } from '@/components/landing/magazine/folio-projects';
import { SITE_URL, useSeoMeta } from '@/lib/seo';
import { trackSeoEvent } from '@/lib/analytics';

export function WorkIndexPage() {
  const jsonLd = useMemo(
    () => ({
      '@context': 'https://schema.org',
      '@graph': [
        {
          '@type': 'CollectionPage',
          '@id': `${SITE_URL}/work#collection`,
          name: 'Selected Software Engineering Work | DuoKarma',
          url: `${SITE_URL}/work`,
          description:
            'Production websites, admin dashboards, ERP/CRM platforms, and operational software built by DuoKarma.',
        },
        {
          '@type': 'BreadcrumbList',
          itemListElement: [
            { '@type': 'ListItem', position: 1, name: 'Home', item: `${SITE_URL}/` },
            { '@type': 'ListItem', position: 2, name: 'Work', item: `${SITE_URL}/work` },
          ],
        },
      ],
    }),
    []
  );

  useSeoMeta({
    title: 'Selected Work | DuoKarma',
    description:
      'Explore real production systems engineered by DuoKarma: salon operating systems, field sales PWAs, education consultancy portals, club terminals, and multi-branch dashboards.',
    canonicalPath: '/work',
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
            <span className="text-[#DFC8A2]">Selected Work</span>
          </nav>

          <h1
            className="text-3xl sm:text-5xl font-normal tracking-[-0.025em] max-w-[780px]"
            style={{ fontFamily: "'Fraunces', serif", lineHeight: 1.1 }}
          >
            Production Systems Built for Real Businesses
          </h1>
          <p className="mt-5 text-[16px] sm:text-[18px] leading-[1.7] text-[#C6CEDB] max-w-[680px]">
            A verified archive of websites, admin terminals, field sales PWAs, and multi-branch management systems engineered by DuoKarma.
          </p>
        </div>
      </section>

      <section className="px-[5%] py-16 sm:py-24 border-b border-[#DED6C5]">
        <div className="max-w-[1100px] mx-auto grid grid-cols-1 md:grid-cols-2 gap-8">
          {FOLIO_PROJECTS.map((project) => (
            <article
              key={project.id}
              className="rounded-2xl border border-[#DED6C5] bg-white overflow-hidden flex flex-col"
            >
              <Link to={`/work/${project.id}`} className="block aspect-[16/10] bg-[#15171C] overflow-hidden">
                {project.screenshots[0] ? (
                  <img
                    src={project.screenshots[0]}
                    alt={`${project.name} — ${project.category}`}
                    width={800}
                    height={500}
                    loading="lazy"
                    className="w-full h-full object-cover hover:scale-[1.02] transition-transform duration-300"
                  />
                ) : (
                  <div
                    className="w-full h-full flex flex-col items-center justify-center p-6 text-center transition-transform duration-300 hover:scale-[1.02]"
                    style={{ backgroundColor: project.bg }}
                  >
                    <span
                      className="text-[10.5px] uppercase tracking-[0.22em] mb-2"
                      style={{ color: project.accentColor, fontFamily: "'IBM Plex Mono', monospace" }}
                    >
                      {project.platform}
                    </span>
                    <span
                      className="text-3xl font-normal text-[#F5F1E8]"
                      style={{ fontFamily: "'Fraunces', serif" }}
                    >
                      {project.name}
                    </span>
                    <span className="mt-2 text-xs text-[#C6CEDB]/80">{project.sector}</span>
                  </div>
                )}
              </Link>
              <div className="p-6 sm:p-7 flex-1 flex flex-col">
                <div
                  className="text-[11px] uppercase tracking-[0.16em] text-[#8C6F47] mb-2"
                  style={{ fontFamily: "'IBM Plex Mono', monospace" }}
                >
                  PROJECT {project.number} · {project.category}
                </div>
                <h2
                  className="text-2xl font-normal text-[#191815] mb-3"
                  style={{ fontFamily: "'Fraunces', serif" }}
                >
                  {project.name}
                </h2>
                <p className="text-[14.5px] leading-[1.68] text-[#575147] mb-5 flex-1">
                  {project.overview}
                </p>
                <div className="flex flex-wrap gap-2 mb-5">
                  {project.stack.map((tech) => (
                    <span
                      key={tech}
                      className="px-2.5 py-1 rounded-full text-[11.5px] bg-[#EFE9DC] text-[#24221F]"
                      style={{ fontFamily: "'IBM Plex Mono', monospace" }}
                    >
                      {tech}
                    </span>
                  ))}
                </div>
                <Link
                  to={`/work/${project.id}`}
                  onClick={() =>
                    trackSeoEvent('project_click', {
                      project_id: project.id,
                      project_name: project.name,
                      source: 'work_index',
                    })
                  }
                  className="inline-flex items-center gap-2 text-[13.5px] font-semibold text-[#8C6F47] hover:text-[#191815] transition-colors"
                >
                  <span>Inspect Project</span>
                  <ArrowRight size={14} />
                </Link>
              </div>
            </article>
          ))}
        </div>
      </section>

      <section className="px-[5%] py-14 sm:py-16 bg-[#EFE9DC]/45">
        <div className="max-w-[1100px] mx-auto">
          <div
            className="text-[11px] uppercase tracking-[0.18em] text-[#8C6F47] mb-4"
            style={{ fontFamily: "'IBM Plex Mono', monospace" }}
          >
            EXPLORE SERVICES
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {[
              'Custom Software & Web Application Development',
              'Custom ERP & CRM Software Development',
              'Custom Admin Dashboards & SaaS Portals',
              'AI Business Assistants & Workflow Automation',
            ].map((title) => (
              <Link
                key={title}
                to="/#work"
                className="rounded-xl border border-[#DED6C5] bg-white p-4 hover:border-[#8C6F47] transition-colors"
              >
                <div className="text-[14.5px] font-semibold text-[#191815]">{title}</div>
              </Link>
            ))}
          </div>
        </div>
      </section>
    </MarketingShell>
  );
}
