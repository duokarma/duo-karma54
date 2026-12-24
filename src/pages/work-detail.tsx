import { Suspense, lazy, useMemo } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, CheckCircle2, ChevronRight } from 'lucide-react';
import { MarketingShell } from '@/components/marketing/MarketingShell';
import { FOLIO_PROJECTS } from '@/components/landing/magazine/folio-projects';
import { ORGANIZATION_ID, SITE_URL, useSeoMeta } from '@/lib/seo';
import { trackSeoEvent } from '@/lib/analytics';

const NotFoundPage = lazy(() =>
  import('@/pages/not-found').then((m) => ({ default: m.NotFoundPage }))
);

export function WorkDetailPage() {
  const { slug = '' } = useParams<{ slug: string }>();
  const project = FOLIO_PROJECTS.find((p) => p.id === slug);

  const jsonLd = useMemo(() => {
    if (!project) return null;
    const url = `${SITE_URL}/work/${project.id}`;
    const isProduct = project.id === 'duokarma-gymos';
    return {
      '@context': 'https://schema.org',
      '@graph': [
        isProduct
          ? {
              '@type': 'SoftwareApplication',
              '@id': `${url}#app`,
              name: `${project.name} — ${project.category}`,
              applicationCategory: 'BusinessApplication',
              operatingSystem: 'Windows',
              description: project.overview,
              url,
              creator: { '@id': ORGANIZATION_ID },
            }
          : {
              '@type': 'CreativeWork',
              '@id': `${url}#work`,
              name: `${project.name} — ${project.category}`,
              description: project.overview,
              url,
              creator: { '@id': ORGANIZATION_ID },
            },
        {
          '@type': 'BreadcrumbList',
          itemListElement: [
            { '@type': 'ListItem', position: 1, name: 'Home', item: `${SITE_URL}/` },
            { '@type': 'ListItem', position: 2, name: 'Work', item: `${SITE_URL}/work` },
            { '@type': 'ListItem', position: 3, name: project.name, item: url },
          ],
        },
      ],
    };
  }, [project]);

  useSeoMeta(
    project
      ? {
          title: `${project.name} — ${project.category} | DuoKarma`,
          description: project.overview,
          canonicalPath: `/work/${project.id}`,
          robots: 'index, follow',
          jsonLd,
        }
      : {
          title: 'Project Not Found | DuoKarma',
          description: 'The requested project was not found.',
          robots: 'noindex, nofollow',
        }
  );

  if (!project) {
    return (
      <Suspense fallback={null}>
        <NotFoundPage />
      </Suspense>
    );
  }

  const related = FOLIO_PROJECTS.filter((p) => p.id !== project.id).slice(0, 3);

  return (
    <MarketingShell>
      <section className="px-[5%] py-14 sm:py-20 bg-[#15171C] text-[#FAF8F2] border-b border-[#252830]">
        <div className="max-w-[1040px] mx-auto">
          <nav
            aria-label="Breadcrumb"
            className="flex items-center gap-2 text-[11px] uppercase tracking-[0.16em] text-[#A2AAB7] mb-6"
            style={{ fontFamily: "'IBM Plex Mono', monospace" }}
          >
            <Link to="/" className="hover:text-[#DFC8A2]">
              Home
            </Link>
            <ChevronRight size={12} />
            <Link to="/work" className="hover:text-[#DFC8A2]">
              Work
            </Link>
            <ChevronRight size={12} />
            <span className="text-[#DFC8A2]">{project.name}</span>
          </nav>

          <div
            className="text-[11px] uppercase tracking-[0.18em] text-[#B9A078] mb-3"
            style={{ fontFamily: "'IBM Plex Mono', monospace" }}
          >
            PROJECT {project.number} · {project.category}
          </div>
          <h1
            className="text-3xl sm:text-5xl font-normal tracking-[-0.025em]"
            style={{ fontFamily: "'Fraunces', serif", lineHeight: 1.1 }}
          >
            {project.name}
          </h1>
          <p className="mt-5 text-[16px] sm:text-[18px] leading-[1.7] text-[#C6CEDB] max-w-[740px]">
            {project.overview}
          </p>

          <div className="mt-6 flex flex-wrap gap-2">
            {project.stack.map((tech) => (
              <span
                key={tech}
                className="px-3 py-1 rounded-full text-[12px] bg-white/[0.08] border border-white/[0.14] text-[#EFE9DC]"
                style={{ fontFamily: "'IBM Plex Mono', monospace" }}
              >
                {tech}
              </span>
            ))}
          </div>
        </div>
      </section>

      <section className="px-[5%] py-14 sm:py-20 border-b border-[#DED6C5]">
        <div className="max-w-[1040px] mx-auto space-y-12">
          <div>
            <h2
              className="text-2xl font-normal text-[#191815] mb-5"
              style={{ fontFamily: "'Fraunces', serif" }}
            >
              Verified Capabilities Implemented
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {project.features.map((feat) => (
                <div
                  key={feat}
                  className="rounded-xl border border-[#DED6C5] bg-white p-5 flex items-start gap-3"
                >
                  <CheckCircle2 size={18} className="text-[#8C6F47] shrink-0 mt-0.5" />
                  <p className="text-[14.5px] leading-[1.6] text-[#24221F]">{feat}</p>
                </div>
              ))}
            </div>
          </div>

          <div>
            <h2
              className="text-2xl font-normal text-[#191815] mb-5"
              style={{ fontFamily: "'Fraunces', serif" }}
            >
              Production Interface Showcase
            </h2>
            {project.screenshots.length > 0 ? (
              <div className="grid grid-cols-1 gap-6">
                {project.screenshots.map((src, idx) => (
                  <figure
                    key={src}
                    className="rounded-2xl border border-[#DED6C5] bg-white p-3 sm:p-4 shadow-sm"
                  >
                    <img
                      src={src}
                      alt={`${project.name} production interface screenshot ${idx + 1}`}
                      width={1200}
                      height={750}
                      loading={idx === 0 ? 'eager' : 'lazy'}
                      className="w-full h-auto rounded-xl object-contain"
                    />
                    <figcaption
                      className="mt-3 text-[12px] text-[#575147]"
                      style={{ fontFamily: "'IBM Plex Mono', monospace" }}
                    >
                      FIG. {project.number}.{idx + 1} — {project.name} ({project.category})
                    </figcaption>
                  </figure>
                ))}
              </div>
            ) : (
              <div
                className="rounded-2xl border border-[#DED6C5] p-10 sm:p-14 text-center"
                style={{ backgroundColor: project.bg }}
              >
                <div
                  className="text-[11px] uppercase tracking-[0.22em] mb-3"
                  style={{ color: project.accentColor, fontFamily: "'IBM Plex Mono', monospace" }}
                >
                  {project.platform} · {project.sector}
                </div>
                <div
                  className="text-3xl sm:text-4xl text-[#F5F1E8] mb-3"
                  style={{ fontFamily: "'Fraunces', serif" }}
                >
                  {project.name}
                </div>
                <p className="text-[14.5px] text-[#C6CEDB] max-w-xl mx-auto">
                  Dedicated client deployment ({project.status}). Book a walkthrough to view the full live system privately.
                </p>
              </div>
            )}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-4 pt-4">
            <Link
              to="/work"
              className="inline-flex items-center gap-2 text-[13.5px] font-medium text-[#8C6F47] hover:text-[#191815]"
            >
              <ArrowLeft size={15} />
              <span>All Selected Work</span>
            </Link>
            <div className="flex flex-wrap items-center gap-3">
              {project.demoUrl && (
                <Link
                  to={project.demoUrl}
                  className="inline-flex items-center gap-2 h-11 px-6 rounded-full border border-[#8C6F47] text-[#8C6F47] text-[13.5px] font-medium hover:bg-[#8C6F47] hover:text-white transition-colors"
                >
                  <span>Try Live Demo</span>
                </Link>
              )}
              <a
                href="#footer"
                onClick={() =>
                  trackSeoEvent('contact_click', {
                    method: 'cta',
                    location: `work_${project.id}`,
                  })
                }
                className="inline-flex items-center gap-2 h-11 px-6 rounded-full bg-[#15171C] text-[#FAF8F2] text-[13.5px] font-medium hover:bg-[#2A2D36] transition-colors"
              >
                <span>Build a Similar System</span>
              </a>
            </div>
          </div>
        </div>
      </section>

      <section className="px-[5%] py-14 bg-[#EFE9DC]/45">
        <div className="max-w-[1040px] mx-auto">
          <h2
            className="text-2xl font-normal text-[#191815] mb-6"
            style={{ fontFamily: "'Fraunces', serif" }}
          >
            More Production Work
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {related.map((item) => (
              <Link
                key={item.id}
                to={`/work/${item.id}`}
                className="rounded-xl border border-[#DED6C5] bg-white p-5 hover:border-[#8C6F47] transition-colors"
              >
                <div
                  className="text-[11px] uppercase tracking-[0.14em] text-[#8C6F47] mb-1"
                  style={{ fontFamily: "'IBM Plex Mono', monospace" }}
                >
                  {item.category}
                </div>
                <div
                  className="text-lg font-medium text-[#191815]"
                  style={{ fontFamily: "'Fraunces', serif" }}
                >
                  {item.name}
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>
    </MarketingShell>
  );
}
