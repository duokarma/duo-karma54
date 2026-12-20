import { useState, useRef, useEffect, useCallback } from 'react';
import { createPortal } from 'react-dom';
import {
  m as motion,
  AnimatePresence,
  useMotionValue,
  useMotionValueEvent,
  useScroll,
  useTransform,
  useSpring,
  animate,
  type MotionValue,
} from 'framer-motion';
import { Eyebrow } from './ui/Eyebrow';
import { Reveal } from './ui/Reveal';

interface SystemModule {
  id: string;
  index: string;
  name: string;
  category: string;
  client?: {
    name: string;
    logo?: string;
    tag: string;
  };
  summary: string;
  outcome: string;
  deliverables: string[];
  impact: string;
}

const MODULES: SystemModule[] = [
  {
    id: 'erp',
    index: '01',
    name: 'ERP & Business Management',
    category: 'Operations & ERP',
    client: {
      name: 'Unified Business Suite',
      tag: 'Internal Operations System',
    },
    summary: 'Business operations, inventory, finance, employees, sales and reporting.',
    outcome:
      'A complete internal business management platform unifying daily operations, inventory control, financial records, employee workflows, sales tracking, and executive reporting in one secure dashboard.',
    deliverables: [
      'Secure role-based admin dashboard for owners and authorized staff',
      'Inventory, supplier, and stock movement management modules',
      'Finance, invoicing, expense tracking, and sales reporting',
      'Employee management with custom operational workflows and automation',
    ],
    impact: 'Centralized operations and real-time business reporting across every department.',
  },
  {
    id: 'crm',
    index: '02',
    name: 'CRM & Customer Management',
    category: 'Sales & Pipelines',
    client: {
      name: 'Client Relationship Suite',
      tag: 'Pipeline & Follow-Ups',
    },
    summary: 'Leads, customers, sales pipelines, follow-ups and customer relationships.',
    outcome:
      'Connects your public inquiry touchpoints to an internal CRM dashboard where teams track leads, manage customer profiles, run structured sales pipelines, and stay on top of every follow-up.',
    deliverables: [
      'Public-facing website lead capture synced directly to your CRM',
      'Visual sales pipelines customized to your business stages',
      'Customer profiles, interaction logs, and enquiry history',
      'Automated follow-up reminders and team assignment workflows',
    ],
    impact: 'Organized lead pipelines and consistent customer follow-ups from one system.',
  },
  {
    id: 'farmhouse',
    index: '03',
    name: 'Farmhouse & Property Booking',
    category: 'Website & Reservations',
    client: {
      name: 'Direct Booking Platform',
      tag: 'Website + Admin System',
    },
    summary: 'Property websites, availability calendars, reservations and payment management.',
    outcome:
      'Combines a high-converting property showcase website with a secure admin dashboard for managing live availability calendars, guest reservations, seasonal pricing, and payments.',
    deliverables: [
      'Public-facing property website with photo galleries and instant enquiry',
      'Live availability calendar with date-blocking and reservation rules',
      'Internal admin dashboard for bookings, guest records, and check-ins',
      'Payment management, booking confirmations, and automated notifications',
    ],
    impact: 'Direct guest reservations and streamlined property management without calendar overlaps.',
  },
  {
    id: 'gym',
    index: '04',
    name: 'Gym & Fitness Management',
    category: 'Website & Operations',
    client: {
      name: 'Fitness Operations Suite',
      tag: 'Website + Admin System',
    },
    summary: 'Gym websites, memberships, subscriptions, attendance, trainers and payments.',
    outcome:
      'Pairs a public gym website for plan discovery and enquiries with an internal operations dashboard built to manage memberships, recurring subscriptions, attendance, trainers, and payments.',
    deliverables: [
      'Public-facing gym website showcasing plans, programs, and enquiries',
      'Membership and subscription lifecycle management in the admin dashboard',
      'Daily member attendance tracking and renewal alerts',
      'Trainer management, payment tracking, and revenue reporting',
    ],
    impact: 'Connected member acquisition and full internal gym operations under one roof.',
  },
  {
    id: 'salon',
    index: '05',
    name: 'Salon & Beauty Management',
    category: 'Website & Booking',
    client: {
      name: 'WOW Salons',
      logo: '/apps/wow-salon-logo.webp',
      tag: 'Web & Branch Portal',
    },
    summary: 'Salon websites, service listings, appointments, staff, customers and billing.',
    outcome:
      'A complete salon solution combining a customer-facing website and service catalog with an internal management dashboard for appointments, staff coordination, client history, and billing.',
    deliverables: [
      'Public salon website with curated service listings and appointment requests',
      'Internal admin dashboard for scheduling and multi-staff coordination',
      'Customer profiles, visit records, and automated appointment reminders',
      'Integrated billing, invoicing, and daily sales reporting',
    ],
    impact: 'Seamless client booking experience backed by structured salon administration.',
  },
  {
    id: 'industrial',
    index: '06',
    name: 'Industrial & Manufacturing Systems',
    category: 'Production & Tracking',
    client: {
      name: 'Industrial Operations',
      tag: 'Website + Admin System',
    },
    summary: 'Industrial websites, production management, inventory, orders, workforce and operational tracking.',
    outcome:
      'Pairs a credible industrial company website with an internal operational dashboard engineered to coordinate production runs, raw material inventory, orders, workforce schedules, and reporting.',
    deliverables: [
      'Public-facing industrial website for capabilities and buyer enquiries',
      'Production workflow and batch/order status management dashboard',
      'Raw material and finished goods inventory tracking modules',
      'Workforce coordination, operational logs, and management reporting',
    ],
    impact: 'End-to-end operational visibility from factory floor tracking to order delivery.',
  },
  {
    id: 'education',
    index: '07',
    name: 'Education Consultancy Systems',
    category: 'Admissions & CRM',
    client: {
      name: 'Pathway Consultancy',
      logo: '/apps/pathway-logo.png',
      tag: 'Web & Admin Portal',
    },
    summary: 'Consultancy websites, student enquiries, applications, admissions, documentation and follow-ups.',
    outcome:
      'Combines a public consultancy website for student discovery with a dedicated internal portal to manage student enquiries, university applications, admissions stages, documentation, and counsellor follow-ups.',
    deliverables: [
      'Public consultancy website for programs, guidance, and student enquiries',
      'Internal admin dashboard for tracking applications and admissions pipelines',
      'Structured student documentation checklists and status tracking',
      'Automated follow-up workflows and counsellor task management',
    ],
    impact: 'Structured student journey management from initial enquiry through admission.',
  },
  {
    id: 'retail',
    index: '08',
    name: 'Retail & Local Shop Systems',
    category: 'Storefront & Inventory',
    client: {
      name: 'Commerce Operations',
      tag: 'Storefront + Admin System',
    },
    summary: 'Local business websites, online storefronts, products, orders, inventory and sales dashboards.',
    outcome:
      'Gives retail and local businesses a fast online storefront paired with a secure internal admin dashboard for managing products, customer orders, live inventory, and daily sales analytics.',
    deliverables: [
      'Public local business website and responsive online storefront',
      'Product catalog, pricing, and category management console',
      'Order fulfillment workflows synchronized with inventory counts',
      'Sales dashboard with customer records, payments, and reporting',
    ],
    impact: 'Unified online storefront and back-office inventory and sales control.',
  },
  {
    id: 'restaurant',
    index: '09',
    name: 'Restaurant & Hospitality Systems',
    category: 'Website & POS',
    client: {
      name: 'Hospitality Suite',
      tag: 'Website + POS Console',
    },
    summary: 'Restaurant websites, POS, orders, tables, menus and business reporting.',
    outcome:
      'Unites a public restaurant website and digital menu with an internal hospitality console covering POS billing, order workflows, table management, menu control, and daily business reporting.',
    deliverables: [
      'Public restaurant website with digital menus and table reservation enquiries',
      'Internal POS and order management dashboard for floor and counter staff',
      'Table status tracking and centralized menu/pricing management',
      'Daily sales, payment summaries, and operational business reporting',
    ],
    impact: 'Connected guest-facing presence and streamlined restaurant floor operations.',
  },
];

