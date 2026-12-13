import { useRef, type MouseEvent } from 'react';
import { Link } from 'react-router-dom';
import { Eyebrow } from './ui/Eyebrow';
import { Reveal } from './ui/Reveal';

interface ProjectPreviewConfig {
  src: string;
  alt: string;
  label: string;
  domain: string;
  darkFrame?: boolean;
  objectPosition?: string;
}

function ProjectShowcaseFrame({ preview }: { preview: ProjectPreviewConfig }) {
  const isDark = preview.darkFrame;

  return (
    <div
      className={`w-full h-full flex flex-col rounded-xl overflow-hidden shadow-[0_10px_28px_-12px_rgba(24,23,21,0.22)] ${
        isDark
          ? 'bg-[#121315] border border-white/[0.12]'
          : 'bg-[#FAF8F4] border border-[#181715]/[0.1]'
      }`}
    >
      {/* Minimal Browser / App Window Chrome */}
      <div
        className={`px-2.5 py-1.5 flex items-center justify-between gap-2 shrink-0 border-b ${
          isDark
            ? 'bg-[#17181B] border-white/[0.08]'
            : 'bg-white/90 border-[#181715]/[0.07]'
        }`}
      >
        <div className="flex items-center gap-1" aria-hidden="true">
          <span
            className={`w-1.5 h-1.5 rounded-full ${
              isDark ? 'bg-white/25' : 'bg-[#181715]/25'
            }`}
          />
          <span
            className={`w-1.5 h-1.5 rounded-full ${
              isDark ? 'bg-white/15' : 'bg-[#181715]/15'
            }`}
          />
          <span
            className={`w-1.5 h-1.5 rounded-full ${
              isDark ? 'bg-white/15' : 'bg-[#181715]/15'
            }`}
          />
        </div>

        <span
          className={`px-2 py-0.5 rounded text-[7.5px] tracking-wide truncate ${
            isDark
              ? 'bg-white/[0.06] text-[#D8D3C8] border border-white/[0.08]'
              : 'bg-[#FAF8F4] text-[#4B4A46] border border-[#181715]/[0.07]'
          }`}
          style={{ fontFamily: "'IBM Plex Mono', monospace" }}
        >
          {preview.domain}
        </span>

        <span
          className={`text-[7px] uppercase tracking-[0.14em] shrink-0 ${
            isDark ? 'text-[#D4BE98]' : 'text-[#8C6F47]'
          }`}
          style={{ fontFamily: "'IBM Plex Mono', monospace" }}
        >
          {preview.label}
        </span>
      </div>

      {/* Real Project Screenshot */}
      <div className="relative flex-1 min-h-0 overflow-hidden flex items-center justify-center">
        <img
          src={preview.src}
          alt={preview.alt}
          loading="lazy"
          draggable={false}
          className="dk-preview-img w-full h-full object-cover select-none"
          style={{ objectPosition: preview.objectPosition ?? 'center top' }}
        />
      </div>
    </div>
  );
}

interface EngineeringCapability {
  id: string;
  number: string;
  title: string;
  description: string;
  href: string;
  spanClass: string;
  wideLayout?: boolean;
  glassVariant: 'clear' | 'cool' | 'frosted' | 'featured';
  preview: ProjectPreviewConfig;
}

