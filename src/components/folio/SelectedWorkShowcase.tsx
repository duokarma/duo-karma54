import { Link } from 'react-router-dom';
import {
  FOLIO_PROJECTS,
  type FolioProject,
} from '@/components/landing/magazine/folio-projects';

/**
 * Local preview flag for the flagship TEN11 dashboard screenshot.
 * Do NOT deploy while false — add a dashboard screenshot with demo data at
 * `public/folio/ten11-dashboard.webp` (1920 × 1200 px, 16:10), then set this to `true`.
 */
const HAS_TEN11_DASHBOARD_SCREENSHOT = false;
const TEN11_DASHBOARD_SRC = '/folio/ten11-dashboard.webp';

const FLAGSHIP_ID = 'ten11';
const MEDIUM_IDS = ['al-sayab', 'wow-salon'] as const;

const KEEP_UPPER = new Set(['PWA', 'CRM', 'POS', 'OS', 'AI', 'UI', 'UX', 'ERP', 'QR', 'GST']);

function toSentenceCase(text: string): string {
  const words = text.split(/\s+/);
  return words
    .map((word, index) => {
      if (KEEP_UPPER.has(word.replace(/[^A-Z]/g, '')) && word === word.toUpperCase()) {
        return word;
      }
      if (word.includes('/')) {
        return word
          .split('/')
          .map((part) => part.toLowerCase())
          .join('/');
      }
      if (word.includes('-') && index > 0) {
        return word.toLowerCase();
      }
      if (word.includes('-') && index === 0) {
        const [first, ...rest] = word.split('-');
        return [first, ...rest.map((part) => part.toLowerCase())].join('-');
      }
      if (index === 0) return word;
      return word.toLowerCase();
    })
    .join(' ');
}

function getOneLineDescription(project: FolioProject): string {
  switch (project.id) {
    case 'ten11':
      return 'Salon administration system coordinating customers, staff schedules, product inventory, QR receipts, and daily branch finances.';
    case 'al-sayab':
      return 'Interactive WhatsApp concierge and 4-stage CRM workspace demonstrating lead qualification, brochures, and pipeline sync.';
    case 'wow-salon':
      return 'Luxury grooming website paired with a multi-branch console for appointments, service catalogs, GST billing, and client history.';
    default:
      return project.overview;
  }
}

interface ImageFrameProps {
  src: string;
  alt: string;
  width: number;
  height: number;
  aspectRatio: string;
}

function ProjectImageFrame({ src, alt, width, height, aspectRatio }: ImageFrameProps) {
  return (
    <div
      className="w-full overflow-hidden rounded-sm bg-[#E9ECEF]"
      style={{ aspectRatio }}
    >
      <img
        src={src}
        alt={alt}
        width={width}
        height={height}
        loading="lazy"
        decoding="async"
        className="w-full h-full object-contain object-top transition-transform duration-500 ease-out md:group-hover:scale-[1.025] motion-reduce:transition-none motion-reduce:md:group-hover:scale-100"
      />
    </div>
  );
}

