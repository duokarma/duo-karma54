import { useState, useRef, useEffect, useCallback, useMemo } from 'react';
import { createPortal } from 'react-dom';
import {
  m as motion,
  AnimatePresence,
  useMotionValue,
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

interface ParallaxCarouselCardProps {
  module: SystemModule;
  angle: number;
  cylinderRadius: number;
  cardWidth: number;
  cardHeight: number;
  isMobile: boolean;
  prefersReducedMotion: boolean;
  activeRotation: MotionValue<number>;
  onSelect: (m: SystemModule) => void;
}

function normalizeAngleDelta(deg: number): number {
  return ((((deg % 360) + 540) % 360) - 180);
}

function ParallaxCarouselCard({
  module: m,
  angle,
  cylinderRadius,
  cardWidth,
  cardHeight,
  isMobile,
  prefersReducedMotion,
  activeRotation,
  onSelect,
}: ParallaxCarouselCardProps) {
  const scale = useTransform(activeRotation, (rot) => {
    if (prefersReducedMotion) return 1;
    const d = Math.abs(normalizeAngleDelta(rot + angle));
    if (d <= 40) return 1 - (d / 40) * 0.08;
    return Math.max(0.84, 0.92 - ((d - 40) / 80) * 0.08);
  });

  const opacity = useTransform(activeRotation, (rot) => {
    if (prefersReducedMotion) return 1;
    const d = Math.abs(normalizeAngleDelta(rot + angle));
    if (d <= 25) return 1;
    if (d <= 45) return 1 - ((d - 25) / 20) * 0.18;
    return Math.max(0.35, 0.5 - ((d - 45) / 80) * 0.15);
  });

  const blurFilter = useTransform(activeRotation, (rot) => {
    if (prefersReducedMotion) return 'blur(0px)';
    const d = Math.abs(normalizeAngleDelta(rot + angle));
    if (d <= 45) return 'blur(0px)';
    const px = Math.min(2, 1 + ((d - 45) / 60) * 1);
    return `blur(${px.toFixed(2)}px)`;
  });

  const parallaxX = useTransform(activeRotation, (rot) => {
    if (prefersReducedMotion) return 0;
    const d = normalizeAngleDelta(rot + angle);
    return d * (isMobile ? -0.25 : -0.45);
  });

  const rotateZ = useTransform(activeRotation, (rot) => {
    if (prefersReducedMotion) return 0;
    const d = normalizeAngleDelta(rot + angle);
    return Math.max(-3.2, Math.min(3.2, d * 0.045));
  });

  return (
    <div
      role="button"
      tabIndex={0}
      aria-label={`Open details for ${m.name}`}
      onClick={() => onSelect(m)}
      className="group absolute top-0 left-0 cursor-pointer"
      style={{
        width: `${cardWidth}px`,
        height: `${cardHeight}px`,
        transform: `rotateY(${angle}deg) translateZ(${cylinderRadius}px)`,
        transformStyle: 'preserve-3d',
        backfaceVisibility: 'hidden',
        WebkitBackfaceVisibility: 'hidden',
      }}
    >
      <motion.div
        className="w-full h-full rounded-2xl p-5 md:p-6 flex flex-col justify-between transition-colors duration-200"
        style={{
          scale,
          opacity,
          filter: blurFilter,
          x: parallaxX,
          rotateZ,
          background: '#F5F3EE',
          border: '1px solid rgba(255, 255, 255, 0.45)',
          borderLeft: '3px solid #9C7E54',
          boxShadow:
            '0 24px 56px -14px rgba(0, 0, 0, 0.55), 0 8px 20px -8px rgba(0, 0, 0, 0.35), inset 0 1px 0 rgba(255, 255, 255, 0.8)',
          willChange: 'transform, opacity, filter',
        }}
      >
        {/* Card Top Row: Sequence + Category */}
        <div className="flex items-center justify-between pb-2.5 border-b border-[#DFD5C3]">
          <div className="flex items-center gap-2">
            <span
              style={{
                fontFamily: "'IBM Plex Mono', monospace",
                fontSize: 11.5,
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
                fontSize: 9.5,
                letterSpacing: '0.1em',
                textTransform: 'uppercase',
                color: '#6A6153',
              }}
            >
              {m.category}
            </span>
          </div>
        </div>

        {/* Card Title & Benefit Summary */}
        <div className="flex-1 flex flex-col justify-center py-2">
          <h3
            style={{
              fontFamily: "'Fraunces', serif",
              fontSize: isMobile ? 18 : 22,
              fontWeight: 400,
              color: '#1A1917',
              lineHeight: 1.2,
              marginBottom: 8,
            }}
            className="group-hover:text-[#7D5E38] transition-colors"
          >
            {m.name}
          </h3>
          <p
            style={{
              fontFamily: "'Inter', sans-serif",
              fontSize: isMobile ? 12 : 13,
              color: '#4A463F',
              lineHeight: 1.5,
            }}
            className="line-clamp-3"
          >
            {m.summary}
          </p>
        </div>
      </motion.div>
    </div>
  );
}

export function WhatWeBuild() {
  const [activeModule, setActiveModule] = useState<SystemModule | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [screenWidth, setScreenWidth] = useState(1200);
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);

  const manualRotation = useMotionValue(0);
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
    startRotation: number;
    lockedAxis: 'x' | 'y' | null;
  }>({
    active: false,
    pointerId: null,
    startX: 0,
    startY: 0,
    lastX: 0,
    lastTime: 0,
    vx: 0,
    startRotation: 0,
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

  const isMobile = screenWidth < 768;
  const isTablet = screenWidth >= 768 && screenWidth < 1024;
  const usePinnedScroll = !isMobile && !prefersReducedMotion;

  const faceCount = MODULES.length; // 9 cards
  const stepAngle = 360 / faceCount; // 40 degrees
  const totalRotationAngle = -(faceCount - 1) * stepAngle; // 0deg (card 1) -> -320deg (card 9)
  const cardWidth = isMobile ? (screenWidth < 380 ? 232 : 260) : isTablet ? 320 : 360;
  const cardHeight = isMobile ? (screenWidth < 380 ? 176 : 185) : isTablet ? 215 : 230;

  // Regular polygon apothem radius formula: R = (w / 2) / sin(pi / n) + clearance
  const cylinderRadius = useMemo(() => {
    const halfAngleRad = Math.PI / faceCount;
    const baseRadius = (cardWidth / 2) / Math.sin(halfAngleRad);
    const clearance = isMobile ? 40 : isTablet ? 80 : 110;
    return Math.round(baseRadius + clearance);
  }, [cardWidth, faceCount, isMobile, isTablet]);

  // Desktop sticky scroll-driven rotation: maps vertical page scroll through [0..1] to cards 1..9
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start start', 'end end'],
  });
  const mappedScrollAngle = useTransform(scrollYProgress, [0, 1], [0, totalRotationAngle]);
  const smoothScrollAngle = useSpring(mappedScrollAngle, {
    stiffness: 220,
    damping: 32,
    mass: 0.45,
  });

  const activeRotation = usePinnedScroll ? smoothScrollAngle : manualRotation;
  const bgFarX = useTransform(activeRotation, [0, totalRotationAngle], ['5%', '-5%']);
  const bgMidX = useTransform(activeRotation, [0, totalRotationAngle], ['-4%', '8%']);

  const rotateManualTo = useCallback(
    (targetAngle: number) => {
      if (activeAnimationRef.current) {
        activeAnimationRef.current.stop();
      }
      if (prefersReducedMotion) {
        manualRotation.set(targetAngle);
        return;
      }
      activeAnimationRef.current = animate(manualRotation, targetAngle, {
        type: 'spring',
        stiffness: 140,
        damping: 24,
        mass: 0.5,
      });
    },
    [manualRotation, prefersReducedMotion]
  );

  const scrollToCardIndex = useCallback(
    (targetIndex: number) => {
      const el = sectionRef.current;
      if (!el) return;
      const clamped = Math.max(0, Math.min(faceCount - 1, targetIndex));
      const sectionTop = el.getBoundingClientRect().top + window.scrollY;
      const scrollableDistance = Math.max(1, el.offsetHeight - window.innerHeight);
      const targetY = sectionTop + (clamped / (faceCount - 1)) * scrollableDistance;
      window.scrollTo({ top: targetY, behavior: 'smooth' });
    },
    [faceCount]
  );

  const handleNext = useCallback(() => {
    if (usePinnedScroll) {
      const currentIndex = Math.round(scrollYProgress.get() * (faceCount - 1));
      scrollToCardIndex(currentIndex + 1);
      return;
    }
    const current = manualRotation.get();
    const currentSnapped = Math.round(current / stepAngle) * stepAngle;
    rotateManualTo(currentSnapped - stepAngle);
  }, [usePinnedScroll, scrollYProgress, faceCount, scrollToCardIndex, manualRotation, stepAngle, rotateManualTo]);

  const handlePrev = useCallback(() => {
    if (usePinnedScroll) {
      const currentIndex = Math.round(scrollYProgress.get() * (faceCount - 1));
      scrollToCardIndex(currentIndex - 1);
      return;
    }
    const current = manualRotation.get();
    const currentSnapped = Math.round(current / stepAngle) * stepAngle;
    rotateManualTo(currentSnapped + stepAngle);
  }, [usePinnedScroll, scrollYProgress, faceCount, scrollToCardIndex, manualRotation, stepAngle, rotateManualTo]);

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
        if (e.key === 'ArrowRight') {
          e.preventDefault();
          handleNext();
        } else if (e.key === 'ArrowLeft') {
          e.preventDefault();
          handlePrev();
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
        background: 'radial-gradient(circle at center, #26231E 0%, #161614 60%, #0E0E0C 100%)',
        backgroundColor: '#161614',
        borderBottom: '1px solid rgba(255, 255, 255, 0.08)',
        padding: usePinnedScroll ? 0 : isMobile ? '90px 0 70px' : '130px 0 100px',
        height: usePinnedScroll ? 'calc(100vh + 2200px)' : undefined,
        position: 'relative',
        overflowX: 'clip',
        userSelect: 'none',
      }}
    >
      <div
        className={
          usePinnedScroll
            ? 'sticky top-0 h-screen w-full flex flex-col justify-center overflow-hidden pt-20 pb-6'
            : 'relative w-full overflow-hidden'
        }
      >
        {/* Subtle Editorial Spotlight & Espresso Depth Parallax */}
        <motion.div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 -inset-x-[10%]"
          style={{
            x: prefersReducedMotion ? 0 : bgFarX,
            background:
              'radial-gradient(ellipse 62% 52% at 50% 56%, rgba(185, 160, 120, 0.09) 0%, rgba(38, 35, 30, 0.25) 48%, transparent 76%)',
            willChange: 'transform',
          }}
        />
        <motion.div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 -inset-x-[10%]"
          style={{
            x: prefersReducedMotion ? 0 : bgMidX,
            background:
              'radial-gradient(ellipse 46% 40% at 50% 58%, rgba(245, 243, 238, 0.05) 0%, rgba(38, 35, 30, 0.14) 50%, transparent 78%)',
            willChange: 'transform',
          }}
        />

      <div className={`relative z-10 max-w-[1240px] mx-auto px-6 text-center ${usePinnedScroll ? 'mb-4' : 'mb-8'}`}>
        <Reveal>
          <div className="flex flex-col items-center">
            <Eyebrow accentColor="#9C9488">What we build</Eyebrow>
            <h2
              style={{
                fontFamily: "'Fraunces', serif",
                fontWeight: 400,
                fontSize: 'clamp(28px, 4vw, 52px)',
                color: '#F5F3EE',
                lineHeight: 1.15,
                marginTop: 16,
                maxWidth: 720,
              }}
            >
              Different kinds of systems, one build quality.
            </h2>
          </div>
        </Reveal>
      </div>

      {/* 3D Cylindrical Carousel Viewport */}
      <div
        className={`relative w-full overflow-hidden flex items-center justify-center ${
          isMobile ? 'cursor-grab active:cursor-grabbing' : ''
        }`}
        style={{
          height: isMobile ? 350 : isTablet ? 380 : 'clamp(330px, 46vh, 440px)',
          perspective: isMobile ? '1000px' : '1300px',
          touchAction: isMobile ? 'pan-y' : 'auto',
        }}
        onPointerDown={(e) => {
          if (!isMobile) return;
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
            startRotation: manualRotation.get(),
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
          if (!isMobile || !s.active || s.pointerId !== e.pointerId) return;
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
            manualRotation.set(s.startRotation + dx * 0.28);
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
            const current = manualRotation.get();
            const projected = current + s.vx * 110;
            let target = Math.round(projected / stepAngle) * stepAngle;
            const snappedStart = Math.round(s.startRotation / stepAngle) * stepAngle;

            // Ensure intentional short flicks advance at least one card
            if (target === snappedStart && (Math.abs(dx) > 28 || Math.abs(s.vx) > 0.25)) {
              target = snappedStart + (dx > 0 ? stepAngle : -stepAngle);
            }
            rotateManualTo(target);
          }
        }}
        onPointerCancel={(e) => {
          const s = swipeStateRef.current;
          if (!s.active || s.pointerId !== e.pointerId) return;
          s.active = false;
          if (s.lockedAxis === 'x') {
            setTimeout(() => setIsDragging(false), 60);
            const target = Math.round(manualRotation.get() / stepAngle) * stepAngle;
            rotateManualTo(target);
          }
        }}
      >
        {/* Edge Vignettes to blend side cards into Dark Espresso */}
        <div
          className="absolute left-0 top-0 bottom-0 w-16 md:w-36 z-20 pointer-events-none"
          style={{
            background: 'linear-gradient(to right, #161614 0%, rgba(22,22,20,0) 100%)',
          }}
        />
        <div
          className="absolute right-0 top-0 bottom-0 w-16 md:w-36 z-20 pointer-events-none"
          style={{
            background: 'linear-gradient(to left, #161614 0%, rgba(22,22,20,0) 100%)',
          }}
        />

        {/* 3D Rotating Cylinder with Layered Parallax Cards */}
        <motion.div
          className="relative flex items-center justify-center"
          style={{
            z: -cylinderRadius,
            rotateY: activeRotation,
            width: cardWidth,
            height: cardHeight,
            transformStyle: 'preserve-3d',
            willChange: 'transform',
          }}
        >
          {MODULES.map((m, i) => (
            <ParallaxCarouselCard
              key={m.id}
              module={m}
              angle={i * (360 / faceCount)}
              cylinderRadius={cylinderRadius}
              cardWidth={cardWidth}
              cardHeight={cardHeight}
              isMobile={isMobile}
              prefersReducedMotion={prefersReducedMotion}
              activeRotation={activeRotation}
              onSelect={handleCardClick}
            />
          ))}
        </motion.div>
      </div>

      {/* Carousel Controls */}
      <div className="relative z-10 max-w-[1240px] mx-auto px-6 mt-4 flex items-center justify-center gap-3">
        <button
          type="button"
          onClick={handlePrev}
          aria-label="Rotate Previous System"
          className="w-10 h-10 rounded-full flex items-center justify-center bg-[rgba(255,255,255,0.08)] border border-[rgba(255,255,255,0.15)] text-[#F5F3EE] hover:bg-[rgba(255,255,255,0.16)] hover:border-[rgba(255,255,255,0.28)] hover:text-white transition-colors cursor-pointer"
        >
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75">
            <polyline points="15 18 9 12 15 6" />
          </svg>
        </button>

        <button
          type="button"
          onClick={handleNext}
          aria-label="Rotate Next System"
          className="w-10 h-10 rounded-full flex items-center justify-center bg-[rgba(255,255,255,0.08)] border border-[rgba(255,255,255,0.15)] text-[#F5F3EE] hover:bg-[rgba(255,255,255,0.16)] hover:border-[rgba(255,255,255,0.28)] hover:text-white transition-colors cursor-pointer"
        >
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75">
            <polyline points="9 18 15 12 9 6" />
          </svg>
        </button>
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
