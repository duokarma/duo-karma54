import { useRef, type MouseEvent } from 'react';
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
          className="w-full h-full object-cover select-none"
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
    el.style.setProperty('--mx', `${e.clientX - rect.left}px`);
    el.style.setProperty('--my', `${e.clientY - rect.top}px`);
  };

  const variantClass = `dk-glass-card--${capability.glassVariant}`;

  return (
    <Reveal delay={index * 0.07} className={`${capability.spanClass} h-full`}>
      <div
        ref={cardRef}
        onMouseMove={handleMouseMove}
        className={`dk-glass-card ${variantClass} group relative h-full rounded-[24px] p-5 sm:p-7 lg:p-9 overflow-hidden`}
      >
        {/* Specular top rim highlight for featured glass card */}
        {capability.glassVariant === 'featured' && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-8 top-0 h-[1.5px] opacity-70 transition-opacity duration-500 group-hover:opacity-100"
            style={{
              background:
                'linear-gradient(90deg, transparent 0%, rgba(37, 99, 235, 0.42) 50%, transparent 100%)',
            }}
          />
        )}

        {/* Subtle increase in glass clarity + cursor specular sheen on hover */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 rounded-[24px] opacity-0 transition-opacity duration-500 group-hover:opacity-100"
          style={{
            background:
              'radial-gradient(360px circle at var(--mx, 50%) var(--my, 0%), rgba(255, 255, 255, 0.52), rgba(37, 99, 235, 0.025) 45%, transparent 72%)',
          }}
        />

        {capability.wideLayout ? (
          <div className="relative z-10 h-full grid grid-cols-1 lg:grid-cols-12 gap-7 items-center">
            <div className="lg:col-span-5 flex flex-col justify-between h-full">
              <div className="flex items-center gap-3.5 mb-5">
                <span
                  className="inline-flex items-center justify-center px-2.5 py-0.5 rounded-full bg-[#2563EB]/[0.07] border border-[#2563EB]/[0.15] text-[#1D4ED8] text-[11px] font-semibold tracking-[0.14em]"
                  style={{ fontFamily: "'IBM Plex Mono', monospace" }}
                >
                  {capability.number}
                </span>
                <span className="h-px flex-1 bg-[#181715]/[0.08]" />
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
              </div>
            </div>

            <div className="dk-glass-well lg:col-span-7 relative rounded-2xl p-2 aspect-[16/9] flex items-center justify-center overflow-hidden">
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
                  className="inline-flex items-center justify-center px-2.5 py-0.5 rounded-full bg-[#2563EB]/[0.07] border border-[#2563EB]/[0.15] text-[#1D4ED8] text-[11px] font-semibold tracking-[0.14em]"
                  style={{ fontFamily: "'IBM Plex Mono', monospace" }}
                >
                  {capability.number}
                </span>
                <span className="h-px flex-1 bg-[#181715]/[0.08]" />
              </div>

              <div className="dk-glass-well relative rounded-2xl p-2 aspect-[16/9] flex items-center justify-center overflow-hidden">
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
        background: 'linear-gradient(180deg, #FAF9F6 0%, #F6F5F1 100%)',
      }}
    >
      {/* Scoped glassmorphism styles for What We Engineer only */}
      <style>{`
        .dk-glass-card {
          -webkit-backdrop-filter: blur(24px) saturate(165%);
          backdrop-filter: blur(24px) saturate(165%);
          border: 1px solid rgba(255, 255, 255, 0.82);
          box-shadow:
            0 12px 32px -14px rgba(24, 23, 21, 0.08),
            0 2px 8px -2px rgba(24, 23, 21, 0.03),
            0 0 0 1px rgba(24, 23, 21, 0.04),
            inset 0 1px 0 rgba(255, 255, 255, 0.92);
          transition:
            transform 420ms cubic-bezier(0.22, 1, 0.36, 1),
            background 420ms ease,
            border-color 420ms ease,
            box-shadow 420ms cubic-bezier(0.22, 1, 0.36, 1);
        }

        .dk-glass-card--clear {
          background: linear-gradient(145deg, rgba(255, 255, 255, 0.72) 0%, rgba(255, 255, 255, 0.56) 100%);
        }

        .dk-glass-card--cool {
          -webkit-backdrop-filter: blur(26px) saturate(175%);
          backdrop-filter: blur(26px) saturate(175%);
          background: linear-gradient(150deg, rgba(255, 255, 255, 0.68) 0%, rgba(239, 246, 255, 0.46) 100%);
        }

        .dk-glass-card--frosted {
          -webkit-backdrop-filter: blur(22px) saturate(160%);
          backdrop-filter: blur(22px) saturate(160%);
          background: linear-gradient(145deg, rgba(255, 255, 255, 0.64) 0%, rgba(250, 250, 249, 0.5) 100%);
        }

        .dk-glass-card--featured {
          -webkit-backdrop-filter: blur(28px) saturate(180%);
          backdrop-filter: blur(28px) saturate(180%);
          background: linear-gradient(135deg, rgba(255, 255, 255, 0.78) 0%, rgba(245, 249, 255, 0.56) 100%);
        }

        .dk-glass-card:hover {
          transform: translateY(-3px);
          border-color: rgba(255, 255, 255, 0.98);
          box-shadow:
            0 22px 46px -18px rgba(24, 23, 21, 0.11),
            0 8px 20px -10px rgba(37, 99, 235, 0.1),
            0 0 0 1px rgba(37, 99, 235, 0.14),
            inset 0 1px 0 rgba(255, 255, 255, 1);
        }

        .dk-glass-card--clear:hover {
          background: linear-gradient(145deg, rgba(255, 255, 255, 0.84) 0%, rgba(255, 255, 255, 0.68) 100%);
        }

        .dk-glass-card--cool:hover {
          background: linear-gradient(150deg, rgba(255, 255, 255, 0.8) 0%, rgba(239, 246, 255, 0.6) 100%);
        }

        .dk-glass-card--frosted:hover {
          background: linear-gradient(145deg, rgba(255, 255, 255, 0.78) 0%, rgba(252, 252, 251, 0.64) 100%);
        }

        .dk-glass-card--featured:hover {
          background: linear-gradient(135deg, rgba(255, 255, 255, 0.88) 0%, rgba(246, 250, 255, 0.7) 100%);
        }

        .dk-glass-well {
          background: linear-gradient(155deg, rgba(255, 255, 255, 0.55) 0%, rgba(247, 249, 253, 0.34) 100%);
          border: 1px solid rgba(255, 255, 255, 0.78);
          box-shadow:
            inset 0 1px 1px rgba(255, 255, 255, 0.9),
            0 2px 10px -4px rgba(24, 23, 21, 0.04);
        }

        @supports not ((backdrop-filter: blur(1px)) or (-webkit-backdrop-filter: blur(1px))) {
          .dk-glass-card {
            background: rgba(255, 255, 255, 0.94);
            border: 1px solid rgba(24, 23, 21, 0.08);
          }
          .dk-glass-card:hover {
            background: rgba(255, 255, 255, 0.98);
            border-color: rgba(37, 99, 235, 0.2);
          }
          .dk-glass-well {
            background: rgba(249, 249, 247, 0.92);
            border: 1px solid rgba(24, 23, 21, 0.06);
          }
        }

        @media (prefers-reduced-motion: reduce) {
          .dk-glass-card {
            transition: none;
          }
          .dk-glass-card:hover {
            transform: none;
          }
        }
      `}</style>

      {/* Extremely subtle ambient blue light pools behind the glass bento cards */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
        <div
          className="absolute -top-24 left-[4%] w-[540px] h-[540px] rounded-full"
          style={{
            background:
              'radial-gradient(circle, rgba(37, 99, 235, 0.075) 0%, rgba(96, 165, 250, 0.03) 42%, transparent 72%)',
          }}
        />
        <div
          className="absolute top-[22%] right-[-4%] w-[520px] h-[520px] rounded-full"
          style={{
            background:
              'radial-gradient(circle, rgba(59, 130, 246, 0.07) 0%, rgba(147, 197, 253, 0.03) 44%, transparent 72%)',
          }}
        />
        <div
          className="absolute -bottom-28 left-[34%] w-[600px] h-[500px] rounded-full"
          style={{
            background:
              'radial-gradient(circle, rgba(37, 99, 235, 0.06) 0%, rgba(191, 219, 254, 0.025) 45%, transparent 72%)',
          }}
        />
      </div>

      <div className="relative z-10 mx-auto max-w-[1200px]">
        <Reveal>
          <div className="mb-14 sm:mb-16 grid grid-cols-1 lg:grid-cols-12 gap-6 items-end">
            <div className="lg:col-span-7">
              <Eyebrow accentColor="#2563EB">WHAT WE ENGINEER</Eyebrow>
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
                <span className="text-[#2563EB]">Complete business solutions.</span>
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
