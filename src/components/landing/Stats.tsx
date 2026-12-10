import { useId, useRef, type MouseEvent, type ReactNode } from 'react';
import { Eyebrow } from './ui/Eyebrow';
import { Reveal } from './ui/Reveal';

interface EngineeringCapability {
  id: string;
  number: string;
  title: string;
  description: string;
  spanClass: string;
  wideLayout?: boolean;
  glassVariant: 'clear' | 'cool' | 'frosted' | 'featured';
  renderSchematic: (uid: string) => ReactNode;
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
    renderSchematic: (uid) => (
      <svg
        viewBox="0 0 320 112"
        fill="none"
        aria-hidden="true"
        className="w-full h-full"
      >
        <defs>
          <filter id={`${uid}-web-shadow`} x="-10%" y="-15%" width="120%" height="140%">
            <feDropShadow dx="0" dy="4" stdDeviation="4" floodColor="#181715" floodOpacity="0.06" />
          </filter>
          <linearGradient id={`${uid}-web-area`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#2563EB" stopOpacity="0.18" />
            <stop offset="100%" stopColor="#2563EB" stopOpacity="0.0" />
          </linearGradient>
        </defs>

        {/* Frosted browser glass sheet */}
        <g filter={`url(#${uid}-web-shadow)`}>
          <rect
            x="14"
            y="10"
            width="292"
            height="92"
            rx="10"
            fill="rgba(255, 255, 255, 0.72)"
            stroke="rgba(255, 255, 255, 0.92)"
            strokeWidth="1.1"
          />
          <rect
            x="14"
            y="10"
            width="292"
            height="92"
            rx="10"
            stroke="rgba(24, 23, 21, 0.07)"
            strokeWidth="0.75"
          />
        </g>

        <line x1="15" y1="27" x2="305" y2="27" stroke="rgba(24, 23, 21, 0.06)" strokeWidth="0.9" />
        <circle cx="27" cy="18.5" r="2" fill="rgba(24, 23, 21, 0.22)" />
        <circle cx="35" cy="18.5" r="2" fill="rgba(24, 23, 21, 0.13)" />
        <circle cx="43" cy="18.5" r="2" fill="rgba(24, 23, 21, 0.13)" />
        <rect
          x="240"
          y="15"
          width="52"
          height="7"
          rx="3.5"
          fill="rgba(37, 99, 235, 0.08)"
          stroke="rgba(37, 99, 235, 0.2)"
          strokeWidth="0.75"
        />

        {/* Editorial wireframe bars */}
        <rect x="28" y="40" width="90" height="6.5" rx="3" fill="rgba(24, 23, 21, 0.8)" />
        <rect x="28" y="53" width="120" height="4" rx="2" fill="rgba(24, 23, 21, 0.22)" />
        <rect x="28" y="61.5" width="98" height="4" rx="2" fill="rgba(24, 23, 21, 0.13)" />

        {/* Cobalt glass action pill */}
        <rect
          x="28"
          y="75"
          width="62"
          height="13"
          rx="6.5"
          fill="rgba(37, 99, 235, 0.9)"
          stroke="rgba(255, 255, 255, 0.45)"
          strokeWidth="0.75"
        />
        <rect x="40" y="80" width="38" height="3" rx="1.5" fill="rgba(255, 255, 255, 0.92)" />

        {/* Floating analytics glass card */}
        <g filter={`url(#${uid}-web-shadow)`}>
          <rect
            x="174"
            y="36"
            width="118"
            height="54"
            rx="8"
            fill="rgba(255, 255, 255, 0.82)"
            stroke="rgba(255, 255, 255, 0.95)"
            strokeWidth="1"
          />
          <rect
            x="174"
            y="36"
            width="118"
            height="54"
            rx="8"
            stroke="rgba(37, 99, 235, 0.14)"
            strokeWidth="0.75"
          />
        </g>
        <path
          d="M188 77 L214 57 L235 68 L258 47 L280 77 L280 82 L188 82 Z"
          fill={`url(#${uid}-web-area)`}
        />
        <path
          d="M188 77 L214 57 L235 68 L258 47 L280 77"
          stroke="#2563EB"
          strokeWidth="1.6"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <circle cx="258" cy="47" r="5" fill="rgba(37, 99, 235, 0.16)" />
        <circle cx="258" cy="47" r="2.6" fill="#2563EB" stroke="#FFFFFF" strokeWidth="1" />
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
    glassVariant: 'cool',
    renderSchematic: (uid) => (
      <svg
        viewBox="0 0 300 100"
        fill="none"
        aria-hidden="true"
        className="w-full h-full"
      >
        <defs>
          <filter id={`${uid}-dash-shadow`} x="-10%" y="-15%" width="120%" height="140%">
            <feDropShadow dx="0" dy="3" stdDeviation="3.5" floodColor="#181715" floodOpacity="0.06" />
          </filter>
        </defs>

        {/* Main translucent shell */}
        <g filter={`url(#${uid}-dash-shadow)`}>
          <rect
            x="10"
            y="8"
            width="280"
            height="84"
            rx="10"
            fill="rgba(255, 255, 255, 0.68)"
            stroke="rgba(255, 255, 255, 0.92)"
            strokeWidth="1.1"
          />
          <rect
            x="10"
            y="8"
            width="280"
            height="84"
            rx="10"
            stroke="rgba(24, 23, 21, 0.07)"
            strokeWidth="0.75"
          />
        </g>

        {/* Subtle frosted sidebar */}
        <path
          d="M20 8 H62 V92 H20 C14.5 92 10 87.5 10 82 V18 C10 12.5 14.5 8 20 8 Z"
          fill="rgba(248, 250, 255, 0.55)"
        />
        <line x1="62" y1="9" x2="62" y2="91" stroke="rgba(24, 23, 21, 0.06)" strokeWidth="0.85" />

        <rect x="20" y="19" width="30" height="4.5" rx="2.25" fill="#2563EB" fillOpacity="0.88" />
        <rect x="20" y="33" width="24" height="3" rx="1.5" fill="rgba(24, 23, 21, 0.14)" />
        <rect x="20" y="42" width="30" height="3" rx="1.5" fill="rgba(24, 23, 21, 0.34)" />
        <rect x="20" y="51" width="22" height="3" rx="1.5" fill="rgba(24, 23, 21, 0.14)" />
        <rect x="20" y="60" width="27" height="3" rx="1.5" fill="rgba(24, 23, 21, 0.14)" />

        {/* Floating metric glass tiles */}
        <rect
          x="74"
          y="16"
          width="64"
          height="23"
          rx="6"
          fill="rgba(37, 99, 235, 0.08)"
          stroke="rgba(37, 99, 235, 0.24)"
          strokeWidth="0.85"
        />
        <rect x="82" y="23" width="22" height="3.8" rx="1.9" fill="#1D4ED8" />
        <rect x="82" y="30.5" width="36" height="2.4" rx="1.2" fill="rgba(37, 99, 235, 0.42)" />

        <rect
          x="145"
          y="16"
          width="64"
          height="23"
          rx="6"
          fill="rgba(255, 255, 255, 0.78)"
          stroke="rgba(255, 255, 255, 0.95)"
          strokeWidth="0.9"
        />
        <rect
          x="145"
          y="16"
          width="64"
          height="23"
          rx="6"
          stroke="rgba(24, 23, 21, 0.06)"
          strokeWidth="0.7"
        />
        <rect x="153" y="23" width="26" height="3.8" rx="1.9" fill="rgba(24, 23, 21, 0.78)" />
        <rect x="153" y="30.5" width="32" height="2.4" rx="1.2" fill="rgba(24, 23, 21, 0.2)" />

        <rect
          x="216"
          y="16"
          width="64"
          height="23"
          rx="6"
          fill="rgba(255, 255, 255, 0.78)"
          stroke="rgba(255, 255, 255, 0.95)"
          strokeWidth="0.9"
        />
        <rect
          x="216"
          y="16"
          width="64"
          height="23"
          rx="6"
          stroke="rgba(24, 23, 21, 0.06)"
          strokeWidth="0.7"
        />
        <rect x="224" y="23" width="24" height="3.8" rx="1.9" fill="rgba(24, 23, 21, 0.78)" />
        <rect x="224" y="30.5" width="36" height="2.4" rx="1.2" fill="rgba(24, 23, 21, 0.2)" />

        {/* Frosted table panel */}
        <rect
          x="74"
          y="46"
          width="206"
          height="37"
          rx="6"
          fill="rgba(255, 255, 255, 0.76)"
          stroke="rgba(255, 255, 255, 0.95)"
          strokeWidth="0.9"
        />
        <rect
          x="74"
          y="46"
          width="206"
          height="37"
          rx="6"
          stroke="rgba(24, 23, 21, 0.06)"
          strokeWidth="0.7"
        />
        <line x1="82" y1="58.5" x2="270" y2="58.5" stroke="rgba(24, 23, 21, 0.06)" strokeWidth="0.8" />
        <line x1="82" y1="70.5" x2="270" y2="70.5" stroke="rgba(24, 23, 21, 0.06)" strokeWidth="0.8" />
        <circle cx="90" cy="52.5" r="2.2" fill="#2563EB" />
        <rect x="99" y="51" width="76" height="3" rx="1.5" fill="rgba(24, 23, 21, 0.56)" />
        <circle cx="90" cy="64.5" r="2.2" fill="rgba(24, 23, 21, 0.22)" />
        <rect x="99" y="63" width="92" height="3" rx="1.5" fill="rgba(24, 23, 21, 0.22)" />
        <circle cx="90" cy="76.5" r="2.2" fill="rgba(24, 23, 21, 0.16)" />
        <rect x="99" y="75" width="60" height="3" rx="1.5" fill="rgba(24, 23, 21, 0.16)" />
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
    glassVariant: 'frosted',
    renderSchematic: (uid) => (
      <svg
        viewBox="0 0 300 100"
        fill="none"
        aria-hidden="true"
        className="w-full h-full"
      >
        <defs>
          <filter id={`${uid}-erp-shadow`} x="-15%" y="-20%" width="130%" height="145%">
            <feDropShadow dx="0" dy="3" stdDeviation="3" floodColor="#181715" floodOpacity="0.06" />
          </filter>
          <filter id={`${uid}-hub-shadow`} x="-20%" y="-25%" width="140%" height="160%">
            <feDropShadow dx="0" dy="5" stdDeviation="5" floodColor="#2563EB" floodOpacity="0.18" />
          </filter>
        </defs>

        {/* Fine translucent signal connectors */}
        <line x1="74" y1="28" x2="150" y2="50" stroke="rgba(37, 99, 235, 0.34)" strokeWidth="1.25" />
        <line x1="74" y1="72" x2="150" y2="50" stroke="rgba(37, 99, 235, 0.34)" strokeWidth="1.25" />
        <line x1="226" y1="28" x2="150" y2="50" stroke="rgba(37, 99, 235, 0.34)" strokeWidth="1.25" />
        <line x1="226" y1="72" x2="150" y2="50" stroke="rgba(37, 99, 235, 0.34)" strokeWidth="1.25" />
        <line x1="74" y1="28" x2="74" y2="72" stroke="rgba(24, 23, 21, 0.12)" strokeDasharray="3 3" strokeWidth="1" />
        <line x1="226" y1="28" x2="226" y2="72" stroke="rgba(24, 23, 21, 0.12)" strokeDasharray="3 3" strokeWidth="1" />

        {/* Floating frosted module pills */}
        {[
          { x: 24, y: 17, label: 'SALES' },
          { x: 24, y: 61, label: 'CRM' },
          { x: 204, y: 17, label: 'FINANCE' },
          { x: 204, y: 61, label: 'REPORTS' },
        ].map((node) => (
          <g key={node.label} filter={`url(#${uid}-erp-shadow)`}>
            <rect
              x={node.x}
              y={node.y}
              width="72"
              height="22"
              rx="6"
              fill="rgba(255, 255, 255, 0.8)"
              stroke="rgba(255, 255, 255, 0.96)"
              strokeWidth="1"
            />
            <rect
              x={node.x}
              y={node.y}
              width="72"
              height="22"
              rx="6"
              stroke="rgba(24, 23, 21, 0.08)"
              strokeWidth="0.7"
            />
            <text
              x={node.x + 36}
              y={node.y + 13.8}
              textAnchor="middle"
              fill="#181715"
              fontSize="7.5"
              fontWeight="600"
              fontFamily="'IBM Plex Mono', monospace"
              letterSpacing="0.1em"
            >
              {node.label}
            </text>
          </g>
        ))}

        {/* Central elevated cobalt glass core */}
        <g filter={`url(#${uid}-hub-shadow)`}>
          <rect
            x="119"
            y="32"
            width="62"
            height="36"
            rx="9"
            fill="rgba(29, 78, 216, 0.92)"
            stroke="rgba(255, 255, 255, 0.45)"
            strokeWidth="1"
          />
        </g>
        <circle cx="150" cy="45" r="3.4" fill="rgba(255, 255, 255, 0.95)" />
        <rect x="135" y="54" width="30" height="2.8" rx="1.4" fill="rgba(191, 219, 254, 0.88)" />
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
    glassVariant: 'featured',
    renderSchematic: (uid) => (
      <svg
        viewBox="0 0 320 112"
        fill="none"
        aria-hidden="true"
        className="w-full h-full"
      >
        <defs>
          <filter id={`${uid}-auto-shadow`} x="-15%" y="-20%" width="130%" height="145%">
            <feDropShadow dx="0" dy="3" stdDeviation="3.5" floodColor="#181715" floodOpacity="0.06" />
          </filter>
          <filter id={`${uid}-auto-blue`} x="-20%" y="-25%" width="140%" height="160%">
            <feDropShadow dx="0" dy="4" stdDeviation="4" floodColor="#2563EB" floodOpacity="0.16" />
          </filter>
        </defs>

        <path
          d="M34 56 H108 C126 56 126 32 144 32 H198 C216 32 216 56 234 56 H286"
          stroke="rgba(37, 99, 235, 0.72)"
          strokeWidth="1.6"
        />
        <path
          d="M108 56 C126 56 126 80 144 80 H198 C216 80 216 56 234 56"
          stroke="rgba(24, 23, 21, 0.16)"
          strokeWidth="1.2"
        />

        {/* Trigger glass capsule */}
        <g filter={`url(#${uid}-auto-shadow)`}>
          <rect
            x="22"
            y="42"
            width="48"
            height="28"
            rx="14"
            fill="rgba(255, 255, 255, 0.82)"
            stroke="rgba(255, 255, 255, 0.96)"
            strokeWidth="1"
          />
          <rect
            x="22"
            y="42"
            width="48"
            height="28"
            rx="14"
            stroke="rgba(24, 23, 21, 0.09)"
            strokeWidth="0.75"
          />
        </g>
        <circle cx="46" cy="56" r="4" fill="#181715" />

        {/* Active cobalt glass node */}
        <g filter={`url(#${uid}-auto-blue)`}>
          <rect
            x="138"
            y="20"
            width="68"
            height="24"
            rx="7"
            fill="rgba(37, 99, 235, 0.9)"
            stroke="rgba(255, 255, 255, 0.45)"
            strokeWidth="0.9"
          />
        </g>
        <rect x="148" y="30" width="30" height="3.8" rx="1.9" fill="rgba(255, 255, 255, 0.95)" />
        <circle cx="193" cy="32" r="2.8" fill="rgba(191, 219, 254, 0.9)" />

        {/* Secondary frosted node */}
        <g filter={`url(#${uid}-auto-shadow)`}>
          <rect
            x="138"
            y="68"
            width="68"
            height="24"
            rx="7"
            fill="rgba(255, 255, 255, 0.78)"
            stroke="rgba(255, 255, 255, 0.96)"
            strokeWidth="1"
          />
          <rect
            x="138"
            y="68"
            width="68"
            height="24"
            rx="7"
            stroke="rgba(24, 23, 21, 0.08)"
            strokeWidth="0.7"
          />
        </g>
        <rect x="148" y="78" width="42" height="3.5" rx="1.75" fill="rgba(24, 23, 21, 0.3)" />

        {/* Junction nodes */}
        <circle cx="108" cy="56" r="3.6" fill="#FFFFFF" stroke="#2563EB" strokeWidth="1.6" />
        <circle cx="234" cy="56" r="3.6" fill="#FFFFFF" stroke="#2563EB" strokeWidth="1.6" />

        {/* Frosted verified output node */}
        <g filter={`url(#${uid}-auto-shadow)`}>
          <rect
            x="252"
            y="42"
            width="46"
            height="28"
            rx="8"
            fill="rgba(239, 246, 255, 0.85)"
            stroke="rgba(37, 99, 235, 0.34)"
            strokeWidth="1.1"
          />
        </g>
        <path
          d="M268 56 L273 61 L282 51"
          stroke="#1D4ED8"
          strokeWidth="1.8"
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
  const uid = useId();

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
        className={`dk-glass-card ${variantClass} group relative h-full rounded-[24px] p-7 sm:p-9 overflow-hidden`}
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
            <div className="lg:col-span-6 flex flex-col justify-between h-full">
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

            <div className="dk-glass-well lg:col-span-6 relative rounded-2xl p-3.5 h-[136px] sm:h-[152px] flex items-center justify-center overflow-hidden">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -top-10 right-2 w-36 h-36 rounded-full"
                style={{
                  background:
                    'radial-gradient(circle, rgba(37, 99, 235, 0.08) 0%, transparent 70%)',
                }}
              />
              <div className="relative z-10 w-full h-full">
                {capability.renderSchematic(uid)}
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

              <div className="dk-glass-well relative rounded-2xl p-3 h-[120px] flex items-center justify-center overflow-hidden">
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute -bottom-10 left-4 w-36 h-36 rounded-full"
                  style={{
                    background:
                      'radial-gradient(circle, rgba(37, 99, 235, 0.08) 0%, transparent 70%)',
                  }}
                />
                <div className="relative z-10 w-full h-full">
                  {capability.renderSchematic(uid)}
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

        <div className="grid grid-cols-1 gap-6 sm:gap-7 md:grid-cols-12 items-stretch">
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
