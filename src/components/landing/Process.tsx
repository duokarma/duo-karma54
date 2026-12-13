import { useState } from 'react';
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

function CuratorAnnotation({
  stage,
  dark = false,
  expanded,
}: {
  stage: ProcessStage;
  dark?: boolean;
  expanded: boolean;
}) {
  return (
    <div
      className={`dk-curator-panel mt-6 pt-4 border-t transition-all duration-400 ${
        dark ? 'border-white/15' : 'border-[#181715]/12'
      } ${expanded ? 'dk-curator-panel--open' : ''}`}
    >
      <div className="flex items-center justify-between gap-3">
        <span
          className={`text-[10px] uppercase tracking-[0.18em] ${
            dark ? 'text-[#A9C2B0]' : 'text-[#3B5947]'
          }`}
          style={{ fontFamily: "'IBM Plex Mono', monospace" }}
        >
          CURATOR NOTE // {stage.curatorTitle}
        </span>
        <span
          className={`md:hidden text-[10px] uppercase tracking-[0.14em] ${
            dark ? 'text-white/60' : 'text-[#5A665E]'
          }`}
          style={{ fontFamily: "'IBM Plex Mono', monospace" }}
        >
          {expanded ? '−' : '+'}
        </span>
      </div>

      <div className="dk-curator-body">
        <p
          className={`mt-2 mb-0 text-[13.5px] leading-[1.6] ${
            dark ? 'text-[#D6DBD7]' : 'text-[#455149]'
          }`}
          style={{ fontFamily: "'Inter', sans-serif" }}
        >
          {stage.curatorDetail}
        </p>
      </div>
    </div>
  );
}

