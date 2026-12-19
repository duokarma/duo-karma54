import { useState, useEffect, useRef, useCallback, type ReactNode } from 'react';
import {
  m as motion,
  AnimatePresence,
  useMotionValue,
  useSpring,
} from 'framer-motion';
import { ArrowUpRight } from 'lucide-react';
import { Reveal } from './ui/Reveal';

interface LedgerService {
  number: string;
  category: string;
  title: string;
  summary: string;
  impactPill: string;
  overview: string;
  included: string[];
  outcome: string;
  renderDiagram: () => ReactNode;
}

const LEDGER_SERVICES: LedgerService[] = [
  {
    number: '01',
    category: 'CORE OPERATIONS',
    title: 'Custom Business Software',
    summary:
      'Replace messy spreadsheets with one unified system built around your daily workflows.',
    impactPill: 'Saves 15+ hrs/week',
    overview:
      'When your team outgrows scattered spreadsheets and disconnected tools, we build one central system tailored to how your business actually operates—from approvals to daily reporting.',
    included: [
      'Custom internal dashboards and staff portals',
      'Role-based access for owners, managers, and teams',
      'Automated daily reports and audit trails',
      'Structured database built for long-term growth',
    ],
    outcome: 'One source of truth for daily operations with zero duplicate data entry.',
    renderDiagram: () => (
      <svg viewBox="0 0 220 110" className="w-full h-full" aria-hidden="true">
        <rect x="20" y="20" width="54" height="70" rx="4" fill="none" stroke="#8E8D8A" strokeWidth="1" />
        <line x1="28" y1="36" x2="66" y2="36" stroke="#C8B392" strokeWidth="1.2" />
        <line x1="28" y1="50" x2="58" y2="50" stroke="#F4F2ED" strokeOpacity="0.45" strokeWidth="1" />
        <line x1="28" y1="64" x2="62" y2="64" stroke="#F4F2ED" strokeOpacity="0.45" strokeWidth="1" />
        <path d="M 74 55 H 104" stroke="#C8B392" strokeWidth="1.2" strokeDasharray="3 3" />
        <rect x="104" y="18" width="96" height="32" rx="4" fill="#18181C" stroke="#C8B392" strokeWidth="1.1" />
        <circle cx="118" cy="34" r="3" fill="#C8B392" />
        <line x1="128" y1="34" x2="184" y2="34" stroke="#F4F2ED" strokeWidth="1.1" strokeOpacity="0.8" />
        <rect x="104" y="60" width="96" height="32" rx="4" fill="none" stroke="#F4F2ED" strokeOpacity="0.35" strokeWidth="1" />
        <circle cx="118" cy="76" r="3" fill="#F4F2ED" fillOpacity="0.7" />
        <line x1="128" y1="76" x2="176" y2="76" stroke="#8E8D8A" strokeWidth="1" />
      </svg>
    ),
  },
  {
    number: '02',
    category: 'WEB PLATFORMS',
    title: 'Websites & Customer Portals',
    summary:
      'Fast, reliable web apps and client portals where customers can book, track, and pay online.',
    impactPill: '24/7 Self-Service',
    overview:
      'Give your clients a polished online experience where they can browse services, book appointments, check order or project status, and complete payments without calling your desk.',
    included: [
      'High-speed editorial websites and landing pages',
      'Self-service client portals and booking calendars',
      'Online invoicing and payment gateway integration',
      'Mobile-friendly, search-ready architecture',
    ],
    outcome: 'Higher conversion rates and fewer routine support calls for your staff.',
    renderDiagram: () => (
      <svg viewBox="0 0 220 110" className="w-full h-full" aria-hidden="true">
        <rect x="22" y="14" width="176" height="82" rx="6" fill="none" stroke="#F4F2ED" strokeOpacity="0.45" strokeWidth="1" />
        <line x1="22" y1="30" x2="198" y2="30" stroke="#F4F2ED" strokeOpacity="0.2" strokeWidth="1" />
        <circle cx="34" cy="22" r="2" fill="#C8B392" />
        <circle cx="42" cy="22" r="2" fill="#8E8D8A" />
        <rect x="34" y="40" width="66" height="44" rx="3" fill="#18181C" stroke="#C8B392" strokeWidth="1" />
        <rect x="110" y="40" width="76" height="18" rx="3" fill="none" stroke="#8E8D8A" strokeWidth="1" />
        <rect x="110" y="66" width="76" height="18" rx="3" fill="none" stroke="#F4F2ED" strokeOpacity="0.35" strokeWidth="1" />
      </svg>
    ),
  },
  {
    number: '03',
    category: 'MOBILE EXPERIENCE',
    title: 'Mobile Apps for Teams & Customers',
    summary:
      'Dependable iOS & Android apps for field teams on-site and customers on the go.',
    impactPill: 'Live Field Sync',
    overview:
      'Equip on-site staff, drivers, or technicians with fast handheld apps—and give customers a smooth mobile experience that stays synced with your main office in real time.',
    included: [
      'iOS and Android apps with intuitive touch layouts',
      'Offline-resilient field check-ins and updates',
      'Push notifications and instant status alerts',
      'Real-time sync with your central office dashboard',
    ],
    outcome: 'Faster field execution and instant visibility from any location.',
    renderDiagram: () => (
      <svg viewBox="0 0 220 110" className="w-full h-full" aria-hidden="true">
        <rect x="82" y="10" width="56" height="90" rx="9" fill="#18181C" stroke="#F4F2ED" strokeOpacity="0.6" strokeWidth="1.1" />
        <line x1="102" y1="18" x2="118" y2="18" stroke="#8E8D8A" strokeWidth="1.4" strokeLinecap="round" />
        <rect x="90" y="28" width="40" height="18" rx="2.5" fill="none" stroke="#C8B392" strokeWidth="1" />
        <rect x="90" y="52" width="18" height="18" rx="2.5" fill="#C8B392" fillOpacity="0.2" stroke="#C8B392" strokeWidth="0.9" />
        <rect x="112" y="52" width="18" height="18" rx="2.5" fill="none" stroke="#8E8D8A" strokeWidth="0.9" />
        <line x1="90" y1="80" x2="130" y2="80" stroke="#F4F2ED" strokeOpacity="0.4" strokeWidth="1.2" />
        <path d="M 32 55 H 74 M 146 55 H 188" stroke="#8E8D8A" strokeWidth="1" strokeDasharray="3 3" />
      </svg>
    ),
  },
  {
    number: '04',
    category: 'AUTOMATION & AI',
    title: 'Automated Workflows & AI Tools',
    summary:
      'Connect your tools and automate repetitive admin work so your team focuses on growth.',
    impactPill: '3× Faster Response',
    overview:
      'Eliminate hours of copy-pasting, manual follow-ups, and lead sorting with practical AI assistants and automated workflows that run reliably in the background.',
    included: [
      'Custom AI website & support assistants',
      'Automated lead qualification and calendar booking',
      'Scheduled follow-ups via email or WhatsApp',
      'Background tasks replacing manual admin chores',
    ],
    outcome: 'Consistent customer follow-ups and dramatically lower operational overhead.',
    renderDiagram: () => (
      <svg viewBox="0 0 220 110" className="w-full h-full" aria-hidden="true">
        <circle cx="44" cy="34" r="8" fill="none" stroke="#8E8D8A" strokeWidth="1.1" />
        <circle cx="44" cy="76" r="8" fill="none" stroke="#8E8D8A" strokeWidth="1.1" />
        <rect x="94" y="39" width="32" height="32" rx="6" fill="#18181C" stroke="#C8B392" strokeWidth="1.2" />
        <circle cx="110" cy="55" r="4" fill="#C8B392" />
        <circle cx="176" cy="55" r="10" fill="none" stroke="#F4F2ED" strokeOpacity="0.7" strokeWidth="1.2" />
        <path d="M 52 36 L 94 50 M 52 74 L 94 60 M 126 55 H 166" stroke="#C8B392" strokeOpacity="0.7" strokeWidth="1.1" />
      </svg>
    ),
  },
  {
    number: '05',
    category: 'INFRASTRUCTURE',
    title: 'Reliable Systems & Integrations',
    summary:
      'Unify your CRM, billing, and inventory so data syncs automatically with zero manual re-entry.',
    impactPill: '100% Data Sync',
    overview:
      'Stop juggling separate systems for sales, stock, and accounting. We connect your existing tools—or build a unified platform—so updates flow everywhere automatically.',
    included: [
      'Unified CRM, ERP, inventory, and billing sync',
      'Reliable third-party API & webhook connections',
      'Automated daily backups and security controls',
      'Cloud hosting engineered for 99.9% uptime',
    ],
    outcome: 'Accurate numbers across every department without manual reconciliation.',
    renderDiagram: () => (
      <svg viewBox="0 0 220 110" className="w-full h-full" aria-hidden="true">
        <rect x="28" y="22" width="44" height="24" rx="3" fill="none" stroke="#F4F2ED" strokeOpacity="0.55" strokeWidth="1" />
        <rect x="148" y="22" width="44" height="24" rx="3" fill="none" stroke="#F4F2ED" strokeOpacity="0.55" strokeWidth="1" />
        <rect x="88" y="64" width="44" height="26" rx="3" fill="#18181C" stroke="#C8B392" strokeWidth="1.1" />
        <path d="M 72 34 H 148 M 50 46 V 77 H 88 M 170 46 V 77 H 132" fill="none" stroke="#C8B392" strokeOpacity="0.65" strokeWidth="1.1" />
      </svg>
    ),
  },
  {
    number: '06',
    category: 'DESIGN & GROWTH',
    title: 'UI/UX Design & Performance',
    summary:
      'Clean, easy-to-use interfaces engineered to load fast and convert visitors into clients.',
    impactPill: 'Sub-Second Loads',
    overview:
      'Great software only works if people enjoy using it. We design clear, approachable interfaces and optimize load speed and search structure so every interaction feels effortless.',
    included: [
      'User-friendly wireframes and reusable design systems',
      'Core Web Vitals and speed optimization',
      'Technical SEO and clean page structure',
      'Ongoing updates and production monitoring',
    ],
    outcome: 'Software your team adopts immediately and websites that rank and convert.',
    renderDiagram: () => (
      <svg viewBox="0 0 220 110" className="w-full h-full" aria-hidden="true">
        <line x1="28" y1="84" x2="192" y2="84" stroke="#F4F2ED" strokeOpacity="0.25" strokeWidth="1" />
        <path
          d="M 32 76 L 74 62 L 114 48 L 152 34 L 188 22"
          fill="none"
          stroke="#C8B392"
          strokeWidth="1.4"
        />
        {[
          [32, 76],
          [74, 62],
          [114, 48],
          [152, 34],
          [188, 22],
        ].map(([cx, cy]) => (
          <circle key={`${cx}-${cy}`} cx={cx} cy={cy} r="3" fill="#F4F2ED" stroke="#0A0A0B" strokeWidth="1" />
        ))}
      </svg>
    ),
  },
];

