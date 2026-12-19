import { useState, useEffect, useCallback, type ReactNode } from 'react';
import { m as motion } from 'framer-motion';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import { Reveal } from './ui/Reveal';

interface FannedServiceCard {
  id: string;
  number: string;
  tag: string;
  title: string;
  description: string;
  bg: string;
  titleColor: string;
  bodyColor: string;
  tagColor: string;
  renderGraphic: () => ReactNode;
}

const SERVICE_CARDS: FannedServiceCard[] = [
  {
    id: 'custom-software',
    number: '01',
    tag: '[ 01 / Core Operations ]',
    title: 'Custom Software',
    description:
      'Tailor-made business systems engineered to replace spreadsheets, automate daily workflows, and scale with your team.',
    bg: '#0F172A',
    titleColor: '#F8FAFC',
    bodyColor: '#CBD5E1',
    tagColor: '#94A3B8',
    renderGraphic: () => (
      <svg viewBox="0 0 260 170" className="w-full h-full" aria-hidden="true">
        {/* Subtle dot-matrix background grid */}
        {Array.from({ length: 7 }).map((_, row) =>
          Array.from({ length: 11 }).map((__, col) => (
            <rect
              key={`${row}-${col}`}
              x={22 + col * 21}
              y={16 + row * 21}
              width="2.5"
              height="2.5"
              rx="0.5"
              fill="#94A3B8"
              opacity="0.22"
            />
          ))
        )}
        {/* Pixel-mosaic database stack (left) */}
        {[0, 1, 2].map((tier) => {
          const y = 38 + tier * 30;
          return (
            <g key={tier}>
              <rect x="30" y={y} width="64" height="22" rx="3" fill="#1E293B" stroke="#94A3B8" strokeWidth="1.2" />
              <rect x="36" y={y + 6} width="10" height="10" rx="1.5" fill="#F8F6F2" />
              <rect x="52" y={y + 8} width="22" height="6" rx="1" fill="#94A3B8" opacity="0.7" />
              <rect x="80" y={y + 8} width="8" height="6" rx="1" fill="#F8F6F2" opacity="0.85" />
            </g>
          );
        })}
        {/* Connector pixel pathways */}
        <path
          d="M 98 49 H 124 V 79 H 148 M 98 79 H 148 M 98 109 H 124 V 79"
          fill="none"
          stroke="#94A3B8"
          strokeWidth="1.5"
          strokeDasharray="4 4"
        />
        {/* Modular system blocks & ivory workflow nodes (right) */}
        <rect x="148" y="34" width="82" height="40" rx="4" fill="#1E293B" stroke="#F8F6F2" strokeWidth="1.2" strokeOpacity="0.45" />
        <rect x="156" y="42" width="14" height="14" rx="2" fill="#F8F6F2" />
        <rect x="176" y="42" width="44" height="6" rx="1" fill="#94A3B8" />
        <rect x="176" y="52" width="30" height="5" rx="1" fill="#94A3B8" opacity="0.55" />

        <rect x="148" y="88" width="38" height="40" rx="4" fill="#F8F6F2" />
        <rect x="156" y="96" width="10" height="10" rx="1.5" fill="#0F172A" />
        <rect x="156" y="112" width="22" height="6" rx="1" fill="#0F172A" opacity="0.45" />

        <rect x="194" y="88" width="36" height="40" rx="4" fill="#1E293B" stroke="#94A3B8" strokeWidth="1.2" />
        <rect x="202" y="97" width="8" height="8" rx="1" fill="#94A3B8" />
        <rect x="214" y="97" width="8" height="8" rx="1" fill="#F8F6F2" />
        <rect x="202" y="111" width="20" height="8" rx="1" fill="#94A3B8" opacity="0.6" />
      </svg>
    ),
  },
  {
    id: 'web-portals',
    number: '02',
    tag: '[ 02 / Web Platforms ]',
    title: 'Web & Portals',
    description:
      'Responsive customer platforms, client portals, and SaaS tools built for seamless interaction.',
    bg: '#B45309',
    titleColor: '#FFFFFF',
    bodyColor: '#FEF3C7',
    tagColor: '#FDE68A',
    renderGraphic: () => (
      <svg viewBox="0 0 260 170" className="w-full h-full" aria-hidden="true">
        {/* Browser window frame */}
        <rect x="24" y="22" width="212" height="128" rx="8" fill="#7C2D12" fillOpacity="0.45" stroke="#FEF3C7" strokeWidth="1.3" strokeOpacity="0.65" />
        {/* Top bar */}
        <line x1="24" y1="44" x2="236" y2="44" stroke="#FEF3C7" strokeOpacity="0.35" strokeWidth="1" />
        <rect x="36" y="30" width="6" height="6" rx="1" fill="#FEF3C7" />
        <rect x="46" y="30" width="6" height="6" rx="1" fill="#FDBA74" />
        <rect x="56" y="30" width="6" height="6" rx="1" fill="#FDBA74" opacity="0.65" />
        <rect x="76" y="30" width="96" height="6" rx="1.5" fill="#FEF3C7" opacity="0.35" />

        {/* Sidebar pixel tiles */}
        {[0, 1, 2, 3].map((row) => (
          <rect
            key={row}
            x="34"
            y={54 + row * 20}
            width="36"
            height="12"
            rx="2"
            fill={row === 0 ? '#FEF3C7' : '#FDBA74'}
            opacity={row === 0 ? 0.95 : 0.35}
          />
        ))}

        {/* Dashboard mosaic cards */}
        <rect x="82" y="54" width="68" height="38" rx="3" fill="#FEF3C7" opacity="0.92" />
        <rect x="90" y="62" width="24" height="6" rx="1" fill="#B45309" />
        <rect x="90" y="74" width="46" height="10" rx="1.5" fill="#B45309" opacity="0.4" />

        <rect x="158" y="54" width="68" height="38" rx="3" fill="#FDBA74" opacity="0.4" stroke="#FEF3C7" strokeWidth="1" strokeOpacity="0.5" />
        <rect x="166" y="62" width="18" height="6" rx="1" fill="#FEF3C7" />
        <rect x="166" y="74" width="44" height="10" rx="1.5" fill="#FEF3C7" opacity="0.7" />

        {/* Bottom bar chart pixels */}
        {[0, 1, 2, 3, 4, 5, 6].map((bar) => {
          const h = [16, 26, 20, 34, 24, 38, 28][bar];
          return (
            <rect
              key={bar}
              x={84 + bar * 20}
              y={138 - h}
              width="12"
              height={h}
              rx="1.5"
              fill={bar === 5 ? '#FEF3C7' : '#FDBA74'}
              opacity={bar === 5 ? 0.95 : 0.65}
            />
          );
        })}
      </svg>
    ),
  },
  {
    id: 'mobile-apps',
    number: '03',
    tag: '[ 03 / Mobile Experience ]',
    title: 'Mobile Apps',
    description:
      'Native iOS & Android applications designed for field operations and mobile customer access.',
    bg: '#3F4F44',
    titleColor: '#F1F5F2',
    bodyColor: '#D1DDD6',
    tagColor: '#A7C4B5',
    renderGraphic: () => (
      <svg viewBox="0 0 260 170" className="w-full h-full" aria-hidden="true">
        {/* Background dot-matrix accent */}
        {Array.from({ length: 5 }).map((_, r) =>
          Array.from({ length: 9 }).map((__, c) => (
            <rect
              key={`${r}-${c}`}
              x={36 + c * 23}
              y={26 + r * 28}
              width="3"
              height="3"
              rx="0.5"
              fill="#A7C4B5"
              opacity="0.22"
            />
          ))
        )}
        {/* Minimalist smartphone outline */}
        <rect x="86" y="16" width="88" height="140" rx="14" fill="#2A362E" stroke="#F8F6F2" strokeWidth="1.5" strokeOpacity="0.8" />
        <rect x="116" y="24" width="28" height="4" rx="2" fill="#A7C4B5" opacity="0.7" />
        {/* App header tile */}
        <rect x="96" y="36" width="68" height="24" rx="4" fill="#F8F6F2" />
        <rect x="103" y="43" width="26" height="5" rx="1" fill="#3F4F44" />
        <rect x="103" y="51" width="42" height="4" rx="1" fill="#3F4F44" opacity="0.45" />
        {/* App mosaic tiles */}
        <rect x="96" y="68" width="31" height="31" rx="4" fill="#A7C4B5" />
        <rect x="133" y="68" width="31" height="31" rx="4" fill="#F8F6F2" opacity="0.28" stroke="#A7C4B5" strokeWidth="1" />
        <rect x="96" y="106" width="68" height="18" rx="3" fill="#A7C4B5" opacity="0.45" />
        <rect x="96" y="130" width="44" height="12" rx="3" fill="#F8F6F2" opacity="0.85" />
        <rect x="146" y="130" width="18" height="12" rx="3" fill="#A7C4B5" />
      </svg>
    ),
  },
  {
    id: 'ai-automation',
    number: '04',
    tag: '[ 04 / Intelligent Systems ]',
    title: 'AI & Automation',
    description:
      'Intelligent workflow automation, data pipelines, and automated decision engines.',
    bg: '#334155',
    titleColor: '#F1F5F9',
    bodyColor: '#CBD5E1',
    tagColor: '#94A3B8',
    renderGraphic: () => (
      <svg viewBox="0 0 260 170" className="w-full h-full" aria-hidden="true">
        {/* Signal pathways */}
        <g stroke="#94A3B8" strokeWidth="1.4" opacity="0.6">
          <line x1="52" y1="45" x2="124" y2="55" />
          <line x1="52" y1="85" x2="124" y2="55" />
          <line x1="52" y1="85" x2="124" y2="115" />
          <line x1="52" y1="125" x2="124" y2="115" />
          <line x1="136" y1="55" x2="206" y2="85" />
          <line x1="136" y1="115" x2="206" y2="85" />
          <line x1="130" y1="55" x2="130" y2="115" strokeDasharray="3 3" />
        </g>

        {/* Left input pixel nodes */}
        {[45, 85, 125].map((cy, idx) => (
          <g key={cy}>
            <rect x="38" y={cy - 10} width="20" height="20" rx="3" fill="#1E293B" stroke="#CBD5E1" strokeWidth="1.2" />
            <rect x="44" y={cy - 4} width="8" height="8" rx="1" fill={idx === 1 ? '#F8F6F2' : '#93C5FD'} />
          </g>
        ))}

        {/* Hidden processing nodes */}
        {[55, 115].map((cy, idx) => (
          <g key={cy}>
            <rect x="116" y={cy - 14} width="28" height="28" rx="4" fill={idx === 0 ? '#F8F6F2' : '#1E293B'} stroke="#93C5FD" strokeWidth="1.3" />
            <rect x="124" y={cy - 6} width="12" height="12" rx="2" fill={idx === 0 ? '#334155' : '#F8F6F2'} />
          </g>
        ))}

        {/* Output decision node */}
        <rect x="194" y="67" width="36" height="36" rx="6" fill="#F8F6F2" />
        <rect x="202" y="75" width="9" height="9" rx="1.5" fill="#334155" />
        <rect x="214" y="75" width="9" height="9" rx="1.5" fill="#64748B" />
        <rect x="202" y="87" width="21" height="8" rx="1.5" fill="#334155" opacity="0.7" />
      </svg>
    ),
  },
];

