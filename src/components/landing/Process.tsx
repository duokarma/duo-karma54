import { m as motion, useReducedMotion } from 'framer-motion';
import { Eyebrow } from './ui/Eyebrow';
import { Reveal } from './ui/Reveal';

interface ProcessStage {
  step: string;
  phase: string;
  title: string;
  description: string;
  curatorTitle: string;
  curatorDetail: string;
  metrics: readonly [string, string];
}

const PROCESS_STAGES: ProcessStage[] = [
  {
    step: '01',
    phase: 'DISCOVERY',
    title: 'Understanding Business Requirements',
    description:
      'We map your current workflows, operational bottlenecks, and business objectives before writing a single line of code.',
    curatorTitle: 'Audit & Operational Mapping',
    curatorDetail:
      'Stakeholder interviews, manual process observation, and clear problem framing before architecture begins.',
    metrics: ['WING 01 · INTAKE', 'WORKFLOW BASELINE'],
  },
  {
    step: '02',
    phase: 'ARCHITECTURE',
    title: 'Planning Architecture & Workflows',
    description:
      'We structure the data models, role permissions, system boundaries, and integrations cleanly for dependable scale.',
    curatorTitle: 'Structural Blueprinting',
    curatorDetail:
      'Normalized schemas, strict role-based access boundaries, and modular API contracts built to endure growth.',
    metrics: ['WING 02 · BLUEPRINT', 'SYSTEM TOPOLOGY'],
  },
  {
    step: '03',
    phase: 'INTERFACE',
    title: 'UI/UX Design',
    description:
      'Clear, responsive interfaces tailored both for customer-facing websites and daily operational dashboards.',
    curatorTitle: 'Spatial & Typographic Ergonomics',
    curatorDetail:
      'Proportional grids, calm visual hierarchy, and device-native layouts tested for daily speed and clarity.',
    metrics: ['WING 03 · FORM', 'PROPORTIONAL GRID'],
  },
  {
    step: '04',
    phase: 'ENGINEERING',
    title: 'Development & Integration',
    description:
      'Clean, typed, modular software shipped in visible stages—connecting databases, APIs, and business tools seamlessly.',
    curatorTitle: 'Modular Build Discipline',
    curatorDetail:
      'Strictly typed TypeScript modules, iterative staging milestones, and reliable third-party service wiring.',
    metrics: ['WING 04 · FABRICATION', 'MODULAR SYSTEMS'],
  },
  {
    step: '05',
    phase: 'VERIFICATION',
    title: 'Testing & Quality Assurance',
    description:
      'Every flow, permission boundary, and responsive layout is verified across devices before production launch.',
    curatorTitle: 'Tolerance & Security Gate',
    curatorDetail:
      'End-to-end flow checks, authorization boundary verification, and multi-viewport responsiveness audits.',
    metrics: ['WING 05 · CALIBRATION', 'ZERO-DEFECT CHECK'],
  },
  {
    step: '06',
    phase: 'EVOLUTION',
    title: 'Deployment & Ongoing Improvements',
    description:
      'Production deployment, monitoring, and continuous refinements as business workflows expand and evolve.',
    curatorTitle: 'Post-Launch Stewardship',
    curatorDetail:
      'Zero-downtime releases, live health monitoring, and measured iterations as your operations mature.',
    metrics: ['WING 06 · HORIZON', 'CONTINUOUS CARE'],
  },
];

function StageSwipe({
  direction,
  children,
}: {
  direction: 'left' | 'right';
  children: React.ReactNode;
}) {
  const prefersReducedMotion = useReducedMotion();
  if (prefersReducedMotion) {
    return <>{children}</>;
  }
  const initialX = direction === 'left' ? -72 : 72;
  return (
    <motion.div
      initial={{ opacity: 0, x: initialX }}
      whileInView={{ opacity: 1, x: 0 }}
      viewport={{ once: true, amount: 0.18 }}
      transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
    >
      {children}
    </motion.div>
  );
}