export default function SelectedWorkShowcase() {
  const flagship = FOLIO_PROJECTS.find((p) => p.id === FLAGSHIP_ID);
  const mediumProjects = MEDIUM_IDS.map((id) => FOLIO_PROJECTS.find((p) => p.id === id)).filter(
    (p): p is FolioProject => Boolean(p)
  );
  const listProjects = FOLIO_PROJECTS.filter(
    (p) => p.id !== FLAGSHIP_ID && !MEDIUM_IDS.includes(p.id as (typeof MEDIUM_IDS)[number])
  );

  return (
    <section
      id="folio"
      aria-labelledby="selected-work-heading"
      className="relative z-[2] bg-[#F5F6F7] text-[#0C1626] px-4 py-14 md:px-8 md:py-20 lg:px-[5%] lg:py-28 overflow-x-clip"
      style={{ fontFamily: "'Inter', sans-serif" }}
    >
      <div className="max-w-[1160px] mx-auto text-left">
        {/* Section Heading — mobile-first 360px → 768px → 1024px+ */}
        <h2
          id="selected-work-heading"
          className="m-0 text-[1.875rem] md:text-[2.25rem] lg:text-[2.75rem] font-normal tracking-[-0.02em] leading-[1.15] text-[#0C1626]"
        >
          Selected work
        </h2>

        {/* 1. Flagship Project: TEN11 (full width at every breakpoint) */}
        {flagship && (
          <article className="mt-8 md:mt-12 lg:mt-14 group">
            {HAS_TEN11_DASHBOARD_SCREENSHOT ? (
              <ProjectImageFrame
                src={TEN11_DASHBOARD_SRC}
                alt="TEN11 salon administration dashboard preview with demo data"
                width={1920}
                height={1200}
                aspectRatio="16 / 10"
              />
            ) : (
              <div
                role="img"
                aria-label="Local preview placeholder for TEN11 dashboard screenshot with demo data"
                className="w-full min-h-[220px] aspect-[16/10] rounded-sm border border-dashed border-[#0C1626]/28 bg-[#ECEEF1] flex items-center justify-center px-5 py-6 md:px-8 text-left"
              >
                <div className="max-w-[540px]">
                  <p className="m-0 text-[16px] font-medium leading-[1.45] text-[#0C1626]">
                    Local preview placeholder — do not deploy
                  </p>
                  <p className="mt-2 mb-0 text-[16px] leading-[1.6] text-[#3B4554]">
                    Add the TEN11 dashboard screenshot with demo data (1920 × 1200 px, 16:10) at:
                  </p>
                  <p className="mt-1.5 mb-0 text-[14px] font-medium text-[#0C1626] break-words">
                    public/folio/ten11-dashboard.webp
                  </p>
                  <p className="mt-2 mb-0 text-[16px] leading-[1.55] text-[#3B4554]">
                    Then set <span className="font-medium text-[#0C1626]">HAS_TEN11_DASHBOARD_SCREENSHOT</span> to{' '}
                    <span className="font-medium text-[#0C1626]">true</span>.
                  </p>
                </div>
              </div>
            )}

            <div className="mt-5 md:mt-6 flex flex-col gap-2 max-w-[720px]">
              <div className="flex flex-wrap items-baseline gap-x-4 gap-y-1">
                <h3
                  className="m-0 text-[1.625rem] md:text-[1.875rem] lg:text-[2.125rem] font-normal tracking-[-0.02em] leading-[1.18] text-[#0C1626]"
                  style={{ fontFamily: "'Fraunces', serif" }}
                >
                  {flagship.name}
                </h3>
                <span className="text-[14px] leading-[1.4] text-[#46505F]">
                  {toSentenceCase(flagship.status)}
                </span>
              </div>
              <p className="m-0 text-[16px] leading-[1.62] text-[#2F3947]">
                {getOneLineDescription(flagship)}
              </p>
            </div>
          </article>
        )}

        {/* 2. Two Medium Projects — single column on 360px, side-by-side at 768px+ */}
        {mediumProjects.length > 0 && (
          <div className="mt-14 md:mt-16 lg:mt-20 grid grid-cols-1 md:grid-cols-2 md:items-start gap-12 md:gap-8 lg:gap-10">
            {mediumProjects.map((project) => {
              const isAlSayab = project.id === 'al-sayab';
              const src = isAlSayab ? '/folio/al-sayab-1.webp' : '/folio/wow-salon-1.webp';
              const dims = isAlSayab ? { w: 1280, h: 860 } : { w: 1262, h: 708 };
              const alt = isAlSayab
                ? 'AL SAYAB CONCIERGE interactive WhatsApp concierge and 4-stage CRM dashboard with demo data'
                : 'WOW SALON luxury grooming website homepage preview';

              return (
                <article key={project.id} className="group flex flex-col">
                  <ProjectImageFrame
                    src={src}
                    alt={alt}
                    width={dims.w}
                    height={dims.h}
                    aspectRatio={`${dims.w} / ${dims.h}`}
                  />

                  <div className="mt-4 md:mt-5 flex flex-col gap-2">
                    <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
                      <h3
                        className="m-0 text-[1.45rem] md:text-[1.55rem] lg:text-[1.75rem] font-normal tracking-[-0.015em] leading-[1.2] text-[#0C1626]"
                        style={{ fontFamily: "'Fraunces', serif" }}
                      >
                        {project.name}
                      </h3>
                      <span className="text-[14px] leading-[1.4] text-[#46505F]">
                        {toSentenceCase(project.status)}
                      </span>
                    </div>

                    <p className="m-0 text-[16px] leading-[1.6] text-[#2F3947]">
                      {getOneLineDescription(project)}
                    </p>

                    {project.demoUrl && (
                      <div className="mt-1">
                        <Link
                          to={project.demoUrl}
                          className="min-h-[44px] inline-flex items-center py-2 pr-3 text-[16px] font-medium text-[#8F713C] underline underline-offset-4 decoration-[#8F713C]/45 hover:decoration-[#8F713C] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8F713C] focus-visible:ring-offset-2 focus-visible:ring-offset-[#F5F6F7] rounded-sm transition-colors"
                        >
                          View interactive demo
                        </Link>
                      </div>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        )}

        {/* 3. All Projects List — stacked on mobile & tablet, 3-col only at 1024px+ */}
        {listProjects.length > 0 && (
          <div className="mt-14 md:mt-20 lg:mt-24">
            <h3 className="m-0 mb-5 text-[1.25rem] md:text-[1.375rem] font-medium tracking-[-0.01em] text-[#0C1626]">
              All projects
            </h3>

            <ul className="m-0 p-0 list-none border-t border-[#0C1626]/12">
              {listProjects.map((project) => (
                <li
                  key={project.id}
                  className="py-5 border-b border-[#0C1626]/12 flex flex-col gap-1 lg:grid lg:grid-cols-12 lg:gap-6 lg:items-baseline"
                >
                  <span
                    className="lg:col-span-4 text-[1.25rem] lg:text-[1.35rem] font-normal leading-[1.3] text-[#0C1626]"
                    style={{ fontFamily: "'Fraunces', serif" }}
                  >
                    {project.name}
                  </span>
                  <span className="lg:col-span-6 text-[16px] leading-[1.5] text-[#2F3947]">
                    {toSentenceCase(project.category)}
                  </span>
                  <span className="lg:col-span-2 lg:text-right text-[14px] leading-[1.4] text-[#46505F]">
                    {toSentenceCase(project.status)}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </section>
  );
}