interface RolodexCardProps {
  module: SystemModule;
  index: number;
  total: number;
  cardWidth: number;
  cardHeight: number;
  isCompact: boolean;
  prefersReducedMotion: boolean;
  activeIndex: MotionValue<number>;
  onSelect: (m: SystemModule) => void;
}

const ARCHITECTURAL_GRID_STYLE = {
  backgroundColor: '#F5F3EE',
  backgroundImage:
    'linear-gradient(to right, rgba(26, 25, 23, 0.045) 1px, transparent 1px), linear-gradient(to bottom, rgba(26, 25, 23, 0.045) 1px, transparent 1px)',
  backgroundSize: '28px 28px',
};

function RolodexCard({
  module: m,
  index,
  total,
  cardWidth,
  cardHeight,
  isCompact,
  prefersReducedMotion,
  activeIndex,
  onSelect,
}: RolodexCardProps) {
  const x = useTransform(activeIndex, (curr) => {
    const offset = index - curr;
    if (isCompact) {
      if (offset < 0) return offset * 28;
      return 0;
    }
    if (offset >= 0) return Math.min(offset, 3.5) * 22;
    return offset * 30;
  });

  const y = useTransform(activeIndex, (curr) => {
    const offset = index - curr;
    if (offset >= 0) return -Math.min(offset, 3.5) * (isCompact ? 12 : 20);
    return Math.abs(offset) * (isCompact ? 80 : 140);
  });

  const scale = useTransform(activeIndex, (curr) => {
    if (prefersReducedMotion) return index === Math.round(curr) ? 1 : 0.94;
    const offset = index - curr;
    if (offset >= 0) return Math.max(0.76, 1 - offset * 0.06);
    return 1 + Math.min(1, Math.abs(offset)) * 0.04;
  });

  const opacity = useTransform(activeIndex, (curr) => {
    const offset = index - curr;
    if (offset < 0) return Math.max(0, 1 - Math.abs(offset) * 1.45);
    if (offset <= 1) return 1 - offset * 0.35;
    if (offset <= 2) return 0.65 - (offset - 1) * 0.3;
    return Math.max(0, 0.35 - (offset - 2) * 0.25);
  });

  const filter = useTransform(activeIndex, (curr) => {
    if (prefersReducedMotion) return 'blur(0px)';
    const offset = index - curr;
    if (offset < 0) {
      return `blur(${Math.min(3, Math.abs(offset) * 2.5).toFixed(2)}px)`;
    }
    if (offset <= 0.15) return 'blur(0px)';
    if (offset <= 1) return `blur(${(offset * 1).toFixed(2)}px)`;
    if (offset <= 2) return `blur(${(1 + (offset - 1) * 1.5).toFixed(2)}px)`;
    return `blur(${Math.min(4, 2.5 + (offset - 2) * 1).toFixed(2)}px)`;
  });

  const rotateY = useTransform(activeIndex, (curr) => {
    if (isCompact || prefersReducedMotion) return 0;
    const offset = index - curr;
    if (offset < 0) return -8 + Math.max(-6, offset * 6);
    return -8;
  });

  const rotateX = useTransform(activeIndex, (curr) => {
    if (isCompact || prefersReducedMotion) return 0;
    const offset = index - curr;
    if (offset < 0) return 4 - Math.min(12, Math.abs(offset) * 12);
    return 4;
  });

  const zIndex = useTransform(activeIndex, (curr) => {
    const offset = index - curr;
    if (offset < -0.5) return total + Math.round(offset);
    return total - Math.round(Math.max(0, offset));
  });

  const pointerEvents = useTransform(activeIndex, (curr) => {
    const d = Math.abs(index - curr);
    return d <= 0.4 ? 'auto' : 'none';
  });

  return (
    <motion.div
      role="button"
      tabIndex={0}
      aria-label={`Open details for ${m.name}`}
      onClick={() => onSelect(m)}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onSelect(m);
        }
      }}
      className="group absolute inset-0 m-auto cursor-pointer rounded-2xl p-6 md:p-8 flex flex-col justify-between focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4B886]"
      style={{
        width: cardWidth,
        height: cardHeight,
        x,
        y,
        scale,
        opacity,
        filter,
        rotateY,
        rotateX,
        zIndex,
        pointerEvents,
        ...ARCHITECTURAL_GRID_STYLE,
        border: '1px solid rgba(255, 255, 255, 0.6)',
        borderLeft: '3px solid #9C7E54',
        boxShadow:
          '0 32px 72px -16px rgba(0, 0, 0, 0.68), 0 12px 28px -8px rgba(0, 0, 0, 0.44), inset 0 0 0 1px rgba(255, 255, 255, 0.6)',
        transformStyle: 'preserve-3d',
        willChange: 'transform, opacity, filter',
      }}
    >
      {/* Card Top Row: Sequence + Category */}
      <div className="flex items-center justify-between pb-3 border-b border-[#DFD5C3]/90">
        <div className="flex items-center gap-2">
          <span
            style={{
              fontFamily: "'IBM Plex Mono', monospace",
              fontSize: 12,
              letterSpacing: '0.12em',
              color: '#8C6B43',
              fontWeight: 600,
            }}
          >
            {m.index}
          </span>
          <span className="text-[#C6BBA6]">/</span>
          <span
            style={{
              fontFamily: "'IBM Plex Mono', monospace",
              fontSize: 10,
              letterSpacing: '0.1em',
              textTransform: 'uppercase',
              color: '#6A6153',
            }}
          >
            {m.category}
          </span>
        </div>

        <span
          className="text-[10px] font-mono uppercase tracking-wider text-[#8C6B43] opacity-75 group-hover:opacity-100 transition-opacity"
        >
          Inspect →
        </span>
      </div>

      {/* Card Title & Benefit Summary */}
      <div className="flex-1 flex flex-col justify-center py-3">
        <h3
          style={{
            fontFamily: "'Fraunces', serif",
            fontSize: isCompact ? 20 : 26,
            fontWeight: 400,
            color: '#171614',
            lineHeight: 1.18,
            marginBottom: 10,
          }}
          className="group-hover:text-[#7D5E38] transition-colors"
        >
          {m.name}
        </h3>
        <p
          style={{
            fontFamily: "'Inter', sans-serif",
            fontSize: isCompact ? 13 : 14,
            color: '#4A463F',
            lineHeight: 1.55,
          }}
          className="line-clamp-3"
        >
          {m.summary}
        </p>
      </div>

      {/* Card Bottom Meta */}
      <div className="flex items-center justify-between gap-3 pt-3 border-t border-[#DFD5C3]/70">
        <span className="min-w-0 text-[11px] font-mono text-[#6A6153] truncate">
          {m.client?.tag ?? 'Production Architecture'}
        </span>
        <span className="shrink-0 whitespace-nowrap text-[11px] font-mono text-[#8C6B43]">
          {m.deliverables.length} Modules
        </span>
      </div>
    </motion.div>
  );
}

