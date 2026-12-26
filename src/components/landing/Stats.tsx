import { useEffect, useState } from 'react';
import { Reveal } from './ui/Reveal';

interface LedgerService {
  number: string;
  category: string;
  title: string;
  summary: string;
}

const LEDGER_SERVICES: LedgerService[] = [
  {
    number: '01',
    category: 'CORE OPERATIONS',
    title: 'Custom Business Software',
    summary:
      'Replace messy spreadsheets with one unified system built around your daily workflows.',
  },
  {
    number: '02',
    category: 'WEB PLATFORMS',
    title: 'Websites & Customer Portals',
    summary:
      'Fast, reliable web apps and client portals where customers can book, track, and pay online.',
  },
  {
    number: '03',
    category: 'MOBILE EXPERIENCE',
    title: 'Mobile Apps for Teams & Customers',
    summary:
      'Dependable iOS & Android apps for field teams on-site and customers on the go.',
  },
  {
    number: '04',
    category: 'AUTOMATION & AI',
    title: 'Automated Workflows & AI Tools',
    summary:
      'Connect your tools and automate repetitive admin work so your team focuses on growth.',
  },
  {
    number: '05',
    category: 'INFRASTRUCTURE',
    title: 'Reliable Systems & Integrations',
    summary:
      'Unify your CRM, billing, and inventory so data syncs automatically with zero manual re-entry.',
  },
  {
    number: '06',
    category: 'DESIGN & GROWTH',
    title: 'UI/UX Design & Performance',
    summary:
      'Clean, easy-to-use interfaces engineered to load fast and convert visitors into clients.',
  },
];

const FRACTAL_GRAIN_BG = `url("data:image/svg+xml,%3Csvg viewBox='0 0 240 240' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.82' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E")`;

const SERVICES_STYLES = `
.dk-services {
  --svc-bg: linear-gradient(180deg, #0A0B0E 0%, #111318 100%);
  --svc-glow: radial-gradient(ellipse 62% 54% at 50% 42%, rgba(200, 169, 110, 0.10) 0%, transparent 72%);
  --svc-vignette: radial-gradient(ellipse 84% 78% at 50% 50%, transparent 52%, rgba(5, 6, 9, 0.52) 100%);
  --svc-heading: #F5F4F0;
  --svc-body: #D2D0CA;
  --svc-body-muted: #A1A1AA;
  --svc-meta: #C8A96E;
  --svc-title: #ECEAE4;
  --svc-divider: rgba(200, 169, 110, 0.18);
  --svc-divider-active: #C8A96E;
  --svc-section-border: rgba(200, 169, 110, 0.16);
  --svc-blend-bottom: linear-gradient(180deg, rgba(17, 17, 15, 0) 0%, rgba(17, 17, 15, 0.42) 45%, rgba(17, 17, 15, 0.88) 78%, #11110F 100%);
  --svc-grain: 0.022;
  background: var(--svc-bg);
  color: var(--svc-heading);
}

.dk-services[data-theme="light"] {
  --svc-bg: linear-gradient(180deg, #F5F3EE 0%, #EAE6DD 100%);
  --svc-glow: radial-gradient(ellipse 62% 54% at 50% 42%, rgba(204, 174, 118, 0.14) 0%, transparent 72%);
  --svc-vignette: transparent;
  --svc-heading: #111113;
  --svc-body: #343330;
  --svc-body-muted: #52504A;
  --svc-meta: #7B6237;
  --svc-title: #171614;
  --svc-divider: rgba(155, 126, 72, 0.24);
  --svc-divider-active: #B5945B;
  --svc-section-border: rgba(155, 126, 72, 0.18);
  --svc-blend-bottom: transparent;
  --svc-grain: 0.02;
}

.dk-svc-row {
  position: relative;
  border-bottom: 1px solid var(--svc-divider);
}

.dk-svc-rule {
  position: absolute;
  left: 0;
  bottom: -1px;
  height: 1.5px;
  width: 48%;
  background-color: var(--svc-divider-active);
  transform: scaleX(0);
  transform-origin: left center;
  transition: transform 360ms cubic-bezier(0.22, 1, 0.36, 1), opacity 280ms ease;
  opacity: 0;
}

.dk-svc-row:hover .dk-svc-rule,
.dk-svc-row:focus-within .dk-svc-rule {
  transform: scaleX(1);
  opacity: 1;
}

.dk-svc-row-title {
  color: var(--svc-title);
  opacity: 0.88;
  transition: opacity 240ms ease, color 240ms ease;
}

.dk-svc-row-summary {
  color: var(--svc-body-muted);
  opacity: 0.90;
  transition: opacity 240ms ease, color 240ms ease;
}

.dk-svc-row-meta {
  color: var(--svc-meta);
  opacity: 0.86;
  transition: opacity 240ms ease;
}

.dk-svc-row:hover .dk-svc-row-title,
.dk-svc-row:focus-within .dk-svc-row-title {
  color: var(--svc-heading);
  opacity: 1;
}

.dk-svc-row:hover .dk-svc-row-summary,
.dk-svc-row:focus-within .dk-svc-row-summary {
  color: var(--svc-body);
  opacity: 1;
}

.dk-svc-row:hover .dk-svc-row-meta,
.dk-svc-row:focus-within .dk-svc-row-meta {
  opacity: 1;
}
`;