const CAPABILITIES: EngineeringCapability[] = [
  {
    id: 'business-websites',
    number: '01',
    title: 'BUSINESS WEBSITES',
    description:
      'Professional digital experiences designed to showcase businesses, attract customers and generate enquiries.',
    href: '/services/custom-software',
    spanClass: 'md:col-span-7',
    wideLayout: true,
    glassVariant: 'clear',
    preview: {
      src: '/folio/hakimi-showcase.jpg',
      alt: 'Evan-e-Hakimi and Qadri Hall hospitality website built by DuoKarma',
      label: 'Live Site',
      domain: 'evanehakimi.in',
      darkFrame: true,
      objectPosition: 'center center',
    },
  },
  {
    id: 'admin-dashboards',
    number: '02',
    title: 'ADMIN DASHBOARDS',
    description:
      'Centralized management platforms for customers, employees, bookings, inventory, payments and daily operations.',
    href: '/services/admin-dashboards',
    spanClass: 'md:col-span-5',
    glassVariant: 'cool',
    preview: {
      src: '/folio/ten11-admin-showcase.jpg',
      alt: 'TEN11 Salon administration dashboard built by DuoKarma',
      label: 'Admin OS',
      domain: 'ten11.duokarma.in',
      darkFrame: true,
      objectPosition: 'center top',
    },
  },
  {
    id: 'erp-crm-systems',
    number: '03',
    title: 'ERP & CRM SYSTEMS',
    description:
      'Connected business platforms for sales, customer relationships, finance, operations and reporting.',
    href: '/services/erp-crm-systems',
    spanClass: 'md:col-span-5',
    glassVariant: 'frosted',
    preview: {
      src: '/folio/alvoun-erp-showcase.jpg',
      alt: 'ALVOUN ERP and distribution management system built by DuoKarma',
      label: 'ERP Suite',
      domain: 'alvoun.vercel.app',
      darkFrame: false,
      objectPosition: 'center top',
    },
  },
  {
    id: 'automation-custom-software',
    number: '04',
    title: 'AUTOMATION & CUSTOM SOFTWARE',
    description:
      'Custom workflows, integrations and software engineered around specific business requirements.',
    href: '/services/ai-automation',
    spanClass: 'md:col-span-7',
    wideLayout: true,
    glassVariant: 'featured',
    preview: {
      src: '/folio/levelup-ops-showcase.jpg',
      alt: 'LEVEL UP custom club operations and automated billing software built by DuoKarma',
      label: 'Operations',
      domain: 'levelup.duokarma.in',
      darkFrame: true,
      objectPosition: 'center top',
    },
  },
];