export function Process() {
  const [openStep, setOpenStep] = useState<string | null>(null);

  const toggleStep = (step: string) => {
    setOpenStep((prev) => (prev === step ? null : step));
  };

  return (
    <section
      id="process"
      aria-labelledby="process-exhibition-heading"
      className="relative overflow-hidden border-b border-[#D5D2C8]"
      style={{
        background: 'linear-gradient(180deg, #FAF8F2 0%, #F3F0E7 100%)',
      }}
    >
      <style>{`
        .dk-exhibit-wall {
          transition: background-color 420ms ease;
        }

        .dk-curator-body {
          max-height: 0;
          opacity: 0;
          overflow: hidden;
          transform: translateY(6px);
          transition:
            max-height 420ms cubic-bezier(0.22, 1, 0.36, 1),
            opacity 340ms ease,
            transform 380ms cubic-bezier(0.22, 1, 0.36, 1);
        }

        .dk-curator-panel--open .dk-curator-body {
          max-height: 140px;
          opacity: 1;
          transform: translateY(0);
        }

        @media (hover: hover) and (pointer: fine) {
          .dk-exhibit-wall:hover .dk-curator-body,
          .dk-exhibit-wall:focus-within .dk-curator-body {
            max-height: 140px;
            opacity: 1;
            transform: translateY(0);
          }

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
      <div className="px-[5%] pt-24 pb-16 sm:pt-32 sm:pb-24 border-b border-[#181715]/10">
        <div className="max-w-[1240px] mx-auto">
          <Reveal>
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-end">
              <div className="lg:col-span-8">
                <Eyebrow accentColor="#3B5947">OUR PROCESS · EXHIBITION 01–06</Eyebrow>
                <h2
                  id="process-exhibition-heading"
                  className="mt-5 mb-0 font-bold uppercase tracking-[-0.045em] text-[#181715]"
                  style={{
                    fontFamily: "'Inter', sans-serif",
                    fontSize: 'clamp(3rem, 8.2vw, 6.75rem)',
                    lineHeight: 0.92,
                  }}
                >
                  HOW WE
                  <br />
                  <span className="text-[#3B5947]">WORK.</span>
                </h2>
              </div>

              <div className="lg:col-span-4 lg:pb-2 border-l border-[#181715]/15 pl-5 sm:pl-6">
                <div
                  className="text-[10.5px] uppercase tracking-[0.18em] text-[#3B5947] mb-2"
                  style={{ fontFamily: "'IBM Plex Mono', monospace" }}
                >
                  GALLERY GUIDE
                </div>
                <p
                  className="m-0 text-[14.5px] sm:text-[15px] leading-[1.65] text-[#455149]"
                  style={{ fontFamily: "'Inter', sans-serif" }}
                >
                  Six architectural stages from initial discovery to ongoing system evolution.
                  Explore each installation in sequence.
                </p>
              </div>
            </div>
          </Reveal>
        </div>
      </div>

      {/* Installation 01 — DISCOVERY (Warm Ivory Monumental Wall) */}
      <div
        role="button"
        tabIndex={0}
        onClick={() => toggleStep(PROCESS_STAGES[0].step)}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            toggleStep(PROCESS_STAGES[0].step);
          }
        }}
        className="dk-exhibit-wall px-[5%] py-16 sm:py-24 border-b border-[#181715]/10 bg-[#FAF8F2] cursor-pointer focus:outline-none"
      >
        <Reveal>
          <div className="max-w-[1240px] mx-auto grid grid-cols-1 md:grid-cols-12 gap-8 md:gap-10 items-start">
            <div className="md:col-span-5 flex flex-col justify-between">
              <div
                className="text-[10.5px] uppercase tracking-[0.2em] text-[#3B5947]"
                style={{ fontFamily: "'IBM Plex Mono', monospace" }}
              >
                {PROCESS_STAGES[0].metrics[0]} · {PROCESS_STAGES[0].phase}
              </div>
              <div
                className="dk-exhibit-numeral mt-2 font-bold tracking-[-0.05em] text-[#181715] select-none"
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
                className="mt-6 w-56 h-auto text-[#3B5947]"
                fill="none"
              >
                <line x1="0" y1="32" x2="250" y2="32" stroke="currentColor" strokeOpacity="0.28" />
                <circle cx="24" cy="32" r="5" fill="#FAF8F2" stroke="currentColor" strokeWidth="1.5" />
                <circle cx="116" cy="32" r="5" fill="#FAF8F2" stroke="currentColor" strokeWidth="1.5" />
                <circle cx="212" cy="32" r="7" fill="currentColor" fillOpacity="0.16" stroke="currentColor" strokeWidth="1.5" />
                <line x1="24" y1="12" x2="24" y2="52" stroke="currentColor" strokeOpacity="0.2" strokeDasharray="2 3" />
                <line x1="212" y1="12" x2="212" y2="52" stroke="currentColor" strokeOpacity="0.2" strokeDasharray="2 3" />
              </svg>
            </div>

            <div className="md:col-span-7 md:pt-4 md:border-l md:border-[#181715]/10 md:pl-10">
              <h3
                className="m-0 font-normal text-[#181715] tracking-[-0.02em]"
                style={{
                  fontFamily: "'Fraunces', serif",
                  fontSize: 'clamp(1.75rem, 3.1vw, 2.75rem)',
                  lineHeight: 1.14,
                }}
              >
                {PROCESS_STAGES[0].title}
              </h3>
              <p
                className="mt-5 mb-0 text-[15.5px] sm:text-[16.5px] leading-[1.7] text-[#455149] max-w-[560px]"
                style={{ fontFamily: "'Inter', sans-serif" }}
              >
                {PROCESS_STAGES[0].description}
              </p>
              <CuratorAnnotation
                stage={PROCESS_STAGES[0]}
                expanded={openStep === PROCESS_STAGES[0].step}
              />
            </div>
          </div>
        </Reveal>
      </div>

      {/* Installation 02 — ARCHITECTURE (Sage-Tinted Blueprint Bay) */}
      <div
        role="button"
        tabIndex={0}
        onClick={() => toggleStep(PROCESS_STAGES[1].step)}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            toggleStep(PROCESS_STAGES[1].step);
          }
        }}
        className="dk-exhibit-wall px-[5%] py-16 sm:py-24 border-b border-[#181715]/10 cursor-pointer focus:outline-none"
        style={{ background: '#E9EFEA' }}
      >
        <Reveal>
          <div className="max-w-[1240px] mx-auto">
            <div className="flex flex-wrap items-baseline justify-between gap-4 pb-6 border-b border-[#2D5A40]/20">
              <span
                className="text-[10.5px] uppercase tracking-[0.2em] text-[#2D5A40]"
                style={{ fontFamily: "'IBM Plex Mono', monospace" }}
              >
                02 // {PROCESS_STAGES[1].phase}
              </span>
              <span
                className="text-[10.5px] uppercase tracking-[0.2em] text-[#4B6354]"
                style={{ fontFamily: "'IBM Plex Mono', monospace" }}
              >
                {PROCESS_STAGES[1].metrics[1]}
              </span>
            </div>

            <div className="mt-8 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
              <div className="lg:col-span-7">
                <h3
                  className="m-0 font-bold uppercase tracking-[-0.03em] text-[#17261D]"
                  style={{
                    fontFamily: "'Inter', sans-serif",
                    fontSize: 'clamp(1.85rem, 3.6vw, 3.15rem)',
                    lineHeight: 1.04,
                  }}
                >
                  {PROCESS_STAGES[1].title}
                </h3>
                <p
                  className="mt-5 mb-0 text-[15.5px] sm:text-[16.5px] leading-[1.7] text-[#354B3E] max-w-[560px]"
                  style={{ fontFamily: "'Inter', sans-serif" }}
                >
                  {PROCESS_STAGES[1].description}
                </p>
                <CuratorAnnotation
                  stage={PROCESS_STAGES[1]}
                  expanded={openStep === PROCESS_STAGES[1].step}
                />
              </div>

              {/* Architectural Blueprint Elevation SVG */}
              <div className="lg:col-span-5">
                <svg
                  aria-hidden="true"
                  viewBox="0 0 360 170"
                  className="w-full h-auto text-[#2D5A40]"
                  fill="none"
                >
                  <rect x="1" y="1" width="358" height="168" stroke="currentColor" strokeOpacity="0.22" />
                  <line x1="120" y1="1" x2="120" y2="169" stroke="currentColor" strokeOpacity="0.14" />
                  <line x1="240" y1="1" x2="240" y2="169" stroke="currentColor" strokeOpacity="0.14" />
                  <line x1="1" y1="85" x2="359" y2="85" stroke="currentColor" strokeOpacity="0.14" />
                  <rect x="28" y="34" width="76" height="40" stroke="currentColor" strokeWidth="1.3" />
                  <rect x="142" y="34" width="76" height="102" stroke="currentColor" strokeWidth="1.5" fill="currentColor" fillOpacity="0.06" />
                  <rect x="256" y="96" width="76" height="40" stroke="currentColor" strokeWidth="1.3" />
                  <path d="M104 54 H142 M218 116 H256" stroke="currentColor" strokeWidth="1.2" strokeDasharray="3 3" />
                </svg>
              </div>
            </div>
          </div>
        </Reveal>
      </div>

      {/* Installation 03 — INTERFACE (Asymmetric Proportional Study) */}
      <div
        role="button"
        tabIndex={0}
        onClick={() => toggleStep(PROCESS_STAGES[2].step)}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            toggleStep(PROCESS_STAGES[2].step);
          }
        }}
        className="dk-exhibit-wall px-[5%] py-16 sm:py-24 border-b border-[#181715]/10 bg-[#F4F1E8] cursor-pointer focus:outline-none"
      >
        <Reveal>
          <div className="max-w-[1240px] mx-auto grid grid-cols-1 md:grid-cols-12 gap-8 md:gap-12 items-center">
            <div className="md:col-span-5 order-2 md:order-1">
              {/* Proportional Grid Study SVG */}
              <svg
                aria-hidden="true"
                viewBox="0 0 320 200"
                className="w-full max-w-[340px] h-auto text-[#181715]"
                fill="none"
              >
                <rect x="8" y="8" width="304" height="184" stroke="currentColor" strokeOpacity="0.25" />
                <rect x="24" y="24" width="176" height="152" stroke="#3B5947" strokeWidth="1.3" />
                <rect x="212" y="24" width="84" height="72" stroke="currentColor" strokeOpacity="0.35" />
                <rect x="212" y="108" width="84" height="68" fill="#3B5947" fillOpacity="0.1" stroke="#3B5947" strokeOpacity="0.4" />
                <line x1="40" y1="54" x2="152" y2="54" stroke="currentColor" strokeWidth="1.5" strokeOpacity="0.55" />
                <line x1="40" y1="74" x2="128" y2="74" stroke="currentColor" strokeOpacity="0.25" />
              </svg>
            </div>

            <div className="md:col-span-7 order-1 md:order-2">
              <div className="flex items-center gap-4 mb-4">
                <span
                  className="text-[11px] font-semibold tracking-[0.2em] text-[#3B5947]"
                  style={{ fontFamily: "'IBM Plex Mono', monospace" }}
                >
                  03 · {PROCESS_STAGES[2].phase}
                </span>
                <span className="h-px flex-1 bg-[#181715]/12" />
              </div>

              <h3
                className="m-0 font-normal italic text-[#181715] tracking-[-0.02em]"
                style={{
                  fontFamily: "'Fraunces', serif",
                  fontSize: 'clamp(2rem, 4vw, 3.35rem)',
                  lineHeight: 1.08,
                }}
              >
                {PROCESS_STAGES[2].title}
              </h3>
              <p
                className="mt-5 mb-0 text-[15.5px] sm:text-[16.5px] leading-[1.7] text-[#455149] max-w-[560px]"
                style={{ fontFamily: "'Inter', sans-serif" }}
              >
                {PROCESS_STAGES[2].description}
              </p>
              <CuratorAnnotation
                stage={PROCESS_STAGES[2]}
                expanded={openStep === PROCESS_STAGES[2].step}
              />
            </div>
          </div>
        </Reveal>
      </div>

      {/* Installation 04 — ENGINEERING (Dark Charcoal Gallery Chamber) */}
      <div
        role="button"
        tabIndex={0}
        onClick={() => toggleStep(PROCESS_STAGES[3].step)}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            toggleStep(PROCESS_STAGES[3].step);
          }
        }}
        className="dk-exhibit-wall px-[5%] py-20 sm:py-28 border-b border-white/10 bg-[#181B18] text-[#FAF8F2] cursor-pointer focus:outline-none"
      >
        <Reveal>
          <div className="max-w-[1240px] mx-auto grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-end">
            <div className="lg:col-span-6">
              <div
                className="text-[10.5px] uppercase tracking-[0.22em] text-[#A9C2B0] mb-3"
                style={{ fontFamily: "'IBM Plex Mono', monospace" }}
              >
                04 // {PROCESS_STAGES[3].phase}
              </div>
              <h3
                className="m-0 font-bold uppercase tracking-[-0.035em] text-[#FAF8F2]"
                style={{
                  fontFamily: "'Inter', sans-serif",
                  fontSize: 'clamp(2.1rem, 4.4vw, 3.8rem)',
                  lineHeight: 0.98,
                }}
              >
                {PROCESS_STAGES[3].title}
              </h3>
            </div>

            <div className="lg:col-span-6 lg:border-l lg:border-white/15 lg:pl-10">
              <p
                className="m-0 text-[15.5px] sm:text-[16.5px] leading-[1.7] text-[#D3D8D4]"
                style={{ fontFamily: "'Inter', sans-serif" }}
              >
                {PROCESS_STAGES[3].description}
              </p>
              <CuratorAnnotation
                stage={PROCESS_STAGES[3]}
                dark
                expanded={openStep === PROCESS_STAGES[3].step}
              />
            </div>
          </div>
        </Reveal>
      </div>

      {/* Installation 05 — VERIFICATION (Architectural Tolerance Wall) */}
      <div
        role="button"
        tabIndex={0}
        onClick={() => toggleStep(PROCESS_STAGES[4].step)}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            toggleStep(PROCESS_STAGES[4].step);
          }
        }}
        className="dk-exhibit-wall px-[5%] py-16 sm:py-24 border-b border-[#181715]/10 bg-[#FAF8F2] cursor-pointer focus:outline-none"
      >
        <Reveal>
          <div className="max-w-[1240px] mx-auto">
            {/* Precision Calibration Scale */}
            <svg
              aria-hidden="true"
              viewBox="0 0 1000 24"
              className="w-full h-5 text-[#181715] mb-8"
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
                  className="text-[10.5px] uppercase tracking-[0.2em] text-[#3B5947] mb-3"
                  style={{ fontFamily: "'IBM Plex Mono', monospace" }}
                >
                  {PROCESS_STAGES[4].metrics[0]} · {PROCESS_STAGES[4].phase}
                </div>
                <h3
                  className="m-0 font-normal text-[#181715] tracking-[-0.02em]"
                  style={{
                    fontFamily: "'Fraunces', serif",
                    fontSize: 'clamp(1.75rem, 3.2vw, 2.85rem)',
                    lineHeight: 1.14,
                  }}
                >
                  {PROCESS_STAGES[4].title}
                </h3>
                <p
                  className="mt-5 mb-0 text-[15.5px] sm:text-[16.5px] leading-[1.7] text-[#455149] max-w-[580px]"
                  style={{ fontFamily: "'Inter', sans-serif" }}
                >
                  {PROCESS_STAGES[4].description}
                </p>
                <CuratorAnnotation
                  stage={PROCESS_STAGES[4]}
                  expanded={openStep === PROCESS_STAGES[4].step}
                />
              </div>

              <div className="md:col-span-4 md:text-right">
                <div
                  className="dk-exhibit-numeral font-bold tracking-[-0.05em] text-[#181715]/15 select-none"
                  style={{
                    fontFamily: "'Inter', sans-serif",
                    fontSize: 'clamp(4rem, 9vw, 7.5rem)',
                    lineHeight: 0.9,
                  }}
                >
                  05
                </div>
              </div>
            </div>
          </div>
        </Reveal>
      </div>

      {/* Installation 06 — EVOLUTION (Closing Horizon Wall) */}
      <div
        role="button"
        tabIndex={0}
        onClick={() => toggleStep(PROCESS_STAGES[5].step)}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            toggleStep(PROCESS_STAGES[5].step);
          }
        }}
        className="dk-exhibit-wall px-[5%] py-20 sm:py-28 bg-[#EFECE3] cursor-pointer focus:outline-none"
      >
        <Reveal>
          <div className="max-w-[1240px] mx-auto grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
            <div className="lg:col-span-5">
              <div
                className="text-[10.5px] uppercase tracking-[0.2em] text-[#3B5947] mb-3"
                style={{ fontFamily: "'IBM Plex Mono', monospace" }}
              >
                06 // {PROCESS_STAGES[5].phase}
              </div>
              <div
                className="dk-exhibit-numeral font-bold tracking-[-0.05em] text-[#3B5947]"
                style={{
                  fontFamily: "'Inter', sans-serif",
                  fontSize: 'clamp(3.75rem, 8.5vw, 7rem)',
                  lineHeight: 0.92,
                }}
              >
                06
              </div>
            </div>

            <div className="lg:col-span-7">
              <h3
                className="m-0 font-normal text-[#181715] tracking-[-0.02em]"
                style={{
                  fontFamily: "'Fraunces', serif",
                  fontSize: 'clamp(1.85rem, 3.4vw, 3rem)',
                  lineHeight: 1.12,
                }}
              >
                {PROCESS_STAGES[5].title}
              </h3>
              <p
                className="mt-5 mb-0 text-[15.5px] sm:text-[16.5px] leading-[1.7] text-[#455149] max-w-[580px]"
                style={{ fontFamily: "'Inter', sans-serif" }}
              >
                {PROCESS_STAGES[5].description}
              </p>
              <CuratorAnnotation
                stage={PROCESS_STAGES[5]}
                expanded={openStep === PROCESS_STAGES[5].step}
              />
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
