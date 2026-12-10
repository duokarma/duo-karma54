import { useRef, type MouseEvent, type ReactNode } from 'react';
import { Eyebrow } from './ui/Eyebrow';
import { Reveal } from './ui/Reveal';

interface EngineeringCapability {
  id: string;
  number: string;
  title: string;
  description: string;
  spanClass: string;
  wideLayout?: boolean;
  tinted?: boolean;
  highlightEdge?: boolean;
  renderSchematic: () => ReactNode;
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
    renderSchematic: () => (
      <svg
        viewBox="0 0 320 112"
        fill="none"
        aria-hidden="true"
        className="w-full h-full"
      >
        <rect
          x="12"
          y="10"
          width="296"
          height="92"
          rx="8"
          fill="#FFFFFF"
          stroke="#CBD5E1"
          strokeWidth="1.2"
        />
        <line x1="12" y1="26" x2="308" y2="26" stroke="#E2E8F0" strokeWidth="1" />
        <circle cx="25" cy="18" r="2.2" fill="#94A3B8" />
        <circle cx="34" cy="18" r="2.2" fill="#CBD5E1" />
        <circle cx="43" cy="18" r="2.2" fill="#CBD5E1" />
        <rect x="242" y="15" width="52" height="6" rx="3" fill="#EFF6FF" stroke="#BFDBFE" strokeWidth="0.8" />

        <rect x="26" y="40" width="92" height="7" rx="2.5" fill="#1D4ED8" />
        <rect x="26" y="53" width="122" height="4.5" rx="2" fill="#64748B" />
        <rect x="26" y="62" width="102" height="4.5" rx="2" fill="#94A3B8" />
        <rect x="26" y="76" width="60" height="12" rx="6" fill="#2563EB" />
        <rect x="38" y="80.5" width="36" height="3" rx="1.5" fill="#FFFFFF" />

        <rect
          x="176"
          y="38"
          width="116"
          height="52"
          rx="5"
          fill="#F8FAFC"
          stroke="#DBEAFE"
          strokeWidth="1.2"
        />
        <path
          d="M190 77 L216 56 L236 69 L258 48 L280 77"
          stroke="#2563EB"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <circle cx="258" cy="48" r="3" fill="#2563EB" />
      </svg>
    ),
  },
  {
    id: 'admin-dashboards',
    number: '02',
    title: 'ADMIN DASHBOARDS',
    description:
      'Centralized management platforms for customers, employees, bookings, inventory, payments and daily operations.',
    spanClass: 'md:col-span-5',
    tinted: true,
    renderSchematic: () => (
      <svg
        viewBox="0 0 300 100"
        fill="none"
        aria-hidden="true"
        className="w-full h-full"
      >
        <rect
          x="10"
          y="8"
          width="280"
          height="84"
          rx="7"
          fill="#FFFFFF"
          stroke="#BFDBFE"
          strokeWidth="1.2"
        />
        <line x1="62" y1="8" x2="62" y2="92" stroke="#E2E8F0" strokeWidth="1" />
        <rect x="20" y="19" width="32" height="5" rx="2" fill="#2563EB" />
        <rect x="20" y="33" width="26" height="3.5" rx="1.5" fill="#CBD5E1" />
        <rect x="20" y="42" width="32" height="3.5" rx="1.5" fill="#94A3B8" />
        <rect x="20" y="51" width="24" height="3.5" rx="1.5" fill="#CBD5E1" />
        <rect x="20" y="60" width="29" height="3.5" rx="1.5" fill="#CBD5E1" />

        <rect x="76" y="17" width="62" height="22" rx="4" fill="#EFF6FF" stroke="#BFDBFE" strokeWidth="1" />
        <rect x="84" y="24" width="22" height="4" rx="1.5" fill="#1D4ED8" />
        <rect x="84" y="31" width="36" height="2.5" rx="1" fill="#64748B" />

        <rect x="146" y="17" width="62" height="22" rx="4" fill="#F8FAFC" stroke="#E2E8F0" strokeWidth="1" />
        <rect x="154" y="24" width="26" height="4" rx="1.5" fill="#0F172A" />
        <rect x="154" y="31" width="32" height="2.5" rx="1" fill="#94A3B8" />

        <rect x="216" y="17" width="62" height="22" rx="4" fill="#F8FAFC" stroke="#E2E8F0" strokeWidth="1" />
        <rect x="224" y="24" width="24" height="4" rx="1.5" fill="#0F172A" />
        <rect x="224" y="31" width="36" height="2.5" rx="1" fill="#94A3B8" />

        <rect x="76" y="47" width="202" height="35" rx="4" fill="#F8FAFC" stroke="#E2E8F0" strokeWidth="1" />
        <line x1="84" y1="59" x2="268" y2="59" stroke="#E2E8F0" strokeWidth="1" />
        <line x1="84" y1="70" x2="268" y2="70" stroke="#E2E8F0" strokeWidth="1" />
        <circle cx="91" cy="53" r="2.2" fill="#2563EB" />
        <rect x="100" y="51.5" width="76" height="3" rx="1.5" fill="#475569" />
        <circle cx="91" cy="64.5" r="2.2" fill="#94A3B8" />
        <rect x="100" y="63" width="92" height="3" rx="1.5" fill="#94A3B8" />
        <circle cx="91" cy="76" r="2.2" fill="#94A3B8" />
        <rect x="100" y="74.5" width="60" height="3" rx="1.5" fill="#94A3B8" />
      </svg>
    ),
  },
  {
    id: 'erp-crm-systems',
    number: '03',
    title: 'ERP & CRM SYSTEMS',
    description:
      'Connected business platforms for sales, customer relationships, finance, operations and reporting.',
    spanClass: 'md:col-span-5',
    renderSchematic: () => (
      <svg
        viewBox="0 0 300 100"
        fill="none"
        aria-hidden="true"
        className="w-full h-full"
      >
        <line x1="72" y1="28" x2="150" y2="50" stroke="#93C5FD" strokeWidth="1.5" />
        <line x1="72" y1="72" x2="150" y2="50" stroke="#93C5FD" strokeWidth="1.5" />
        <line x1="228" y1="28" x2="150" y2="50" stroke="#93C5FD" strokeWidth="1.5" />
        <line x1="228" y1="72" x2="150" y2="50" stroke="#93C5FD" strokeWidth="1.5" />
        <line x1="72" y1="28" x2="72" y2="72" stroke="#CBD5E1" strokeDasharray="3 3" strokeWidth="1.1" />
        <line x1="228" y1="28" x2="228" y2="72" stroke="#CBD5E1" strokeDasharray="3 3" strokeWidth="1.1" />

        {[
          { x: 26, y: 18, label: 'SALES' },
          { x: 26, y: 62, label: 'CRM' },
          { x: 204, y: 18, label: 'FINANCE' },
          { x: 204, y: 62, label: 'REPORTS' },
        ].map((node) => (
          <g key={node.label}>
            <rect
              x={node.x}
              y={node.y}
              width="70"
              height="20"
              rx="4"
              fill="#FFFFFF"
              stroke="#CBD5E1"
              strokeWidth="1.1"
            />
            <text
              x={node.x + 35}
              y={node.y + 13}
              textAnchor="middle"
              fill="#334155"
              fontSize="7.5"
              fontWeight="600"
              fontFamily="'IBM Plex Mono', monospace"
              letterSpacing="0.1em"
            >
              {node.label}
            </text>
          </g>
        ))}

        <rect
          x="120"
          y="33"
          width="60"
          height="34"
          rx="7"
          fill="#1D4ED8"
        />
        <circle cx="150" cy="45" r="3.5" fill="#FFFFFF" />
        <rect x="135" y="54" width="30" height="3" rx="1.5" fill="#93C5FD" />
      </svg>
    ),
  },
  {
    id: 'automation-custom-software',
    number: '04',
    title: 'AUTOMATION & CUSTOM SOFTWARE',
    description:
      'Custom workflows, integrations and software engineered around specific business requirements.',
    spanClass: 'md:col-span-7',
    wideLayout: true,
    highlightEdge: true,
    renderSchematic: () => (
      <svg
        viewBox="0 0 320 112"
        fill="none"
        aria-hidden="true"
        className="w-full h-full"
      >
        <path
          d="M34 56 H108 C126 56 126 32 144 32 H198 C216 32 216 56 234 56 H286"
          stroke="#2563EB"
          strokeWidth="1.8"
        />
        <path
          d="M108 56 C126 56 126 80 144 80 H198 C216 80 216 56 234 56"
          stroke="#CBD5E1"
          strokeWidth="1.4"
        />

        <rect
          x="22"
          y="42"
          width="48"
          height="28"
          rx="14"
          fill="#FFFFFF"
          stroke="#94A3B8"
          strokeWidth="1.2"
        />
        <circle cx="46" cy="56" r="4" fill="#0F172A" />

        <rect
          x="138"
          y="20"
          width="68"
          height="24"
          rx="5"
          fill="#2563EB"
        />
        <rect x="148" y="30" width="30" height="4" rx="2" fill="#FFFFFF" />
        <circle cx="193" cy="32" r="3" fill="#93C5FD" />

        <rect
          x="138"
          y="68"
          width="68"
          height="24"
          rx="5"
          fill="#FFFFFF"
          stroke="#CBD5E1"
          strokeWidth="1.2"
        />
        <rect x="148" y="78" width="42" height="3.5" rx="1.5" fill="#64748B" />

        <circle cx="108" cy="56" r="3.5" fill="#FFFFFF" stroke="#2563EB" strokeWidth="1.8" />
        <circle cx="234" cy="56" r="3.5" fill="#FFFFFF" stroke="#2563EB" strokeWidth="1.8" />

        <rect
          x="252"
          y="42"
          width="46"
          height="28"
          rx="7"
          fill="#EFF6FF"
          stroke="#2563EB"
          strokeWidth="1.4"
        />
        <path
          d="M268 56 L273 61 L282 51"
          stroke="#1D4ED8"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    ),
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

  const bgSurface = capability.tinted ? '#EFF5FF' : '#FFFFFF';
  const borderClass = capability.highlightEdge
    ? 'border-[#BFDBFE] hover:border-[#2563EB]'
    : 'border-[#DCE3EE] hover:border-[#2563EB]/60';

  return (
    <Reveal delay={index * 0.07} className={`${capability.spanClass} h-full`}>
      <div
        ref={cardRef}
        onMouseMove={handleMouseMove}
        className={`group relative h-full rounded-2xl border ${borderClass} p-6 sm:p-8 overflow-hidden transition-[border-color,transform,box-shadow] duration-300 ease-out hover:-translate-y-0.5 hover:shadow-[0_18px_36px_-18px_rgba(37,99,235,0.22)]`}
        style={{ background: bgSurface }}
      >
        {capability.highlightEdge && (
          <div
            aria-hidden="true"
            className="absolute inset-x-0 top-0 h-[3px] bg-gradient-to-r from-[#2563EB] via-[#3B82F6] to-[#60A5FA]"
          />
        )}

        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-500 group-hover:opacity-100"
          style={{
            background:
              'radial-gradient(300px circle at var(--mx, 50%) var(--my, 0%), rgba(37, 99, 235, 0.055), transparent 72%)',
          }}
        />

        {capability.wideLayout ? (
          <div className="relative z-10 h-full grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
            <div className="lg:col-span-6 flex flex-col justify-between h-full">
              <div className="flex items-center gap-3 mb-5">
                <span
                  className="inline-flex items-center justify-center px-2.5 py-0.5 rounded-md bg-[#DBEAFE] text-[#1D4ED8] text-[11px] font-semibold tracking-[0.14em]"
                  style={{ fontFamily: "'IBM Plex Mono', monospace" }}
                >
                  {capability.number}
                </span>
                <span className="h-px flex-1 bg-[#E2E8F0]" />
              </div>

              <div>
                <h3
                  className="mb-2.5 text-[18px] sm:text-[19px] font-semibold tracking-[-0.02em] text-[#0F172A]"
                  style={{ fontFamily: "'Inter', sans-serif" }}
                >
                  {capability.title}
                </h3>
                <p
                  className="m-0 text-[14.5px] leading-[1.65] text-[#475569]"
                  style={{ fontFamily: "'Inter', sans-serif" }}
                >
                  {capability.description}
                </p>
              </div>
            </div>

            <div className="lg:col-span-6 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-3 h-[132px] sm:h-[148px] flex items-center justify-center">
              {capability.renderSchematic()}
            </div>
          </div>
        ) : (
          <div className="relative z-10 h-full flex flex-col justify-between gap-6">
            <div>
              <div className="flex items-center gap-3 mb-5">
                <span
                  className="inline-flex items-center justify-center px-2.5 py-0.5 rounded-md bg-[#DBEAFE] text-[#1D4ED8] text-[11px] font-semibold tracking-[0.14em]"
                  style={{ fontFamily: "'IBM Plex Mono', monospace" }}
                >
                  {capability.number}
                </span>
                <span className="h-px flex-1 bg-[#DCE3EE]" />
              </div>

              <div className="rounded-xl border border-[#DCE3EE] bg-[#F8FAFC] p-2.5 h-[116px] flex items-center justify-center">
                {capability.renderSchematic()}
              </div>
            </div>

            <div>
              <h3
                className="mb-2 text-[17.5px] font-semibold tracking-[-0.02em] text-[#0F172A]"
                style={{ fontFamily: "'Inter', sans-serif" }}
              >
                {capability.title}
              </h3>
              <p
                className="m-0 text-[14px] sm:text-[14.5px] leading-[1.65] text-[#475569]"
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
      className="px-[5%] py-20 sm:py-28 lg:py-32 border-b border-[#E2E8F0]"
      style={{
        background: 'linear-gradient(180deg, #F8FAFD 0%, #F3F6FB 100%)',
      }}
    >
      <div className="mx-auto max-w-[1200px]">
        <Reveal>
          <div className="mb-12 sm:mb-14 grid grid-cols-1 lg:grid-cols-12 gap-6 items-end">
            <div className="lg:col-span-7">
              <Eyebrow accentColor="#2563EB">WHAT WE ENGINEER</Eyebrow>
              <h2
                id="capabilities-heading"
                className="m-0 font-semibold tracking-[-0.03em] text-[#0F172A]"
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
                className="m-0 text-[15px] sm:text-[16px] leading-[1.68] text-[#475569]"
                style={{ fontFamily: "'Inter', sans-serif" }}
              >
                From customer-facing digital experiences to powerful business management
                platforms, we build technology around the way businesses operate.
              </p>
            </div>
          </div>
        </Reveal>

        <div className="grid grid-cols-1 gap-5 sm:gap-6 md:grid-cols-12 items-stretch">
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