function CapabilityCard({
  capability,
  index,
}: {
  capability: EngineeringCapability;
  index: number;
}) {
  const cardRef = useRef<HTMLDivElement>(null);

  const handleMouseMove = (e: MouseEvent<HTMLDivElement>) => {
    const el = cardRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    el.style.setProperty('--mx', `${x}px`);
    el.style.setProperty('--my', `${y}px`);
    // Subtle 3D tilt (±1.4deg max) for tactile Apple-style glass depth
    const rx = ((y / rect.height) - 0.5) * -2.8;
    const ry = ((x / rect.width) - 0.5) * 2.8;
    el.style.setProperty('--rx', `${rx.toFixed(2)}deg`);
    el.style.setProperty('--ry', `${ry.toFixed(2)}deg`);
  };

  const handleMouseLeave = () => {
    const el = cardRef.current;
    if (!el) return;
    el.style.setProperty('--rx', '0deg');
    el.style.setProperty('--ry', '0deg');
  };

  const variantClass = `dk-glass-card--${capability.glassVariant}`;

  return (
    <Reveal delay={index * 0.07} className={`${capability.spanClass} h-full`}>
      <div
        ref={cardRef}
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
        className={`dk-glass-card ${variantClass} group relative h-full rounded-[26px] p-5 sm:p-7 lg:p-9 overflow-hidden`}
      >
        {/* Top specular glass rim highlight */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-10 top-0 h-px opacity-75 transition-opacity duration-500 group-hover:opacity-100"
          style={{
            background:
              capability.glassVariant === 'featured'
                ? 'linear-gradient(90deg, transparent 0%, rgba(163, 132, 87, 0.55) 50%, transparent 100%)'
                : 'linear-gradient(90deg, transparent 0%, rgba(255, 255, 255, 0.95) 50%, transparent 100%)',
          }}
        />

        {/* Cursor-tracking glass light reflection */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 rounded-[26px] opacity-0 transition-opacity duration-500 group-hover:opacity-100"
          style={{
            background:
              'radial-gradient(400px circle at var(--mx, 50%) var(--my, 15%), rgba(255, 255, 255, 0.58), rgba(163, 132, 87, 0.055) 42%, transparent 72%)',
          }}
        />

        {/* Subtle diagonal glass sheen sweep on hover */}
        <div
          aria-hidden="true"
          className="dk-glass-sheen pointer-events-none absolute inset-0 rounded-[26px]"
        />

        {capability.wideLayout ? (
          <div className="relative z-10 h-full grid grid-cols-1 lg:grid-cols-12 gap-7 items-center">
            <div className="lg:col-span-5 flex flex-col justify-between h-full">
              <div className="flex items-center gap-3.5 mb-5">
                <span
                  className="inline-flex items-center justify-center px-2.5 py-0.5 rounded-full bg-[#8C6F47]/[0.08] border border-[#8C6F47]/[0.22] text-[#7A5E39] text-[11px] font-semibold tracking-[0.14em]"
                  style={{ fontFamily: "'IBM Plex Mono', monospace" }}
                >
                  {capability.number}
                </span>
                <span className="h-px flex-1 bg-gradient-to-r from-[#8C6F47]/20 via-[#181715]/[0.08] to-transparent" />
              </div>

              <div>
                <h3
                  className="mb-2.5 text-[18px] sm:text-[19px] font-semibold tracking-[-0.02em] text-[#181715]"
                  style={{ fontFamily: "'Inter', sans-serif" }}
                >
                  {capability.title}
                </h3>
                <p
                  className="m-0 text-[14.5px] leading-[1.68] text-[#4B4A46]"
                  style={{ fontFamily: "'Inter', sans-serif" }}
                >
                  {capability.description}
                </p>
                <Link
                  to={capability.href}
                  className="mt-3.5 inline-flex items-center gap-1.5 text-[12px] uppercase tracking-[0.14em] text-[#7A5E39] hover:text-[#181715] font-medium transition-colors"
                  style={{ fontFamily: "'IBM Plex Mono', monospace" }}
                >
                  <span>Explore service →</span>
                </Link>
              </div>
            </div>

            <div className="dk-glass-well lg:col-span-7 relative rounded-[18px] p-2 aspect-[16/9] flex items-center justify-center overflow-hidden">
              <div className="relative z-10 w-full h-full">
                <ProjectShowcaseFrame preview={capability.preview} />
              </div>
            </div>
          </div>
        ) : (
          <div className="relative z-10 h-full flex flex-col justify-between gap-6">
            <div>
              <div className="flex items-center gap-3.5 mb-5">
                <span
                  className="inline-flex items-center justify-center px-2.5 py-0.5 rounded-full bg-[#8C6F47]/[0.08] border border-[#8C6F47]/[0.22] text-[#7A5E39] text-[11px] font-semibold tracking-[0.14em]"
                  style={{ fontFamily: "'IBM Plex Mono', monospace" }}
                >
                  {capability.number}
                </span>
                <span className="h-px flex-1 bg-gradient-to-r from-[#8C6F47]/20 via-[#181715]/[0.08] to-transparent" />
              </div>

              <div className="dk-glass-well relative rounded-[18px] p-2 aspect-[16/9] flex items-center justify-center overflow-hidden">
                <div className="relative z-10 w-full h-full">
                  <ProjectShowcaseFrame preview={capability.preview} />
                </div>
              </div>
            </div>

            <div>
              <h3
                className="mb-2 text-[17.5px] font-semibold tracking-[-0.02em] text-[#181715]"
                style={{ fontFamily: "'Inter', sans-serif" }}
              >
                {capability.title}
              </h3>
              <p
                className="m-0 text-[14px] sm:text-[14.5px] leading-[1.68] text-[#4B4A46]"
                style={{ fontFamily: "'Inter', sans-serif" }}
              >
                {capability.description}
              </p>
              <Link
                to={capability.href}
                className="mt-3 inline-flex items-center gap-1.5 text-[12px] uppercase tracking-[0.14em] text-[#7A5E39] hover:text-[#181715] font-medium transition-colors"
                style={{ fontFamily: "'IBM Plex Mono', monospace" }}
              >
                <span>Explore service →</span>
              </Link>
            </div>
          </div>
        )}
      </div>
    </Reveal>
  );
}

export function Stats() {
  return (
    <section
      id="services"
      aria-labelledby="capabilities-heading"
      className="relative overflow-hidden px-[5%] py-24 sm:py-32 lg:py-36 border-b border-[#E7E4DC]"
      style={{
        background: 'linear-gradient(180deg, #FAF8F4 0%, #F4F1EA 100%)',
      }}
    >
      {/* Scoped glassmorphism styles for What We Engineer only */}
      <style>{`
        .dk-glass-card {
          --rx: 0deg;
          --ry: 0deg;
          -webkit-backdrop-filter: blur(24px) saturate(150%);
          backdrop-filter: blur(24px) saturate(150%);
          border: 1px solid rgba(255, 255, 255, 0.84);
          box-shadow:
            0 14px 34px -16px rgba(24, 23, 21, 0.08),
            0 4px 12px -4px rgba(140, 111, 71, 0.05),
            0 0 0 1px rgba(24, 23, 21, 0.045),
            inset 0 1px 0 rgba(255, 255, 255, 0.94),
            inset 0 -1px 0 rgba(140, 111, 71, 0.05);
          transform: perspective(1200px) rotateX(var(--rx)) rotateY(var(--ry)) translateY(0px);
          transition:
            transform 480ms cubic-bezier(0.22, 1, 0.36, 1),
            background 420ms ease,
            border-color 420ms ease,
            box-shadow 480ms cubic-bezier(0.22, 1, 0.36, 1);
          will-change: transform;
        }

        .dk-glass-card--clear {
          background: linear-gradient(145deg, rgba(255, 255, 255, 0.72) 0%, rgba(250, 248, 244, 0.52) 100%);
        }

        .dk-glass-card--cool {
          -webkit-backdrop-filter: blur(26px) saturate(155%);
          backdrop-filter: blur(26px) saturate(155%);
          background: linear-gradient(150deg, rgba(255, 255, 255, 0.68) 0%, rgba(245, 242, 235, 0.5) 100%);
        }

        .dk-glass-card--frosted {
          -webkit-backdrop-filter: blur(22px) saturate(145%);
          backdrop-filter: blur(22px) saturate(145%);
          background: linear-gradient(145deg, rgba(255, 255, 255, 0.66) 0%, rgba(248, 245, 239, 0.48) 100%);
        }

        .dk-glass-card--featured {
          -webkit-backdrop-filter: blur(28px) saturate(160%);
          backdrop-filter: blur(28px) saturate(160%);
          background: linear-gradient(135deg, rgba(255, 255, 255, 0.76) 0%, rgba(247, 242, 233, 0.54) 100%);
        }

        .dk-glass-sheen {
          background: linear-gradient(
            115deg,
            transparent 22%,
            rgba(255, 255, 255, 0.36) 46%,
            rgba(163, 132, 87, 0.06) 52%,
            transparent 74%
          );
          transform: translateX(-115%);
          opacity: 0;
          transition:
            transform 900ms cubic-bezier(0.22, 1, 0.36, 1),
            opacity 420ms ease;
        }

        .dk-preview-img {
          transition: transform 680ms cubic-bezier(0.22, 1, 0.36, 1);
          will-change: transform;
        }

        @media (hover: hover) and (pointer: fine) {
          .dk-glass-card:hover {
            transform: perspective(1200px) rotateX(var(--rx)) rotateY(var(--ry)) translateY(-4px);
            border-color: rgba(255, 255, 255, 0.98);
            box-shadow:
              0 26px 52px -20px rgba(24, 23, 21, 0.13),
              0 10px 24px -10px rgba(140, 111, 71, 0.14),
              0 0 0 1px rgba(140, 111, 71, 0.22),
              inset 0 1px 0 rgba(255, 255, 255, 1),
              inset 0 -1px 0 rgba(140, 111, 71, 0.08);
          }

          .dk-glass-card:hover .dk-glass-sheen {
            transform: translateX(115%);
            opacity: 1;
          }

          .dk-glass-card:hover .dk-preview-img {
            transform: scale(1.032);
          }
        }

        .dk-glass-card--clear:hover {
          background: linear-gradient(145deg, rgba(255, 255, 255, 0.82) 0%, rgba(252, 250, 246, 0.66) 100%);
        }

        .dk-glass-card--cool:hover {
          background: linear-gradient(150deg, rgba(255, 255, 255, 0.8) 0%, rgba(247, 244, 237, 0.64) 100%);
        }

        .dk-glass-card--frosted:hover {
          background: linear-gradient(145deg, rgba(255, 255, 255, 0.78) 0%, rgba(250, 247, 241, 0.62) 100%);
        }

        .dk-glass-card--featured:hover {
          background: linear-gradient(135deg, rgba(255, 255, 255, 0.86) 0%, rgba(249, 244, 235, 0.68) 100%);
        }

        .dk-glass-well {
          background: linear-gradient(155deg, rgba(255, 255, 255, 0.56) 0%, rgba(243, 239, 230, 0.36) 100%);
          border: 1px solid rgba(255, 255, 255, 0.82);
          box-shadow:
            inset 0 1px 1px rgba(255, 255, 255, 0.92),
            0 4px 14px -6px rgba(24, 23, 21, 0.06);
        }

        @supports not ((backdrop-filter: blur(1px)) or (-webkit-backdrop-filter: blur(1px))) {
          .dk-glass-card {
            background: rgba(255, 255, 255, 0.94);
            border: 1px solid rgba(24, 23, 21, 0.08);
          }
          .dk-glass-card:hover {
            background: rgba(255, 255, 255, 0.98);
            border-color: rgba(140, 111, 71, 0.24);
          }
          .dk-glass-well {
            background: rgba(249, 248, 244, 0.94);
            border: 1px solid rgba(24, 23, 21, 0.06);
          }
        }

        @media (prefers-reduced-motion: reduce) {
          .dk-glass-card,
          .dk-glass-sheen,
          .dk-preview-img {
            transition: none !important;
          }
          .dk-glass-card,
          .dk-glass-card:hover {
            transform: none !important;
          }
          .dk-glass-card:hover .dk-preview-img {
            transform: none !important;
          }
          .dk-glass-sheen {
            display: none;
          }
        }
      `}</style>

      {/* Subtle warm champagne & ivory ambient light pools behind the frosted glass bento cards */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
        <div
          className="absolute -top-24 left-[4%] w-[560px] h-[560px] rounded-full"
          style={{
            background:
              'radial-gradient(circle, rgba(163, 132, 87, 0.095) 0%, rgba(212, 190, 152, 0.04) 44%, transparent 72%)',
          }}
        />
        <div
          className="absolute top-[22%] right-[-4%] w-[520px] h-[520px] rounded-full"
          style={{
            background:
              'radial-gradient(circle, rgba(140, 111, 71, 0.085) 0%, rgba(212, 190, 152, 0.035) 46%, transparent 72%)',
          }}
        />
        <div
          className="absolute -bottom-28 left-[34%] w-[620px] h-[500px] rounded-full"
          style={{
            background:
              'radial-gradient(circle, rgba(163, 132, 87, 0.075) 0%, rgba(226, 212, 186, 0.035) 45%, transparent 72%)',
          }}
        />
      </div>

      <div className="relative z-10 mx-auto max-w-[1200px]">
        <Reveal>
          <div className="mb-14 sm:mb-16 grid grid-cols-1 lg:grid-cols-12 gap-6 items-end">
            <div className="lg:col-span-7">
              <Eyebrow accentColor="#8C6F47">WHAT WE ENGINEER</Eyebrow>
              <h2
                id="capabilities-heading"
                className="m-0 font-semibold tracking-[-0.03em] text-[#181715]"
                style={{
                  fontFamily: "'Inter', sans-serif",
                  fontSize: 'clamp(28px, 3.8vw, 46px)',
                  lineHeight: 1.12,
                }}
              >
                More than websites.{' '}
                <span className="text-[#7A5E39]">Complete business solutions.</span>
              </h2>
            </div>

            <div className="lg:col-span-5">
              <p
                className="m-0 text-[15px] sm:text-[16px] leading-[1.68] text-[#4B4A46]"
                style={{ fontFamily: "'Inter', sans-serif" }}
              >
                From customer-facing digital experiences to powerful business management
                platforms, we build technology around the way businesses operate.
              </p>
            </div>
          </div>
        </Reveal>

        <div className="grid grid-cols-1 gap-5 md:gap-6 lg:gap-7 md:grid-cols-12 items-stretch">
          {CAPABILITIES.map((capability, index) => (
            <CapabilityCard
              key={capability.id}
              capability={capability}
              index={index}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