export function Process() {
  return (
    <section
      id="process"
      aria-labelledby="process-exhibition-heading"
      className="relative overflow-hidden border-b border-[#D6B982]/20 text-[#F6F1E7]"
      style={{
        backgroundColor: '#0B1220',
        backgroundImage: [
          'radial-gradient(ellipse 92% 85% at 50% 48%, transparent 52%, rgba(5, 9, 17, 0.72) 100%)',
          'radial-gradient(circle 520px at 18% 9%, rgba(214, 185, 130, 0.085), transparent 72%)',
          'radial-gradient(circle 480px at 84% 52%, rgba(214, 185, 130, 0.05), transparent 72%)',
          'radial-gradient(circle 440px at 16% 88%, rgba(214, 185, 130, 0.045), transparent 72%)',
          'radial-gradient(ellipse 72% 38% at 50% 14%, rgba(20, 36, 66, 0.78) 0%, transparent 72%)',
          'radial-gradient(ellipse 64% 34% at 62% 62%, rgba(20, 36, 66, 0.45) 0%, transparent 70%)',
          'linear-gradient(180deg, #0B1220 0%, #142442 48%, #0B1220 100%)',
        ].join(', '),
      }}
    >
      <style>{`
        .dk-exhibit-wall {
          transition: background-color 420ms ease;
        }

        @media (hover: hover) and (pointer: fine) {
          .dk-exhibit-wall:hover .dk-exhibit-numeral {
            transform: translateX(4px);
          }
        }

        .dk-exhibit-numeral {
          transition: transform 480ms cubic-bezier(0.22, 1, 0.36, 1);
        }

        @media (prefers-reduced-motion: reduce) {
          .dk-curator-body,
          .dk-exhibit-numeral {
            transition: none !important;
            transform: none !important;
          }
          .dk-curator-body {
            max-height: none;
            opacity: 1;
          }
        }
      `}</style>

      {/* Gallery Entrance Wall */}
      <div className="px-[5%] pt-24 pb-16 sm:pt-32 sm:pb-24 border-b border-[#8FA3BF]/15">
        <div className="max-w-[1240px] mx-auto">
          <Reveal>
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-end">
              <div className="lg:col-span-8">
                <Eyebrow accentColor="#C6A972">OUR PROCESS</Eyebrow>
                <h2
                  id="process-exhibition-heading"
                  className="mt-5 mb-0 font-bold uppercase tracking-[-0.045em] text-[#F6F1E7]"
                  style={{
                    fontFamily: "'Inter', sans-serif",
                    fontSize: 'clamp(3rem, 8.2vw, 6.75rem)',
                    lineHeight: 0.92,
                  }}
                >
                  HOW WE
                  <br />
                  <span className="text-[#D6B982]">WORK.</span>
                </h2>
              </div>
            </div>
          </Reveal>
        </div>
      </div>

      {/* Installation 01 — DISCOVERY (Midnight Navy Monumental Wall) */}
      <div className="dk-exhibit-wall overflow-hidden px-[5%] py-16 sm:py-24 border-b border-[#8FA3BF]/15 bg-transparent">
        <StageSwipe direction="right">
          <div className="max-w-[1240px] mx-auto grid grid-cols-1 md:grid-cols-12 gap-8 md:gap-10 items-start">
            <div className="md:col-span-5 flex flex-col justify-between">
              <div
                className="text-[10.5px] uppercase tracking-[0.2em] text-[#C6A972]"
                style={{ fontFamily: "'IBM Plex Mono', monospace" }}
              >
                {PROCESS_STAGES[0].metrics[0]} · {PROCESS_STAGES[0].phase}
              </div>
              <div
                className="dk-exhibit-numeral mt-2 font-bold tracking-[-0.05em] text-[#D6B982] select-none"
                style={{
                  fontFamily: "'Inter', sans-serif",
                  fontSize: 'clamp(4.25rem, 10vw, 8.5rem)',
                  lineHeight: 0.9,
                }}
              >
                01
              </div>
              <svg
                aria-hidden="true"
                viewBox="0 0 260 64"
                className="mt-6 w-56 h-auto text-[#C6A972]"
                fill="none"
              >
                <line x1="0" y1="32" x2="250" y2="32" stroke="currentColor" strokeOpacity="0.28" />
                <circle cx="24" cy="32" r="5" fill="#0B1220" stroke="currentColor" strokeWidth="1.5" />
                <circle cx="116" cy="32" r="5" fill="#0B1220" stroke="currentColor" strokeWidth="1.5" />
                <circle cx="212" cy="32" r="7" fill="currentColor" fillOpacity="0.16" stroke="currentColor" strokeWidth="1.5" />
                <line x1="24" y1="12" x2="24" y2="52" stroke="currentColor" strokeOpacity="0.2" strokeDasharray="2 3" />
                <line x1="212" y1="12" x2="212" y2="52" stroke="currentColor" strokeOpacity="0.2" strokeDasharray="2 3" />
              </svg>
            </div>

            <div className="md:col-span-7 md:pt-4 md:border-l md:border-[#8FA3BF]/20 md:pl-10">
              <h3
                className="m-0 font-normal text-[#F6F1E7] tracking-[-0.02em]"
                style={{
                  fontFamily: "'Fraunces', serif",
                  fontSize: 'clamp(1.75rem, 3.1vw, 2.75rem)',
                  lineHeight: 1.14,
                }}
              >
                {PROCESS_STAGES[0].title}
              </h3>
              <p
                className="mt-5 mb-0 text-[15.5px] sm:text-[16.5px] leading-[1.7] text-[#D2CCC0] max-w-[560px]"
                style={{ fontFamily: "'Inter', sans-serif" }}
              >
                {PROCESS_STAGES[0].description}
              </p>
            </div>
          </div>
        </StageSwipe>
      </div>

      {/* Installation 02 — ARCHITECTURE (Deep Royal-Navy Blueprint Bay) */}
      <div className="dk-exhibit-wall overflow-hidden px-[5%] py-16 sm:py-24 border-b border-[#8FA3BF]/15 bg-[#070C17]/30 text-[#F6F1E7]">
        <StageSwipe direction="left">
          <div className="max-w-[1240px] mx-auto">
            <div className="flex flex-wrap items-baseline justify-between gap-4 pb-6 border-b border-[#8FA3BF]/15">
              <span
                className="text-[10.5px] uppercase tracking-[0.2em] text-[#C6A972]"
                style={{ fontFamily: "'IBM Plex Mono', monospace" }}
              >
                02 // {PROCESS_STAGES[1].phase}
              </span>
              <span
                className="text-[10.5px] uppercase tracking-[0.2em] text-[#96A8C2]"
                style={{ fontFamily: "'IBM Plex Mono', monospace" }}
              >
                {PROCESS_STAGES[1].metrics[1]}
              </span>
            </div>

            <div className="mt-8 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
              <div className="lg:col-span-7">
                <div
                  className="dk-exhibit-numeral mb-3 font-bold tracking-[-0.05em] text-[#D6B982] select-none"
                  style={{
                    fontFamily: "'Inter', sans-serif",
                    fontSize: 'clamp(4.25rem, 10vw, 8.5rem)',
                    lineHeight: 0.9,
                  }}
                >
                  02
                </div>
                <h3
                  className="m-0 font-bold uppercase tracking-[-0.03em] text-[#F6F1E7]"
                  style={{
                    fontFamily: "'Inter', sans-serif",
                    fontSize: 'clamp(1.85rem, 3.6vw, 3.15rem)',
                    lineHeight: 1.04,
                  }}
                >
                  {PROCESS_STAGES[1].title}
                </h3>
                <p
                  className="mt-5 mb-0 text-[15.5px] sm:text-[16.5px] leading-[1.7] text-[#D2CCC0] max-w-[560px]"
                  style={{ fontFamily: "'Inter', sans-serif" }}
                >
                  {PROCESS_STAGES[1].description}
                </p>
              </div>

              {/* Architectural Blueprint Elevation SVG */}
              <div className="lg:col-span-5">
                <svg
                  aria-hidden="true"
                  viewBox="0 0 360 170"
                  className="w-full h-auto text-[#8FA3BF]"
                  fill="none"
                >
                  <rect x="1" y="1" width="358" height="168" stroke="currentColor" strokeOpacity="0.22" />
                  <line x1="120" y1="1" x2="120" y2="169" stroke="currentColor" strokeOpacity="0.14" />
                  <line x1="240" y1="1" x2="240" y2="169" stroke="currentColor" strokeOpacity="0.14" />
                  <line x1="1" y1="85" x2="359" y2="85" stroke="currentColor" strokeOpacity="0.14" />
                  <rect x="28" y="34" width="76" height="40" stroke="currentColor" strokeWidth="1.3" />
                  <rect x="142" y="34" width="76" height="102" stroke="#D6B982" strokeWidth="1.5" fill="#D6B982" fillOpacity="0.06" />
                  <rect x="256" y="96" width="76" height="40" stroke="currentColor" strokeWidth="1.3" />
                  <path d="M104 54 H142 M218 116 H256" stroke="currentColor" strokeWidth="1.2" strokeDasharray="3 3" />
                </svg>
              </div>
            </div>
          </div>
        </StageSwipe>
      </div>

      {/* Installation 03 — INTERFACE (Asymmetric Proportional Study) */}
      <div className="dk-exhibit-wall overflow-hidden px-[5%] py-16 sm:py-24 border-b border-[#8FA3BF]/15 bg-transparent">
        <StageSwipe direction="right">
          <div className="max-w-[1240px] mx-auto grid grid-cols-1 md:grid-cols-12 gap-8 md:gap-12 items-center">
            <div className="md:col-span-5 order-2 md:order-1">
              {/* Proportional Grid Study SVG */}
              <svg
                aria-hidden="true"
                viewBox="0 0 320 200"
                className="w-full max-w-[340px] h-auto text-[#8FA3BF]"
                fill="none"
              >
                <rect x="8" y="8" width="304" height="184" stroke="currentColor" strokeOpacity="0.25" />
                <rect x="24" y="24" width="176" height="152" stroke="#D6B982" strokeWidth="1.3" />
                <rect x="212" y="24" width="84" height="72" stroke="currentColor" strokeOpacity="0.35" />
                <rect x="212" y="108" width="84" height="68" fill="#D6B982" fillOpacity="0.08" stroke="#D6B982" strokeOpacity="0.4" />
                <line x1="40" y1="54" x2="152" y2="54" stroke="currentColor" strokeWidth="1.5" strokeOpacity="0.55" />
                <line x1="40" y1="74" x2="128" y2="74" stroke="currentColor" strokeOpacity="0.25" />
              </svg>
            </div>

            <div className="md:col-span-7 order-1 md:order-2">
              <div className="flex items-center gap-4 mb-4">
                <span
                  className="text-[11px] font-semibold tracking-[0.2em] text-[#C6A972]"
                  style={{ fontFamily: "'IBM Plex Mono', monospace" }}
                >
                  03 · {PROCESS_STAGES[2].phase}
                </span>
                <span className="h-px flex-1 bg-[#D6B982]/20" />
              </div>

              <div
                className="dk-exhibit-numeral mb-3 font-bold tracking-[-0.05em] text-[#D6B982] select-none"
                style={{
                  fontFamily: "'Inter', sans-serif",
                  fontSize: 'clamp(4.25rem, 10vw, 8.5rem)',
                  lineHeight: 0.9,
                }}
              >
                03
              </div>

              <h3
                className="m-0 font-normal italic text-[#F6F1E7] tracking-[-0.02em]"
                style={{
                  fontFamily: "'Fraunces', serif",
                  fontSize: 'clamp(2rem, 4vw, 3.35rem)',
                  lineHeight: 1.08,
                }}
              >
                {PROCESS_STAGES[2].title}
              </h3>
              <p
                className="mt-5 mb-0 text-[15.5px] sm:text-[16.5px] leading-[1.7] text-[#D2CCC0] max-w-[560px]"
                style={{ fontFamily: "'Inter', sans-serif" }}
              >
                {PROCESS_STAGES[2].description}
              </p>
            </div>
          </div>
        </StageSwipe>
      </div>

      {/* Installation 04 — ENGINEERING (Deep Royal-Navy Gallery Chamber) */}
      <div className="dk-exhibit-wall overflow-hidden px-[5%] py-20 sm:py-28 border-b border-[#8FA3BF]/15 bg-[#070C17]/30 text-[#F6F1E7]">
        <StageSwipe direction="left">
          <div className="max-w-[1240px] mx-auto grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-end">
            <div className="lg:col-span-6">
              <div
                className="text-[10.5px] uppercase tracking-[0.22em] text-[#C6A972] mb-3"
                style={{ fontFamily: "'IBM Plex Mono', monospace" }}
              >
                04 // {PROCESS_STAGES[3].phase}
              </div>
              <div
                className="dk-exhibit-numeral mb-3 font-bold tracking-[-0.05em] text-[#D6B982] select-none"
                style={{
                  fontFamily: "'Inter', sans-serif",
                  fontSize: 'clamp(4.25rem, 10vw, 8.5rem)',
                  lineHeight: 0.9,
                }}
              >
                04
              </div>
              <h3
                className="m-0 font-bold uppercase tracking-[-0.035em] text-[#F6F1E7]"
                style={{
                  fontFamily: "'Inter', sans-serif",
                  fontSize: 'clamp(2.1rem, 4.4vw, 3.8rem)',
                  lineHeight: 0.98,
                }}
              >
                {PROCESS_STAGES[3].title}
              </h3>
            </div>

            <div className="lg:col-span-6 lg:border-l lg:border-[#8FA3BF]/20 lg:pl-10">
              <p
                className="m-0 text-[15.5px] sm:text-[16.5px] leading-[1.7] text-[#D2CCC0]"
                style={{ fontFamily: "'Inter', sans-serif" }}
              >
                {PROCESS_STAGES[3].description}
              </p>
            </div>
          </div>
        </StageSwipe>
      </div>

      {/* Installation 05 — VERIFICATION (Architectural Tolerance Wall) */}
      <div className="dk-exhibit-wall overflow-hidden px-[5%] py-16 sm:py-24 border-b border-[#8FA3BF]/15 bg-transparent">
        <StageSwipe direction="right">
          <div className="max-w-[1240px] mx-auto">
            {/* Precision Calibration Scale */}
            <svg
              aria-hidden="true"
              viewBox="0 0 1000 24"
              className="w-full h-5 text-[#96A8C2] mb-8"
              preserveAspectRatio="none"
              fill="none"
            >
              <line x1="0" y1="20" x2="1000" y2="20" stroke="currentColor" strokeOpacity="0.18" />
              {[0, 100, 200, 300, 400, 500, 600, 700, 800, 900, 1000].map((x) => (
                <line
                  key={x}
                  x1={x}
                  y1={x % 200 === 0 ? 4 : 11}
                  x2={x}
                  y2="20"
                  stroke="currentColor"
                  strokeOpacity={x % 200 === 0 ? 0.42 : 0.2}
                />
              ))}
            </svg>

            <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-start">
              <div className="md:col-span-8">
                <div
                  className="text-[10.5px] uppercase tracking-[0.2em] text-[#C6A972] mb-3"
                  style={{ fontFamily: "'IBM Plex Mono', monospace" }}
                >
                  {PROCESS_STAGES[4].metrics[0]} · {PROCESS_STAGES[4].phase}
                </div>
                <h3
                  className="m-0 font-normal text-[#F6F1E7] tracking-[-0.02em]"
                  style={{
                    fontFamily: "'Fraunces', serif",
                    fontSize: 'clamp(1.75rem, 3.2vw, 2.85rem)',
                    lineHeight: 1.14,
                  }}
                >
                  {PROCESS_STAGES[4].title}
                </h3>
                <p
                  className="mt-5 mb-0 text-[15.5px] sm:text-[16.5px] leading-[1.7] text-[#D2CCC0] max-w-[580px]"
                  style={{ fontFamily: "'Inter', sans-serif" }}
                >
                  {PROCESS_STAGES[4].description}
                </p>
              </div>

              <div className="md:col-span-4 md:text-right">
                <div
                  className="dk-exhibit-numeral font-bold tracking-[-0.05em] text-[#D6B982] select-none"
                  style={{
                    fontFamily: "'Inter', sans-serif",
                    fontSize: 'clamp(4.25rem, 10vw, 8.5rem)',
                    lineHeight: 0.9,
                  }}
                >
                  05
                </div>
              </div>
            </div>
          </div>
        </StageSwipe>
      </div>

      {/* Installation 06 — EVOLUTION (Closing Horizon Wall) */}
      <div className="dk-exhibit-wall overflow-hidden px-[5%] py-20 sm:py-28 bg-[#070C17]/30 text-[#F6F1E7]">
        <StageSwipe direction="left">
          <div className="max-w-[1240px] mx-auto grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
            <div className="lg:col-span-5">
              <div
                className="text-[10.5px] uppercase tracking-[0.2em] text-[#C6A972] mb-3"
                style={{ fontFamily: "'IBM Plex Mono', monospace" }}
              >
                06 // {PROCESS_STAGES[5].phase}
              </div>
              <div
                className="dk-exhibit-numeral font-bold tracking-[-0.05em] text-[#D6B982] select-none"
                style={{
                  fontFamily: "'Inter', sans-serif",
                  fontSize: 'clamp(4.25rem, 10vw, 8.5rem)',
                  lineHeight: 0.9,
                }}
              >
                06
              </div>
            </div>

            <div className="lg:col-span-7">
              <h3
                className="m-0 font-normal text-[#F6F1E7] tracking-[-0.02em]"
                style={{
                  fontFamily: "'Fraunces', serif",
                  fontSize: 'clamp(1.85rem, 3.4vw, 3rem)',
                  lineHeight: 1.12,
                }}
              >
                {PROCESS_STAGES[5].title}
              </h3>
              <p
                className="mt-5 mb-0 text-[15.5px] sm:text-[16.5px] leading-[1.7] text-[#D2CCC0] max-w-[580px]"
                style={{ fontFamily: "'Inter', sans-serif" }}
              >
                {PROCESS_STAGES[5].description}
              </p>
            </div>
          </div>
        </StageSwipe>
      </div>
    </section>
  );
}