const FRACTAL_GRAIN_BG = `url("data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E")`;

export function Stats() {
  const sectionRef = useRef<HTMLElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const mouseNormRef = useRef({ x: 0, y: 0 });

  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);
  const [wipeDir, setWipeDir] = useState<'top' | 'bottom'>('top');
  const [expandedIdx, setExpandedIdx] = useState<number | null>(null);
  const [isMobile, setIsMobile] = useState(false);
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);

  // Physics-driven floating preview card position (desktop only)
  const rawMouseX = useMotionValue(-999);
  const rawMouseY = useMotionValue(-999);
  const smoothX = useSpring(rawMouseX, { stiffness: 260, damping: 26, mass: 0.4 });
  const smoothY = useSpring(rawMouseY, { stiffness: 260, damping: 26, mass: 0.4 });

  useEffect(() => {
    const mobileMq = window.matchMedia('(max-width: 767px)');
    const motionMq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const syncMobile = () => setIsMobile(mobileMq.matches);
    const syncMotion = () => setPrefersReducedMotion(motionMq.matches);
    syncMobile();
    syncMotion();
    mobileMq.addEventListener('change', syncMobile);
    motionMq.addEventListener('change', syncMotion);
    return () => {
      mobileMq.removeEventListener('change', syncMobile);
      motionMq.removeEventListener('change', syncMotion);
    };
  }, []);

  // Architectural Light 60fps Canvas Background
  useEffect(() => {
    const section = sectionRef.current;
    const canvas = canvasRef.current;
    if (!section || !canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let W = 0;
    let H = 0;
    let isVisible = true;
    let rafId = 0;
    let lastTime = performance.now();
    let elapsed = 0;

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      W = Math.max(1, section.clientWidth);
      H = Math.max(1, section.clientHeight);
      canvas.width = Math.round(W * dpr);
      canvas.height = Math.round(H * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();

    const resizeObs =
      typeof ResizeObserver !== 'undefined' ? new ResizeObserver(resize) : null;
    resizeObs?.observe(section);
    window.addEventListener('resize', resize);

    const io =
      typeof IntersectionObserver !== 'undefined'
        ? new IntersectionObserver(
            ([entry]) => {
              isVisible = Boolean(entry?.isIntersecting);
            },
            { threshold: 0 }
          )
        : null;
    io?.observe(section);

    const drawFrame = (timeSec: number) => {
      ctx.clearRect(0, 0, W, H);
      const px = mouseNormRef.current.x * 28;
      const py = mouseNormRef.current.y * 18;

      const shafts = [
        { xRatio: 0.22, width: 220, speed: 0.22, phase: 0.0, alpha: 0.055 },
        { xRatio: 0.54, width: 300, speed: 0.16, phase: 2.1, alpha: 0.07 },
        { xRatio: 0.82, width: 190, speed: 0.25, phase: 4.2, alpha: 0.045 },
      ];

      shafts.forEach((shaft) => {
        const drift = Math.sin(timeSec * shaft.speed + shaft.phase) * 45;
        const breathe = 0.85 + 0.15 * Math.sin(timeSec * (shaft.speed * 1.4) + shaft.phase);
        const cx = W * shaft.xRatio + drift + px;
        const topX = cx - H * 0.26;
        const botX = cx + H * 0.18 + py * 0.5;

        const grad = ctx.createLinearGradient(
          topX - shaft.width * 0.5,
          0,
          botX + shaft.width * 0.5,
          H
        );
        grad.addColorStop(0, `rgba(244, 242, 237, ${(shaft.alpha * breathe).toFixed(4)})`);
        grad.addColorStop(0.5, `rgba(200, 179, 146, ${(shaft.alpha * 0.78 * breathe).toFixed(4)})`);
        grad.addColorStop(1, 'rgba(10, 10, 11, 0)');

        ctx.save();
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.moveTo(topX - shaft.width * 0.45, 0);
        ctx.lineTo(topX + shaft.width * 0.45, 0);
        ctx.lineTo(botX + shaft.width * 0.75, H);
        ctx.lineTo(botX - shaft.width * 0.75, H);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      });
    };

    if (prefersReducedMotion) {
      drawFrame(0);
    } else {
      const loop = (now: number) => {
        const dt = Math.max(0, Math.min(0.05, (now - lastTime) / 1000));
        lastTime = now;
        if (isVisible) {
          elapsed += dt;
          drawFrame(elapsed);
        }
        rafId = requestAnimationFrame(loop);
      };
      rafId = requestAnimationFrame(loop);
    }

    return () => {
      cancelAnimationFrame(rafId);
      resizeObs?.disconnect();
      io?.disconnect();
      window.removeEventListener('resize', resize);
    };
  }, [prefersReducedMotion]);

  const scrollToContact = useCallback(() => {
    const el = document.getElementById('footer');
    if (!el) return;
    const headerHeight = document.querySelector('header')?.getBoundingClientRect().height ?? 84;
    const top = Math.max(0, el.getBoundingClientRect().top + window.scrollY - (headerHeight + 8));
    window.scrollTo({ top, behavior: 'smooth' });
  }, []);

  const handleSectionMouseMove = (e: React.MouseEvent<HTMLElement>) => {
    if (isMobile) return;
    const rect = e.currentTarget.getBoundingClientRect();
    mouseNormRef.current = {
      x: ((e.clientX - rect.left) / Math.max(1, rect.width)) * 2 - 1,
      y: ((e.clientY - rect.top) / Math.max(1, rect.height)) * 2 - 1,
    };
    rawMouseX.set(e.clientX + 24);
    rawMouseY.set(e.clientY - 90);
  };

  const hoveredService = hoveredIdx !== null ? LEDGER_SERVICES[hoveredIdx] : null;

  return (
    <section
      ref={sectionRef}
      id="services"
      aria-labelledby="services-heading"
      onMouseMove={handleSectionMouseMove}
      onMouseLeave={() => setHoveredIdx(null)}
      className="relative overflow-hidden px-[5%] py-16 sm:py-24 lg:py-28 border-b border-white/[0.08]"
      style={{
        backgroundColor: '#0A0A0B',
        color: '#F4F2ED',
      }}
    >
      {/* Architectural Light Animated Canvas */}
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 w-full h-full"
      />

      {/* Matte Anodized Fractal-Noise Texture (3%) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-[0.03]"
        style={{ backgroundImage: FRACTAL_GRAIN_BG }}
      />

      <div className="relative z-10 mx-auto max-w-[1220px]">
        {/* Section Header: 2-Column Split on Desktop */}
        <Reveal>
          <div className="mb-10 sm:mb-14 lg:mb-16 grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-10 items-end">
            <div className="lg:col-span-7">
              <div
                className="flex items-center gap-2.5 text-[11px] uppercase tracking-[0.22em] text-[#C8B392] mb-4"
                style={{ fontFamily: "'JetBrains Mono', 'IBM Plex Mono', monospace" }}
              >
                <span className="w-5 h-px bg-[#C8B392]/75" aria-hidden="true" />
                <span>HOW WE HELP YOUR BUSINESS</span>
              </div>

              <h2
                id="services-heading"
                className="m-0 font-normal tracking-[-0.02em] text-[#F4F2ED]"
                style={{
                  fontFamily: "'Cormorant Garamond', 'Fraunces', serif",
                  fontSize: 'clamp(34px, 4.4vw, 56px)',
                  lineHeight: 1.06,
                }}
              >
                Software built to make your{' '}
                <span className="italic text-[#C8B392]">business run smoother.</span>
              </h2>
            </div>

            <div className="lg:col-span-5 lg:pb-1">
              <p
                className="m-0 text-[14.5px] sm:text-[15.5px] leading-[1.65] text-[#8E8D8A] max-w-[440px]"
                style={{ fontFamily: "'Inter', sans-serif" }}
              >
                We build custom software, web platforms, and mobile apps that save your team hours of manual work every single day.
              </p>
            </div>
          </div>
        </Reveal>

        {/* Interactive Services Ledger (6 Crisp Hairline-Separated Rows) */}
        <div className="border-t border-white/[0.08]">
          {LEDGER_SERVICES.map((service, idx) => {
            const isHovered = hoveredIdx === idx;
            const isExpanded = expandedIdx === idx;

            return (
              <div
                key={service.number}
                className="border-b border-white/[0.08]"
              >
                {/* Interactive Row Trigger */}
                <button
                  type="button"
                  aria-expanded={isExpanded}
                  onMouseEnter={(e) => {
                    if (isMobile) return;
                    const rect = e.currentTarget.getBoundingClientRect();
                    setWipeDir(e.clientY < rect.top + rect.height / 2 ? 'top' : 'bottom');
                    setHoveredIdx(idx);
                  }}
                  onMouseLeave={() => {
                    if (!isMobile) setHoveredIdx((prev) => (prev === idx ? null : prev));
                  }}
                  onClick={() => setExpandedIdx((prev) => (prev === idx ? null : idx))}
                  className="group relative w-full text-left overflow-hidden py-4 sm:py-6 md:py-7 px-2 sm:px-4 cursor-pointer focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#C8B392]"
                >
                  {/* Directional Ink-Wipe Fill */}
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 bg-[#121215] transition-transform duration-300 ease-out"
                    style={{
                      transform:
                        isHovered || isExpanded
                          ? 'translateY(0%)'
                          : wipeDir === 'top'
                            ? 'translateY(-101%)'
                            : 'translateY(101%)',
                    }}
                  />

                  <div className="relative z-10 flex items-center justify-between gap-4 md:grid md:grid-cols-12 md:gap-6">
                    {/* Index + Category */}
                    <div className="flex items-center gap-3 md:col-span-3">
                      <span
                        className="text-[11px] sm:text-[12px] tracking-[0.18em] transition-colors duration-200"
                        style={{
                          fontFamily: "'JetBrains Mono', 'IBM Plex Mono', monospace",
                          color: isHovered || isExpanded ? '#C8B392' : '#8E8D8A',
                        }}
                      >
                        {service.number}
                      </span>
                      <span
                        className="hidden md:inline-block text-[11px] uppercase tracking-[0.18em] text-[#8E8D8A]"
                        style={{ fontFamily: "'JetBrains Mono', 'IBM Plex Mono', monospace" }}
                      >
                        / {service.category}
                      </span>
                    </div>

                    {/* Serif Title (nudges 8px right on hover) */}
                    <div className="flex-1 md:col-span-4 min-w-0">
                      <h3
                        className={`m-0 font-normal tracking-[-0.015em] text-[#F4F2ED] transition-transform duration-300 ${
                          isHovered && !isMobile ? 'translate-x-2' : 'translate-x-0'
                        }`}
                        style={{
                          fontFamily: "'Cormorant Garamond', 'Fraunces', serif",
                          fontSize: isMobile ? 21 : 'clamp(22px, 2.2vw, 29px)',
                          lineHeight: 1.18,
                          color: isExpanded ? '#C8B392' : '#F4F2ED',
                        }}
                      >
                        {service.title}
                      </h3>
                    </div>

                    {/* Plain-English Summary (Desktop/Tablet) */}
                    <div className="hidden md:block md:col-span-4">
                      <p
                        className="m-0 text-[13.5px] leading-[1.55] text-[#8E8D8A]"
                        style={{ fontFamily: "'Inter', sans-serif" }}
                      >
                        {service.summary}
                      </p>
                    </div>

                    {/* Kinetic Slot-Machine Arrow / Expand Indicator */}
                    <div className="md:col-span-1 flex justify-end shrink-0">
                      <span
                        aria-hidden="true"
                        className={`relative inline-flex items-center justify-center w-8 h-8 sm:w-9 sm:h-9 rounded-full border overflow-hidden transition-colors duration-200 ${
                          isHovered || isExpanded
                            ? 'border-[#C8B392]/60 text-[#C8B392]'
                            : 'border-white/[0.12] text-[#F4F2ED]/70'
                        }`}
                      >
                        <span
                          className={`inline-flex items-center justify-center transition-transform duration-300 ${
                            isExpanded ? 'rotate-45' : 'rotate-0'
                          }`}
                        >
                          <ArrowUpRight
                            size={15}
                            className={`transition-transform duration-300 ${
                              isHovered && !isExpanded && !isMobile
                                ? 'translate-x-4 -translate-y-4 opacity-0'
                                : 'translate-x-0 translate-y-0 opacity-100'
                            }`}
                          />
                          {!isExpanded && !isMobile && (
                            <ArrowUpRight
                              size={15}
                              className={`absolute transition-transform duration-300 ${
                                isHovered
                                  ? 'translate-x-0 translate-y-0 opacity-100'
                                  : '-translate-x-4 translate-y-4 opacity-0'
                              }`}
                            />
                          )}
                        </span>
                      </span>
                    </div>
                  </div>
                </button>

                {/* 3-Column Accordion Brief Drawer */}
                <AnimatePresence initial={false}>
                  {isExpanded && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
                      className="overflow-hidden bg-[#121215] border-t border-white/[0.06]"
                    >
                      <div className="px-3 sm:px-6 py-6 sm:py-8 grid grid-cols-1 md:grid-cols-12 gap-6 md:gap-8">
                        {/* Column 1: Plain-English Overview */}
                        <div className="md:col-span-4">
                          <div
                            className="text-[11px] uppercase tracking-[0.18em] text-[#C8B392] mb-2.5"
                            style={{ fontFamily: "'JetBrains Mono', 'IBM Plex Mono', monospace" }}
                          >
                            OVERVIEW
                          </div>
                          <p
                            className="m-0 text-[13.5px] leading-[1.65] text-[#F4F2ED]/90"
                            style={{ fontFamily: "'Inter', sans-serif" }}
                          >
                            {service.overview}
                          </p>
                        </div>

                        {/* Column 2: What's Included */}
                        <div className="md:col-span-4">
                          <div
                            className="text-[11px] uppercase tracking-[0.18em] text-[#C8B392] mb-2.5"
                            style={{ fontFamily: "'JetBrains Mono', 'IBM Plex Mono', monospace" }}
                          >
                            WHAT&apos;S INCLUDED
                          </div>
                          <ul className="list-none p-0 m-0 space-y-2">
                            {service.included.map((item) => (
                              <li
                                key={item}
                                className="flex items-start gap-2.5 text-[13px] leading-[1.5] text-[#8E8D8A]"
                                style={{ fontFamily: "'Inter', sans-serif" }}
                              >
                                <span className="text-[#C8B392] mt-0.5">—</span>
                                <span>{item}</span>
                              </li>
                            ))}
                          </ul>
                        </div>

                        {/* Column 3: Business Outcome & CTA */}
                        <div className="md:col-span-4 flex flex-col justify-between gap-5">
                          <div>
                            <div
                              className="text-[11px] uppercase tracking-[0.18em] text-[#C8B392] mb-2.5"
                              style={{ fontFamily: "'JetBrains Mono', 'IBM Plex Mono', monospace" }}
                            >
                              BUSINESS OUTCOME
                            </div>
                            <p
                              className="m-0 text-[13.5px] leading-[1.6] text-[#F4F2ED]/90"
                              style={{ fontFamily: "'Inter', sans-serif" }}
                            >
                              {service.outcome}
                            </p>
                          </div>

                          <div>
                            <button
                              type="button"
                              onClick={scrollToContact}
                              className="inline-flex items-center gap-2 text-[12px] uppercase tracking-[0.14em] text-[#C8B392] hover:text-[#F4F2ED] transition-colors cursor-pointer"
                              style={{ fontFamily: "'JetBrains Mono', 'IBM Plex Mono', monospace" }}
                            >
                              <span>Discuss this service →</span>
                            </button>
                          </div>
                        </div>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            );
          })}
        </div>
      </div>

      {/* Physics-Driven Floating Preview Card (Desktop Only) */}
      {!isMobile && !prefersReducedMotion && (
        <AnimatePresence>
          {hoveredService && expandedIdx !== hoveredIdx && (
            <motion.div
              aria-hidden="true"
              initial={{ opacity: 0, scale: 0.94 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.94 }}
              transition={{ duration: 0.18, ease: 'easeOut' }}
              className="pointer-events-none fixed top-0 left-0 z-40 w-[250px] rounded-xl bg-[#121215] border border-white/[0.1] p-3.5 shadow-[0_24px_48px_-14px_rgba(0,0,0,0.75)]"
              style={{
                x: smoothX,
                y: smoothY,
              }}
            >
              <div className="flex items-center justify-between mb-2">
                <span
                  className="text-[10px] uppercase tracking-[0.18em] text-[#8E8D8A]"
                  style={{ fontFamily: "'JetBrains Mono', 'IBM Plex Mono', monospace" }}
                >
                  {hoveredService.number} · {hoveredService.category}
                </span>
              </div>

              <div className="w-full h-[110px] rounded-lg bg-[#0A0A0B] border border-white/[0.06] flex items-center justify-center p-2">
                {hoveredService.renderDiagram()}
              </div>

              <div className="mt-2.5 flex items-center justify-between">
                <span
                  className="inline-block px-2.5 py-0.5 rounded-full text-[10.5px] tracking-[0.06em] bg-[#C8B392]/12 text-[#C8B392] border border-[#C8B392]/25"
                  style={{ fontFamily: "'JetBrains Mono', 'IBM Plex Mono', monospace" }}
                >
                  {hoveredService.impactPill}
                </span>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      )}
    </section>
  );
}
