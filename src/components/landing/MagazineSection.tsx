import { Link } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';
import { FOLIO_PROJECTS, type FolioProject } from './magazine/folio-projects';
import { Reveal } from './ui/Reveal';

const EXTRA_SHOWCASE_IMAGES: Record<string, string> = {
  ten11: '/folio/ten11-admin-showcase.jpg',
  alvoun: '/folio/alvoun-erp-showcase.jpg',
  'level-up': '/folio/levelup-ops-showcase.jpg',
};

function ProjectVisual({
  project,
  featured = false,
}: {
  project: FolioProject;
  featured?: boolean;
}) {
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
      <div className={`relative overflow-hidden ${featured ? 'aspect-[16/10]' : 'aspect-[16/10]'}`}>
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
        <div
          className={`hidden sm:block absolute ${
            featured ? 'right-4 bottom-4 w-[40%] max-w-[260px]' : 'right-3 bottom-3 w-[38%] max-w-[170px]'
          } rounded-lg overflow-hidden border border-white/20 bg-[#0A0F1C] shadow-[0_16px_36px_-10px_rgba(0,0,0,0.85)] transition-transform duration-500 ease-out group-hover:-translate-y-1`}
        >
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
  const [featured, ...restProjects] = FOLIO_PROJECTS;
  const secondRow = restProjects.slice(0, 2); // ALVOUN, PATHWAY
  const thirdRow = restProjects.slice(2); // LEVEL UP, WOW SALON, AL SAYAB CONCIERGE

  return (
    <section
      id="folio"
      aria-labelledby="folio-heading"
      className="relative px-[5%] py-16 sm:py-20 lg:py-24"
      style={{
        background: 'linear-gradient(180deg, #090D18 0%, #0E1424 52%, #0A0E1A 100%)',
        borderTop: '1px solid rgba(255, 255, 255, 0.08)',
        borderBottom: '1px solid rgba(255, 255, 255, 0.08)',
        overflowX: 'clip',
      }}
    >
      {/* Subtle Ambient Lighting: Electric Blue, Soft Lavender & Muted Gold */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
        <div
          className="absolute -top-24 left-[8%] w-[520px] h-[420px] rounded-full blur-3xl opacity-30"
          style={{
            background: 'radial-gradient(circle, rgba(59, 130, 246, 0.35) 0%, transparent 70%)',
          }}
        />
        <div
          className="absolute top-[36%] right-[4%] w-[480px] h-[420px] rounded-full blur-3xl opacity-25"
          style={{
            background: 'radial-gradient(circle, rgba(167, 139, 250, 0.32) 0%, transparent 70%)',
          }}
        />
        <div
          className="absolute bottom-[-80px] left-[32%] w-[460px] h-[360px] rounded-full blur-3xl opacity-20"
          style={{
            background: 'radial-gradient(circle, rgba(212, 190, 152, 0.28) 0%, transparent 72%)',
          }}
        />
      </div>

      <div className="relative z-10 max-w-[1200px] mx-auto w-full">
        {/* Confident Editorial Header */}
        <Reveal>
          <div className="mb-10 sm:mb-12 flex flex-col lg:flex-row lg:items-end justify-between gap-5">
            <div>
              <div
                className="inline-flex items-center gap-2.5 text-[10.5px] sm:text-[11px] uppercase tracking-[0.2em] text-[#D4BE98] font-medium"
                style={{ fontFamily: "'IBM Plex Mono', monospace" }}
              >
                <span className="w-5 h-px bg-[#D4BE98]/60" aria-hidden="true" />
                <span>Selected Work / Digital Engineering</span>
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
            </div>

            <div className="flex flex-col sm:flex-row sm:items-center gap-4 lg:gap-6">
              <p
                className="m-0 text-[13.5px] sm:text-[14px] leading-[1.6] text-[#94A3B8] max-w-[360px]"
                style={{ fontFamily: "'Inter', sans-serif" }}
              >
                Live web platforms, admin consoles, and operational software built for growing businesses.
              </p>
              <Link
                to="/work"
                className="inline-flex items-center gap-1.5 text-[12px] uppercase tracking-[0.14em] text-[#D4BE98] hover:text-[#F8FAFC] transition-colors shrink-0"
                style={{ fontFamily: "'IBM Plex Mono', monospace" }}
              >
                <span>All Projects</span>
                <ArrowUpRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>
        </Reveal>

        {/* Featured Dominant Project */}
        {featured && (
          <Reveal>
            <Link
              to={`/work/${featured.id}`}
              className="group block rounded-2xl border border-white/[0.10] bg-white/[0.03] hover:bg-white/[0.05] hover:border-[#60A5FA]/40 transition-all duration-300 p-5 sm:p-7 lg:p-8 mb-6"
            >
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-center">
                <div className="lg:col-span-7">
                  <ProjectVisual project={featured} featured />
                </div>

                <div className="lg:col-span-5 flex flex-col justify-between">
                  <div>
                    <div className="flex items-center justify-between gap-3 mb-3">
                      <span
                        className="text-[11px] uppercase tracking-[0.18em] text-[#60A5FA]"
                        style={{ fontFamily: "'IBM Plex Mono', monospace" }}
                      >
                        {featured.number} · FEATURED SYSTEM
                      </span>
                      <ArrowUpRight className="w-4 h-4 text-[#D4BE98] transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                    </div>

                    <h3
                      className="m-0 text-[26px] sm:text-[32px] font-normal text-[#F8FAFC] tracking-[-0.02em] leading-[1.15]"
                      style={{ fontFamily: "'Fraunces', serif" }}
                    >
                      {featured.name}
                    </h3>

                    <p
                      className="mt-1.5 text-[12px] uppercase tracking-[0.14em] text-[#C4B5FD]"
                      style={{ fontFamily: "'IBM Plex Mono', monospace" }}
                    >
                      {featured.category}
                    </p>

                    <p
                      className="mt-4 text-[14px] sm:text-[14.5px] leading-[1.65] text-[#CBD5E1]"
                      style={{ fontFamily: "'Inter', sans-serif" }}
                    >
                      {featured.overview}
                    </p>
                  </div>

                  <div className="mt-5 pt-4 border-t border-white/[0.08] flex flex-wrap items-center justify-between gap-3">
                    <div className="flex flex-wrap gap-1.5">
                      {featured.stack.map((tech) => (
                        <span
                          key={tech}
                          className="px-2.5 py-1 rounded-md bg-white/[0.05] border border-white/[0.08] text-[10.5px] text-[#CBD5E1]"
                          style={{ fontFamily: "'IBM Plex Mono', monospace" }}
                        >
                          {tech}
                        </span>
                      ))}
                    </div>
                    <span
                      className="text-[11px] uppercase tracking-[0.14em] text-[#D4BE98] group-hover:text-[#F8FAFC] transition-colors"
                      style={{ fontFamily: "'IBM Plex Mono', monospace" }}
                    >
                      View Case Study →
                    </span>
                  </div>
                </div>
              </div>
            </Link>
          </Reveal>
        )}

        {/* Row 2: Asymmetric 2-Column Editorial Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 lg:gap-6 mb-5 lg:mb-6">
          {secondRow.map((project, idx) => (
            <Reveal
              key={project.id}
              delay={idx * 0.05}
              className={idx === 0 ? 'lg:col-span-7' : 'lg:col-span-5'}
            >
              <Link
                to={`/work/${project.id}`}
                className="group h-full flex flex-col justify-between rounded-2xl border border-white/[0.10] bg-white/[0.025] hover:bg-white/[0.045] hover:border-[#A78BFA]/40 transition-all duration-300 p-5 sm:p-6"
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
                  <h3
                    className="mt-1.5 mb-1.5 text-[21px] sm:text-[23px] font-normal text-[#F8FAFC] tracking-[-0.015em]"
                    style={{ fontFamily: "'Fraunces', serif" }}
                  >
                    {project.name}
                  </h3>
                  <p
                    className="m-0 text-[13.5px] leading-[1.58] text-[#94A3B8] line-clamp-2"
                    style={{ fontFamily: "'Inter', sans-serif" }}
                  >
                    {project.overview}
                  </p>
                </div>
              </Link>
            </Reveal>
          ))}
        </div>

        {/* Row 3: Balanced 3-Column Product Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 lg:gap-6">
          {thirdRow.map((project, idx) => (
            <Reveal key={project.id} delay={idx * 0.05}>
              <Link
                to={`/work/${project.id}`}
                className="group h-full flex flex-col justify-between rounded-2xl border border-white/[0.10] bg-white/[0.025] hover:bg-white/[0.045] hover:border-[#60A5FA]/40 transition-all duration-300 p-5"
              >
                <div>
                  <ProjectVisual project={project} />
                  <div className="mt-4 flex items-center justify-between gap-2">
                    <span
                      className="text-[10px] uppercase tracking-[0.16em] text-[#60A5FA]"
                      style={{ fontFamily: "'IBM Plex Mono', monospace" }}
                    >
                      {project.number} · {project.category}
                    </span>
                    <ArrowUpRight className="w-4 h-4 text-[#94A3B8] group-hover:text-[#F8FAFC] transition-all duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 shrink-0" />
                  </div>
                  <h3
                    className="mt-1.5 mb-1.5 text-[20px] font-normal text-[#F8FAFC] tracking-[-0.015em]"
                    style={{ fontFamily: "'Fraunces', serif" }}
                  >
                    {project.name}
                  </h3>
                  <p
                    className="m-0 text-[13px] leading-[1.55] text-[#94A3B8] line-clamp-2"
                    style={{ fontFamily: "'Inter', sans-serif" }}
                  >
                    {project.overview}
                  </p>
                </div>
              </Link>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