const PAPER_GRAIN_BG = `url("data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E")`;

const DESKTOP_SLOTS: Record<number, { x: number; y: number; scale: number; rotate: number; zIndex: number }> = {
  0: { x: 0, y: 0, scale: 1, rotate: 1.5, zIndex: 30 },
  1: { x: -165, y: 16, scale: 0.92, rotate: -5, zIndex: 20 },
  2: { x: -305, y: 34, scale: 0.86, rotate: -11, zIndex: 10 },
  3: { x: 180, y: 18, scale: 0.92, rotate: 7, zIndex: 20 },
};

const MOBILE_SLOTS: Record<number, { x: number; y: number; scale: number; rotate: number; zIndex: number }> = {
  0: { x: 0, y: 0, scale: 1, rotate: 0, zIndex: 30 },
  1: { x: 26, y: 10, scale: 0.93, rotate: 3, zIndex: 20 },
  2: { x: 0, y: 18, scale: 0.87, rotate: 0, zIndex: 10 },
  3: { x: -26, y: 10, scale: 0.93, rotate: -3, zIndex: 20 },
};

export function Stats() {
  const [activeIndex, setActiveIndex] = useState(0);
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia('(max-width: 767px)');
    const sync = () => setIsMobile(mq.matches);
    sync();
    mq.addEventListener('change', sync);
    return () => mq.removeEventListener('change', sync);
  }, []);

  const total = SERVICE_CARDS.length;

  const handleNext = useCallback(() => {
    setActiveIndex((prev) => (prev + 1) % total);
  }, [total]);

  const handlePrev = useCallback(() => {
    setActiveIndex((prev) => (prev - 1 + total) % total);
  }, [total]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (!document.activeElement?.closest('#services')) return;
      if (e.key === 'ArrowRight') {
        e.preventDefault();
        handleNext();
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        handlePrev();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [handleNext, handlePrev]);

  return (
    <section
      id="services"
      aria-labelledby="services-heading"
      className="relative overflow-hidden px-[5%] py-10 sm:py-14 lg:py-16 border-b border-[#0F172A]/10 min-h-[100dvh] md:min-h-0 flex flex-col justify-center"
      style={{ backgroundColor: '#F6F4EF' }}
    >
      {/* Faint Architectural Hairline Gridlines (120px spacing) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          backgroundImage:
            'linear-gradient(to right, rgba(20, 25, 35, 0.05) 1px, transparent 1px), linear-gradient(to bottom, rgba(20, 25, 35, 0.05) 1px, transparent 1px)',
          backgroundSize: '120px 120px',
        }}
      />

      {/* Ultra-Subtle Matte Paper Grain */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-[0.02]"
        style={{ backgroundImage: PAPER_GRAIN_BG }}
      />

      <div className="relative z-10 mx-auto max-w-[1200px] w-full">
        {/* Tight Section Header */}
        <Reveal>
          <div className="text-center max-w-[680px] mx-auto mb-6 sm:mb-8">
            <div
              className="inline-flex items-center justify-center gap-2.5 text-[10.5px] sm:text-[11px] uppercase tracking-[0.2em] text-[#64748B] font-medium"
              style={{ fontFamily: "'IBM Plex Mono', monospace" }}
            >
              <span className="w-5 h-px bg-[#64748B]/60" aria-hidden="true" />
              <span>HOW WE HELP YOUR BUSINESS</span>
            </div>

            <h2
              id="services-heading"
              className="mt-3 m-0 font-normal tracking-[-0.025em] text-[#0F172A]"
              style={{
                fontFamily: "'Playfair Display', 'Fraunces', serif",
                fontSize: 'clamp(26px, 3.3vw, 44px)',
                lineHeight: 1.14,
              }}
            >
              Software built to make your{' '}
              <span className="italic">business run smoother.</span>
            </h2>
          </div>
        </Reveal>

        {/* Interactive 3D Fanned Card Deck */}
        <div
          className="relative mx-auto flex items-center justify-center"
          style={{
            height: isMobile ? 'min(58dvh, 390px)' : '470px',
            perspective: '1200px',
          }}
        >
          {SERVICE_CARDS.map((card, idx) => {
            const rel = (idx - activeIndex + total) % total;
            const slot = isMobile ? MOBILE_SLOTS[rel] : DESKTOP_SLOTS[rel];
            const isActive = rel === 0;

            return (
              <motion.article
                key={card.id}
                role="button"
                tabIndex={0}
                aria-label={`${card.title} — ${isActive ? 'Active service' : 'Bring to front'}`}
                aria-pressed={isActive}
                onClick={() => {
                  if (!isActive) setActiveIndex(idx);
                }}
                onKeyDown={(e) => {
                  if ((e.key === 'Enter' || e.key === ' ') && !isActive) {
                    e.preventDefault();
                    setActiveIndex(idx);
                  }
                }}
                drag={isMobile && isActive ? 'x' : false}
                dragConstraints={{ left: 0, right: 0 }}
                dragElastic={0.22}
                onDragEnd={(_, info) => {
                  if (!isMobile || !isActive) return;
                  if (info.offset.x < -45 || info.velocity.x < -280) {
                    handleNext();
                  } else if (info.offset.x > 45 || info.velocity.x > 280) {
                    handlePrev();
                  }
                }}
                animate={{
                  x: slot.x,
                  y: slot.y,
                  scale: slot.scale,
                  rotate: slot.rotate,
                  zIndex: slot.zIndex,
                }}
                whileHover={!isMobile && !isActive ? { y: slot.y - 8 } : undefined}
                transition={{
                  type: 'spring',
                  stiffness: 260,
                  damping: 24,
                }}
                className={`absolute rounded-[20px] p-5 sm:p-6 flex flex-col justify-between select-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F172A] ${
                  isActive ? (isMobile ? 'cursor-grab active:cursor-grabbing' : 'cursor-default') : 'cursor-pointer'
                }`}
                style={{
                  width: isMobile ? 'min(78vw, 290px)' : '340px',
                  maxWidth: '360px',
                  aspectRatio: '3 / 4',
                  backgroundColor: card.bg,
                  boxShadow: '0 24px 48px -12px rgba(15, 23, 42, 0.22)',
                  touchAction: isMobile ? 'pan-y' : 'manipulation',
                }}
              >
                {/* Top 55% Custom Pixel-Mosaic SVG Illustration */}
                <div className="w-full h-[54%] rounded-xl overflow-hidden flex items-center justify-center">
                  {card.renderGraphic()}
                </div>

                {/* Card Copy */}
                <div className="flex-1 flex flex-col justify-end pt-3">
                  <h3
                    className="m-0 mb-2 font-normal tracking-[-0.015em]"
                    style={{
                      fontFamily: "'Playfair Display', 'Fraunces', serif",
                      fontSize: isMobile ? 21 : 24,
                      lineHeight: 1.15,
                      color: card.titleColor,
                    }}
                  >
                    {card.title}
                  </h3>
                  <p
                    className="m-0 mb-3.5 text-[12.5px] sm:text-[13px] leading-[1.52]"
                    style={{
                      fontFamily: "'Inter', sans-serif",
                      color: card.bodyColor,
                    }}
                  >
                    {card.description}
                  </p>
                  <div
                    className="text-[11px] tracking-[0.06em]"
                    style={{
                      fontFamily: "'IBM Plex Mono', monospace",
                      color: card.tagColor,
                    }}
                  >
                    {card.tag}
                  </div>
                </div>
              </motion.article>
            );
          })}
        </div>

        {/* Minimal Counter & Prev/Next Controls */}
        <div className="mt-5 sm:mt-6 flex items-center justify-center gap-4">
          <button
            type="button"
            onClick={handlePrev}
            aria-label="Previous service card"
            className="w-9 h-9 rounded-full flex items-center justify-center border border-[#0F172A]/15 bg-white/80 text-[#0F172A] hover:bg-white hover:border-[#0F172A]/35 transition-colors cursor-pointer"
          >
            <ArrowLeft size={15} />
          </button>

          <span
            className="text-[12px] tracking-[0.16em] text-[#0F172A]/80 min-w-[64px] text-center"
            style={{ fontFamily: "'IBM Plex Mono', monospace" }}
          >
            {String(activeIndex + 1).padStart(2, '0')} / {String(total).padStart(2, '0')}
          </span>

          <button
            type="button"
            onClick={handleNext}
            aria-label="Next service card"
            className="w-9 h-9 rounded-full flex items-center justify-center border border-[#0F172A]/15 bg-white/80 text-[#0F172A] hover:bg-white hover:border-[#0F172A]/35 transition-colors cursor-pointer"
          >
            <ArrowRight size={15} />
          </button>
        </div>
      </div>
    </section>
  );
}