export function Stats() {
  const [theme, setTheme] = useState<'light' | 'dark'>('dark');

  useEffect(() => {
    const syncTheme = (e: Event) => {
      const next = (e as CustomEvent<'light' | 'dark'>).detail;
      if (next === 'light' || next === 'dark') {
        setTheme(next);
      }
    };
    window.addEventListener('dk-editorial-theme', syncTheme);
    return () => window.removeEventListener('dk-editorial-theme', syncTheme);
  }, []);

  return (
    <section
      id="services"
      aria-labelledby="services-heading"
      data-theme={theme}
      className="dk-services relative z-[2] -mt-px overflow-x-clip px-[5%] sm:px-[6%] lg:px-[7%] py-16 sm:py-24 lg:py-28"
    >
      <style>{SERVICES_STYLES}</style>

      {/* Soft cream-gold / bronze-champagne ambient radial illumination */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{ background: 'var(--svc-glow)' }}
      />

      {/* Delicate edge vignette (active in dark mode) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{ background: 'var(--svc-vignette)' }}
      />

      {/* Fine matte paper grain overlay (desktop only to avoid mobile SVG noise rasterization) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 hidden md:block"
        style={{
          backgroundImage: FRACTAL_GRAIN_BG,
          backgroundRepeat: 'repeat',
          backgroundSize: '200px 200px',
          opacity: 'var(--svc-grain)',
        }}
      />

      {/* Seamless bottom blend into the What We Build section (#11110F) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-28 sm:h-36 md:h-44 z-[5]"
        style={{ background: 'var(--svc-blend-bottom)' }}
      />

      <div className="relative z-10 mx-auto max-w-[1260px]">
        {/* Section Header: 2-Column Split Matching Editorial Layout */}
        <Reveal>
          <div className="mb-12 sm:mb-16 grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-12 items-center">
            <div className="lg:col-span-7">
              <div
                className="flex items-center gap-2.5 text-[11px] sm:text-[11.5px] uppercase tracking-[0.2em] mb-4"
                style={{
                  color: 'var(--svc-meta)',
                  fontFamily: "'JetBrains Mono', 'IBM Plex Mono', monospace",
                }}
              >
                <span aria-hidden="true">—</span>
                <span>HOW WE HELP YOUR BUSINESS</span>
              </div>

              <h2
                id="services-heading"
                className="m-0 font-normal tracking-[-0.025em]"
                style={{
                  color: 'var(--svc-heading)',
                  fontFamily: "'Cormorant Garamond', 'Fraunces', serif",
                  fontSize: 'clamp(2.35rem, 4.6vw, 3.85rem)',
                  lineHeight: 1.04,
                }}
              >
                Software built to make your
                <br className="hidden sm:block" /> business run{' '}
                <span className="italic">smoother.</span>
              </h2>
            </div>

            <div className="lg:col-span-5 lg:pt-8">
              <p
                className="m-0 text-[15px] sm:text-[16px] leading-[1.6] max-w-[420px]"
                style={{
                  color: 'var(--svc-body)',
                  fontFamily: "'Inter', sans-serif",
                }}
              >
                We build custom software, web platforms, and mobile apps that save your team hours of manual work every single day.
              </p>
            </div>
          </div>
        </Reveal>

        {/* Purely Typographic Services Rows (01–06) with Ultra-Thin Brass Hairlines */}
        <div
          className="border-t"
          style={{ borderColor: 'var(--svc-divider)' }}
        >
          {LEDGER_SERVICES.map((service) => (
            <div
              key={service.number}
              className="dk-svc-row py-6 sm:py-7 lg:py-[30px]"
            >
              <div className="grid grid-cols-1 md:grid-cols-12 gap-2.5 md:gap-6 items-baseline">
                {/* Index & Category */}
                <div
                  className="dk-svc-row-meta md:col-span-3 text-[11px] sm:text-[11.5px] uppercase tracking-[0.16em]"
                  style={{ fontFamily: "'JetBrains Mono', 'IBM Plex Mono', monospace" }}
                >
                  {service.number} / {service.category}
                </div>

                {/* Editorial Serif Title */}
                <h3
                  className="dk-svc-row-title md:col-span-4 m-0 font-normal tracking-[-0.01em]"
                  style={{
                    fontFamily: "'Cormorant Garamond', 'Fraunces', serif",
                    fontSize: 'clamp(1.35rem, 1.9vw, 1.65rem)',
                    lineHeight: 1.22,
                  }}
                >
                  {service.title}
                </h3>

                {/* Plain-English Description */}
                <p
                  className="dk-svc-row-summary md:col-span-5 m-0 text-[14px] sm:text-[15px] leading-[1.56]"
                  style={{ fontFamily: "'Inter', sans-serif" }}
                >
                  {service.summary}
                </p>
              </div>

              {/* 1px Brass Hairline Highlight Beneath Row on Hover */}
              <span aria-hidden="true" className="dk-svc-rule pointer-events-none" />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