export function WhatWeBuild() {
  const [activeModule, setActiveModule] = useState<SystemModule | null>(null);
  const [activeStep, setActiveStep] = useState(0);
  const [isDragging, setIsDragging] = useState(false);
  const [screenWidth, setScreenWidth] = useState(1200);
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);

  const manualIndex = useMotionValue(0);
  const activeAnimationRef = useRef<{ stop: () => void } | null>(null);
  const sectionRef = useRef<HTMLElement>(null);
  const swipeStateRef = useRef<{
    active: boolean;
    pointerId: number | null;
    startX: number;
    startY: number;
    lastX: number;
    lastTime: number;
    vx: number;
    startIndex: number;
    lockedAxis: 'x' | 'y' | null;
  }>({
    active: false,
    pointerId: null,
    startX: 0,
    startY: 0,
    lastX: 0,
    lastTime: 0,
    vx: 0,
    startIndex: 0,
    lockedAxis: null,
  });

  // Responsive breakpoint and reduced-motion detection
  useEffect(() => {
    const handleResize = () => setScreenWidth(window.innerWidth);
    handleResize();
    window.addEventListener('resize', handleResize);

    const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    setPrefersReducedMotion(motionQuery.matches);
    const handleMotionChange = (e: MediaQueryListEvent) => setPrefersReducedMotion(e.matches);
    motionQuery.addEventListener('change', handleMotionChange);

    return () => {
      window.removeEventListener('resize', handleResize);
      motionQuery.removeEventListener('change', handleMotionChange);
    };
  }, []);

  const isCompact = screenWidth < 1024;
  const usePinnedScroll = !isCompact && !prefersReducedMotion;

  const totalCards = MODULES.length; // 9 cards
  const maxIndex = totalCards - 1;
  const cardWidth =
    screenWidth < 360
      ? 248
      : screenWidth < 400
        ? 276
        : screenWidth < 768
          ? 320
          : screenWidth < 1200
            ? 400
            : 440;
  const cardHeight = screenWidth < 400 ? 286 : screenWidth < 768 ? 292 : 292;

  // Desktop sticky scroll-driven scrub: maps vertical page scroll through [0..1] to card index [0..8]
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start start', 'end end'],
  });
  const mappedScrollIndex = useTransform(scrollYProgress, [0, 1], [0, maxIndex]);
  const smoothScrollIndex = useSpring(mappedScrollIndex, {
    stiffness: 240,
    damping: 32,
    mass: 0.4,
  });

  const activeIndex = usePinnedScroll ? smoothScrollIndex : manualIndex;

  useMotionValueEvent(activeIndex, 'change', (latest) => {
    const rounded = Math.max(0, Math.min(maxIndex, Math.round(latest)));
    setActiveStep((prev) => (prev === rounded ? prev : rounded));
  });

  const animateManualTo = useCallback(
    (targetIdx: number) => {
      const clamped = Math.max(0, Math.min(maxIndex, targetIdx));
      if (activeAnimationRef.current) {
        activeAnimationRef.current.stop();
      }
      if (prefersReducedMotion) {
        manualIndex.set(clamped);
        return;
      }
      activeAnimationRef.current = animate(manualIndex, clamped, {
        type: 'spring',
        stiffness: 220,
        damping: 28,
        mass: 0.45,
      });
    },
    [manualIndex, maxIndex, prefersReducedMotion]
  );

  const scrollToCardIndex = useCallback(
    (targetIndex: number) => {
      const clamped = Math.max(0, Math.min(maxIndex, targetIndex));
      if (!usePinnedScroll) {
        animateManualTo(clamped);
        return;
      }
      const el = sectionRef.current;
      if (!el) return;
      const sectionTop = el.getBoundingClientRect().top + window.scrollY;
      const scrollableDistance = Math.max(1, el.offsetHeight - window.innerHeight);
      const targetY = sectionTop + (clamped / maxIndex) * scrollableDistance;
      window.scrollTo({ top: targetY, behavior: 'smooth' });
    },
    [usePinnedScroll, maxIndex, animateManualTo]
  );

  const handleNext = useCallback(() => {
    const current = Math.round(activeIndex.get());
    scrollToCardIndex(Math.min(maxIndex, current + 1));
  }, [activeIndex, maxIndex, scrollToCardIndex]);

  const handlePrev = useCallback(() => {
    const current = Math.round(activeIndex.get());
    scrollToCardIndex(Math.max(0, current - 1));
  }, [activeIndex, scrollToCardIndex]);

  const handleCardClick = (m: SystemModule) => {
    if (!isDragging) {
      if (activeAnimationRef.current) activeAnimationRef.current.stop();
      setActiveModule(m);
    }
  };

  const closeModal = useCallback(() => {
    setActiveModule(null);
  }, []);

  // Keyboard navigation
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        closeModal();
      } else if (!activeModule) {
        if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
          if (document.activeElement?.closest('#work')) {
            e.preventDefault();
            handleNext();
          }
        } else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
          if (document.activeElement?.closest('#work')) {
            e.preventDefault();
            handlePrev();
          }
        }
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [closeModal, activeModule, handleNext, handlePrev]);

  return (
    <section
      ref={sectionRef}
      id="work"
      style={{
        background:
          'radial-gradient(ellipse 60% 50% at 68% 50%, rgba(198, 178, 145, 0.09) 0%, rgba(28, 26, 22, 0.4) 50%, rgba(17, 17, 15, 1) 100%)',
        backgroundColor: '#11110F',
        borderBottom: '1px solid rgba(255, 255, 255, 0.08)',
        padding: usePinnedScroll ? 0 : isCompact ? '84px 0 72px' : '110px 0 90px',
        height: usePinnedScroll ? '380vh' : undefined,
        position: 'relative',
        overflowX: 'clip',
        userSelect: 'none',
      }}
    >
      <div
        className={
          usePinnedScroll
            ? 'sticky top-0 h-screen w-full overflow-hidden flex items-center'
            : 'relative w-full overflow-hidden'
        }
      >
        {/* Architectural Vertical Hairline Gridlines with Radial Edge Fade */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            backgroundImage:
              'linear-gradient(to right, rgba(245, 243, 238, 0.03) 1px, transparent 1px), linear-gradient(to bottom, rgba(245, 243, 238, 0.018) 1px, transparent 1px)',
            backgroundSize: '88px 88px',
            maskImage: 'radial-gradient(ellipse 78% 78% at 50% 50%, black 35%, transparent 100%)',
            WebkitMaskImage:
              'radial-gradient(ellipse 78% 78% at 50% 50%, black 35%, transparent 100%)',
          }}
        />

        {/* Ultra-Faint Tactile Film Grain / Matte Paper Texture */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-[0.035]"
          style={{
            backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E")`,
          }}
        />

        <div className="relative z-10 max-w-[1240px] mx-auto px-6 lg:px-10 w-full grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-10 items-center">
          {/* Left Column: Anchored Eyebrow & Serif Heading */}
          <div className="lg:col-span-5 text-center lg:text-left flex flex-col items-center lg:items-start">
            <Reveal>
              <div className="flex flex-col items-center lg:items-start">
                <Eyebrow accentColor="#A89E8D">What we build</Eyebrow>
                <h2
                  style={{
                    fontFamily: "'Fraunces', serif",
                    fontWeight: 400,
                    fontSize: 'clamp(28px, 3.8vw, 50px)',
                    color: '#F5F3EE',
                    lineHeight: 1.14,
                    marginTop: 14,
                    maxWidth: 480,
                  }}
                >
                  Different kinds of systems, one build quality.
                </h2>
              </div>
            </Reveal>

            <div className="mt-6 flex items-center gap-4">
              <span
                style={{ fontFamily: "'IBM Plex Mono', monospace" }}
                className="text-xs tracking-[0.16em] text-[#9C9488]"
              >
                {String(activeStep + 1).padStart(2, '0')} / {String(totalCards).padStart(2, '0')}
              </span>
              <span className="h-px w-8 bg-white/15" aria-hidden="true" />
              <span className="text-xs text-[#9C9488]/90 truncate max-w-[220px]">
                {MODULES[activeStep]?.name}
              </span>
            </div>

            {/* Navigation Buttons (especially handy on mobile & reduced-motion) */}
            <div className="mt-6 flex items-center gap-3">
              <button
                type="button"
                onClick={handlePrev}
                disabled={activeStep === 0}
                aria-label="Previous System"
                className="w-10 h-10 rounded-full flex items-center justify-center bg-[rgba(255,255,255,0.08)] border border-[rgba(255,255,255,0.15)] text-[#F5F3EE] hover:bg-[rgba(255,255,255,0.16)] hover:border-[rgba(255,255,255,0.28)] hover:text-white disabled:opacity-35 disabled:pointer-events-none transition-colors cursor-pointer"
              >
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75">
                  <polyline points="15 18 9 12 15 6" />
                </svg>
              </button>

              <button
                type="button"
                onClick={handleNext}
                disabled={activeStep === maxIndex}
                aria-label="Next System"
                className="w-10 h-10 rounded-full flex items-center justify-center bg-[rgba(255,255,255,0.08)] border border-[rgba(255,255,255,0.15)] text-[#F5F3EE] hover:bg-[rgba(255,255,255,0.16)] hover:border-[rgba(255,255,255,0.28)] hover:text-white disabled:opacity-35 disabled:pointer-events-none transition-colors cursor-pointer"
              >
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75">
                  <polyline points="9 18 15 12 9 6" />
                </svg>
              </button>
            </div>
          </div>

          {/* Right Column: 3D Stacked Card Deck + Vertical Progress Indicator */}
          <div className="lg:col-span-7 flex items-center justify-center lg:justify-end gap-4 sm:gap-7">
            <div
              className={`relative flex items-center justify-center ${
                isCompact ? 'cursor-grab active:cursor-grabbing' : ''
              }`}
              style={{
                width: isCompact ? cardWidth : cardWidth + 80,
                height: cardHeight + (isCompact ? 48 : 96),
                perspective: isCompact ? 'none' : '1200px',
                touchAction: isCompact ? 'pan-y' : 'auto',
              }}
              onPointerDown={(e) => {
                if (!isCompact) return;
                if (e.button !== 0 && e.pointerType === 'mouse') return;
                if (activeAnimationRef.current) activeAnimationRef.current.stop();
                const now = performance.now();
                swipeStateRef.current = {
                  active: true,
                  pointerId: e.pointerId,
                  startX: e.clientX,
                  startY: e.clientY,
                  lastX: e.clientX,
                  lastTime: now,
                  vx: 0,
                  startIndex: manualIndex.get(),
                  lockedAxis: null,
                };
                try {
                  e.currentTarget.setPointerCapture(e.pointerId);
                } catch {
                  // Ignore if pointer capture is unsupported
                }
              }}
              onPointerMove={(e) => {
                const s = swipeStateRef.current;
                if (!isCompact || !s.active || s.pointerId !== e.pointerId) return;
                const dx = e.clientX - s.startX;
                const dy = e.clientY - s.startY;

                if (!s.lockedAxis) {
                  if (Math.hypot(dx, dy) < 6) return;
                  if (Math.abs(dx) >= Math.abs(dy)) {
                    s.lockedAxis = 'x';
                    setIsDragging(true);
                  } else {
                    s.lockedAxis = 'y';
                    s.active = false;
                    return;
                  }
                }

                if (s.lockedAxis === 'x') {
                  const now = performance.now();
                  const dt = Math.max(1, now - s.lastTime);
                  s.vx = (e.clientX - s.lastX) / dt;
                  s.lastX = e.clientX;
                  s.lastTime = now;
                  const next = Math.max(-0.25, Math.min(maxIndex + 0.25, s.startIndex - dx / 180));
                  manualIndex.set(next);
                }
              }}
              onPointerUp={(e) => {
                const s = swipeStateRef.current;
                if (!s.active || s.pointerId !== e.pointerId) return;
                s.active = false;
                try {
                  if (e.currentTarget.hasPointerCapture(e.pointerId)) {
                    e.currentTarget.releasePointerCapture(e.pointerId);
                  }
                } catch {
                  // Ignore
                }

                if (s.lockedAxis === 'x') {
                  setTimeout(() => setIsDragging(false), 60);
                  const dx = e.clientX - s.startX;
                  const current = manualIndex.get();
                  const projected = current - s.vx * 0.45;
                  let target = Math.round(projected);
                  const snappedStart = Math.round(s.startIndex);

                  if (target === snappedStart && (Math.abs(dx) > 28 || Math.abs(s.vx) > 0.25)) {
                    target = snappedStart + (dx < 0 ? 1 : -1);
                  }
                  animateManualTo(target);
                }
              }}
              onPointerCancel={(e) => {
                const s = swipeStateRef.current;
                if (!s.active || s.pointerId !== e.pointerId) return;
                s.active = false;
                if (s.lockedAxis === 'x') {
                  setTimeout(() => setIsDragging(false), 60);
                  animateManualTo(Math.round(manualIndex.get()));
                }
              }}
            >
              {MODULES.map((m, i) => (
                <RolodexCard
                  key={m.id}
                  module={m}
                  index={i}
                  total={totalCards}
                  cardWidth={cardWidth}
                  cardHeight={cardHeight}
                  isCompact={isCompact}
                  prefersReducedMotion={prefersReducedMotion}
                  activeIndex={activeIndex}
                  onSelect={handleCardClick}
                />
              ))}
            </div>

            {/* Vertical Scroll-Progress Indicator (Dots / Active Pill Bar) */}
            <div
              role="tablist"
              aria-label="System cards progress"
              className="flex flex-col items-center gap-2.5 py-2 shrink-0"
            >
              {MODULES.map((m, i) => {
                const isActive = i === activeStep;
                return (
                  <button
                    key={m.id}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    aria-label={`Jump to ${m.name}`}
                    onClick={() => scrollToCardIndex(i)}
                    className={`rounded-full transition-all duration-300 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4B886] ${
                      isActive
                        ? 'w-1.5 h-7 bg-[#C8A572] shadow-[0_0_12px_rgba(200,165,114,0.45)]'
                        : 'w-1.5 h-1.5 bg-white/25 hover:bg-white/55'
                    }`}
                  />
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* Click-to-Inspect Modal Portaled directly to body */}
      {typeof document !== 'undefined' &&
        createPortal(
          <AnimatePresence>
            {activeModule && (
              <div className="fixed inset-0 z-[200] flex items-center justify-center p-4 md:p-8">
                {/* Backdrop */}
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  onClick={closeModal}
                  className="absolute inset-0 bg-black/80 backdrop-blur-md"
                />

                {/* Modal Container */}
                <motion.div
                  initial={{ opacity: 0, scale: 0.96, y: 14 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.96, y: 14 }}
                  transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
                  className="relative w-full max-w-[580px] rounded-2xl bg-[#FAF6EE] border border-[#D3C8B5] p-5 sm:p-7 md:p-8 shadow-2xl z-10 max-h-[88dvh] overflow-y-auto"
                >
                  {/* Close Button */}
                  <button
                    type="button"
                    onClick={closeModal}
                    aria-label="Close modal"
                    className="absolute top-5 right-5 w-8 h-8 rounded-full flex items-center justify-center bg-[#EFE8D9] border border-[#D3C8B5] text-[#575044] hover:text-[#1E1B16] hover:border-[#8C6B43] transition-colors cursor-pointer"
                  >
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <line x1="18" y1="6" x2="6" y2="18" />
                      <line x1="6" y1="6" x2="18" y2="18" />
                    </svg>
                  </button>

                  {/* Header Meta */}
                  <div className="flex items-center gap-2 mb-3 pb-3 border-b border-[#DFD5C3]">
                    <span className="font-mono text-xs uppercase tracking-wider text-[#8C6B43] font-semibold">
                      SYS-{activeModule.index} // {activeModule.category}
                    </span>
                    {activeModule.client && (
                      <span className="text-[10px] font-mono text-[#575044] px-2 py-0.5 rounded bg-[#EFE8D9] border border-[#D3C8B5]">
                        {activeModule.client.tag}
                      </span>
                    )}
                  </div>

                  {/* Title */}
                  <h3
                    style={{
                      fontFamily: "'Fraunces', serif",
                      fontSize: 'clamp(24px, 3vw, 32px)',
                      fontWeight: 400,
                      color: '#1E1B16',
                      lineHeight: 1.2,
                      marginBottom: 14,
                    }}
                  >
                    {activeModule.name}
                  </h3>

                  {/* Verified Client Badge */}
                  {activeModule.client?.logo && (
                    <div className="flex items-center gap-3 p-3 rounded-lg bg-[#EFE8D9] border border-[#D3C8B5] mb-5">
                      <img
                        src={activeModule.client.logo}
                        alt={activeModule.client.name}
                        className="w-10 h-10 rounded object-cover border border-[#D3C8B5]"
                      />
                      <div>
                        <div className="text-xs text-[#1E1B16] font-medium">{activeModule.client.name}</div>
                        <div className="text-[10.5px] font-mono text-[#575044]">
                          Verified Production Client
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Outcome narrative */}
                  <p className="text-sm font-sans text-[#4C463B] leading-relaxed mb-5">
                    {activeModule.outcome}
                  </p>

                  {/* Deliverables */}
                  <div className="pt-4 border-t border-[#DFD5C3] mb-5">
                    <div className="font-mono text-[10.5px] uppercase tracking-wider text-[#8C6B43] mb-3">
                      Production Architecture
                    </div>
                    <ul className="space-y-2">
                      {activeModule.deliverables.map((item) => (
                        <li key={item} className="flex items-start gap-2 text-xs text-[#1E1B16] font-sans">
                          <span className="text-[#8C6B43] text-[10px] mt-0.5">✦</span>
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  {/* Outcome Result */}
                  <div
                    style={{
                      background: 'rgba(140, 107, 67, 0.08)',
                      border: '1px solid rgba(140, 107, 67, 0.25)',
                      borderRadius: 8,
                      padding: '12px 14px',
                      marginBottom: 22,
                    }}
                  >
                    <div className="text-[10px] font-mono text-[#8C6B43] uppercase tracking-wider mb-1">
                      Production Result
                    </div>
                    <div className="text-xs font-mono text-[#1E1B16] leading-relaxed">
                      {activeModule.impact}
                    </div>
                  </div>

                  {/* CTA & Close */}
                  <div className="flex items-center justify-between pt-2">
                    <a
                      href="#footer"
                      onClick={closeModal}
                      className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full font-mono text-xs uppercase tracking-wider text-[#FAF6EE] bg-[#1E1B16] hover:bg-[#332E26] font-semibold transition-colors"
                    >
                      <span>Inquire about this architecture</span>
                      <span>→</span>
                    </a>
                    <button
                      type="button"
                      onClick={closeModal}
                      className="text-xs font-mono text-[#6A6153] hover:text-[#1E1B16] transition-colors cursor-pointer"
                    >
                      Close [Esc]
                    </button>
                  </div>
                </motion.div>
              </div>
            )}
          </AnimatePresence>,
          document.body
        )}
    </section>
  );
}
