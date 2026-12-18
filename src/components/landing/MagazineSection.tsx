import React, { Suspense, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';
import { FOLIO_PROJECTS, type FolioProject } from './magazine/folio-projects';
import { Reveal } from './ui/Reveal';

const FolioBook3D = React.lazy(() =>
  import('./magazine/FolioBook3D').then((m) => ({ default: m.FolioBook3D }))
);

const EXTRA_SHOWCASE_IMAGES: Record<string, string> = {
  ten11: '/folio/ten11-admin-showcase.jpg',
  alvoun: '/folio/alvoun-erp-showcase.jpg',
  'level-up': '/folio/levelup-ops-showcase.jpg',
};

function ProjectVisual({ project }: { project: FolioProject }) {
  const primaryImg = project.screenshots[0];
  const secondaryImg = EXTRA_SHOWCASE_IMAGES[project.id] ?? project.screenshots[1];

  return (
    <div className="relative overflow-hidden rounded-xl border border-white/[0.10] bg-[#0B101D] shadow-[0_20px_50px_-20px_rgba(0,0,0,0.7)]">
      {/* Minimal Browser / App Chrome Bar */}
      <div className="flex items-center justify-between px-3.5 py-2 border-b border-white/[0.07] bg-white/[0.03]">
        <div className="flex items-center gap-1.5" aria-hidden="true">
          <span className="w-2 h-2 rounded-full bg-white/20" />
          <span className="w-2 h-2 rounded-full bg-white/15" />
          <span className="w-2 h-2 rounded-full bg-white/10" />
        </div>
        <span
          className="text-[10px] tracking-[0.14em] uppercase text-[#94A3B8]"
          style={{ fontFamily: "'IBM Plex Mono', monospace" }}
        >
          {project.id}.app
        </span>
        <span className="w-8" aria-hidden="true" />
      </div>

      {/* Primary Screenshot */}
      <div className="relative overflow-hidden aspect-[16/10]">
        <img
          src={primaryImg}
          alt={`${project.name} — ${project.category}`}
          loading="lazy"
          decoding="async"
          className="w-full h-full object-cover object-top transition-transform duration-500 ease-out group-hover:scale-[1.03]"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#090D18]/55 via-transparent to-transparent"
        />
      </div>

      {/* Layered Secondary Interface Preview (when available) */}
      {secondaryImg && (
        <div className="hidden sm:block absolute right-3 bottom-3 w-[38%] max-w-[170px] rounded-lg overflow-hidden border border-white/20 bg-[#0A0F1C] shadow-[0_16px_36px_-10px_rgba(0,0,0,0.85)] transition-transform duration-500 ease-out group-hover:-translate-y-1">
          <img
            src={secondaryImg}
            alt={`${project.name} interface detail`}
            loading="lazy"
            decoding="async"
            className="w-full aspect-[16/10] object-cover object-top"
          />
        </div>
      )}
    </div>
  );
}

export function MagazineSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const [shouldMountBook, setShouldMountBook] = useState(false);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') {
      setShouldMountBook(true);
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          setShouldMountBook(true);
          observer.disconnect();
        }
      },
      { rootMargin: '450px 0px' }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <section
      ref={sectionRef}
      id="folio"
      aria-labelledby="folio-heading"
      className="relative px-[5%] py-20 sm:py-24 lg:py-28"
      style={{
        background: 'linear-gradient(180deg, #0A0E19 0%, #111622 48%, #0B0F1A 100%)',
        borderTop: '1px solid rgba(255, 255, 255, 0.08)',
        borderBottom: '1px solid rgba(255, 255, 255, 0.08)',
        overflowX: 'clip',
      }}
    >
      {/* Subtle Ambient Studio Lighting: Navy Depth & Muted Gold */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
        <div
          className="absolute left-1/2 top-[28%] -translate-x-1/2 -translate-y-1/2 w-[960px] max-w-[95vw] h-[540px] rounded-full"
          style={{
            background:
              'radial-gradient(ellipse at center, rgba(212, 190, 152, 0.14) 0%, rgba(59, 130, 246, 0.06) 44%, transparent 74%)',
          }}
        />
        <div
          className="absolute bottom-[-90px] right-[12%] w-[480px] h-[360px] rounded-full blur-3xl opacity-20"
          style={{
            background: 'radial-gradient(circle, rgba(212, 190, 152, 0.25) 0%, transparent 72%)',
          }}
        />
      </div>

      <div className="relative z-10 max-w-[1200px] mx-auto w-full">
        {/* Editorial Header */}
        <Reveal>
          <div className="max-w-[640px] mx-auto text-center mb-6 sm:mb-8">
            <div
              className="inline-flex items-center justify-center gap-2.5 text-[10.5px] sm:text-[11px] uppercase tracking-[0.2em] text-[#D4BE98] font-medium"
              style={{ fontFamily: "'IBM Plex Mono', monospace" }}
            >
              <span className="w-5 h-px bg-[#D4BE98]/60" aria-hidden="true" />
              <span>Selected Work / Digital Engineering</span>
              <span className="w-5 h-px bg-[#D4BE98]/60" aria-hidden="true" />
            </div>

            <h2
              id="folio-heading"
              className="mt-3.5 text-[#F8FAFC] font-normal tracking-[-0.025em]"
              style={{
                fontFamily: "'Fraunces', serif",
                fontSize: 'clamp(28px, 3.6vw, 44px)',
                lineHeight: 1.12,
              }}
            >
              Digital products engineered for{' '}
              <span className="italic text-[#DFC8A2]">real operations.</span>
            </h2>

            <p
              className="mt-3.5 text-[14px] sm:text-[14.5px] leading-[1.65] text-[#B8BCC4] max-w-[480px] mx-auto"
              style={{ fontFamily: "'Inter', sans-serif" }}
            >
              Explore the DuoKarma Engineering Book — our interactive folio of live platforms, admin consoles, and operational software.
            </p>
          </div>
        </Reveal>

        {/* Central Hero Element: Interactive 3D DuoKarma Engineering Book */}
        <div className="relative w-full mb-14 sm:mb-16">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute left-1/2 bottom-8 -translate-x-1/2 w-[78%] max-w-[740px] h-24 rounded-full"
            style={{
              background:
                'radial-gradient(ellipse at center, rgba(0, 0, 0, 0.62) 0%, rgba(0, 0, 0, 0.28) 55%, transparent 80%)',
              filter: 'blur(14px)',
            }}
          />
          {shouldMountBook ? (
            <Suspense fallback={<div className="h-[320px] sm:h-[360px] md:h-[400px]" aria-hidden="true" />}>
              <FolioBook3D />
            </Suspense>
          ) : (
            <div className="h-[320px] sm:h-[360px] md:h-[400px]" aria-hidden="true" />
          )}
        </div>

        {/* Portfolio Grid Header */}
        <div className="mb-6 pt-8 border-t border-white/[0.08] flex flex-col sm:flex-row sm:items-end justify-between gap-3">
          <div>
            <div
              className="text-[10.5px] uppercase tracking-[0.18em] text-[#D4BE98]"
              style={{ fontFamily: "'IBM Plex Mono', monospace" }}
            >
              FEATURED CASE STUDIES
            </div>
            <h3
              className="mt-1 mb-0 text-[22px] sm:text-[26px] font-normal text-[#F8FAFC] tracking-[-0.02em]"
              style={{ fontFamily: "'Fraunces', serif" }}
            >
              Systems in Production
            </h3>
          </div>

          <Link
            to="/work"
            className="inline-flex items-center gap-1.5 text-[12px] uppercase tracking-[0.14em] text-[#D4BE98] hover:text-[#F8FAFC] transition-colors shrink-0"
            style={{ fontFamily: "'IBM Plex Mono', monospace" }}
          >
            <span>All Projects</span>
            <ArrowUpRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        {/* Complete Portfolio Grid (including TEN11 and all projects) */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 lg:gap-6">
          {FOLIO_PROJECTS.map((project, idx) => (
            <Reveal key={project.id} delay={idx * 0.04}>
              <Link
                to={`/work/${project.id}`}
                className="group h-full flex flex-col justify-between rounded-2xl border border-white/[0.10] bg-white/[0.025] hover:bg-white/[0.05] hover:border-[#D4BE98]/40 transition-all duration-300 p-5"
              >
                <div>
                  <ProjectVisual project={project} />
                  <div className="mt-4 flex items-center justify-between gap-2">
                    <span
                      className="text-[10.5px] uppercase tracking-[0.16em] text-[#D4BE98]"
                      style={{ fontFamily: "'IBM Plex Mono', monospace" }}
                    >
                      {project.number} · {project.category}
                    </span>
                    <ArrowUpRight className="w-4 h-4 text-[#94A3B8] group-hover:text-[#F8FAFC] transition-all duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 shrink-0" />
                  </div>
                  <h4
                    className="mt-1.5 mb-1.5 text-[20px] font-normal text-[#F8FAFC] tracking-[-0.015em]"
                    style={{ fontFamily: "'Fraunces', serif" }}
                  >
                    {project.name}
                  </h4>
                  <p
                    className="m-0 text-[13px] leading-[1.55] text-[#94A3B8] line-clamp-2"
                    style={{ fontFamily: "'Inter', sans-serif" }}
                  >
                    {project.overview}
                  </p>
                </div>

                <div className="mt-4 pt-3 border-t border-white/[0.07] flex items-center justify-between gap-2">
                  <span
                    className="text-[10.5px] text-[#94A3B8] truncate"
                    style={{ fontFamily: "'IBM Plex Mono', monospace" }}
                  >
                    {project.stack.slice(0, 3).join(' · ')}
                  </span>
                  <span
                    className="text-[10.5px] uppercase tracking-[0.12em] text-[#D4BE98] group-hover:text-[#F8FAFC] transition-colors shrink-0"
                    style={{ fontFamily: "'IBM Plex Mono', monospace" }}
                  >
                    Case Study →
                  </span>
                </div>
              </Link>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
