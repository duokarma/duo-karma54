import { Eyebrow } from './ui/Eyebrow';
import { Reveal } from './ui/Reveal';

const PROCESS_STAGES = [
  {
    step: '01',
    phase: 'DISCOVERY',
    title: 'Understanding Business Requirements',
    description:
      'We map your current workflows, operational bottlenecks, and business objectives before writing a single line of code.',
  },
  {
    step: '02',
    phase: 'ARCHITECTURE',
    title: 'Planning Architecture & Workflows',
    description:
      'We structure the data models, role permissions, system boundaries, and integrations cleanly for dependable scale.',
  },
  {
    step: '03',
    phase: 'INTERFACE',
    title: 'UI/UX Design',
    description:
      'Clear, responsive interfaces tailored both for customer-facing websites and daily operational dashboards.',
  },
  {
    step: '04',
    phase: 'ENGINEERING',
    title: 'Development & Integration',
    description:
      'Clean, typed, modular software shipped in visible stages—connecting databases, APIs, and business tools seamlessly.',
  },
  {
    step: '05',
    phase: 'VERIFICATION',
    title: 'Testing & Quality Assurance',
    description:
      'Every flow, permission boundary, and responsive layout is verified across devices before production launch.',
  },
  {
    step: '06',
    phase: 'EVOLUTION',
    title: 'Deployment & Ongoing Improvements',
    description:
      'Production deployment, monitoring, and continuous refinements as business workflows expand and evolve.',
  },
];

export function Process() {
  return (
    <section
      id="process"
      className="px-[5%] py-20 sm:py-28 lg:py-32 border-b border-[#C6D5CA]"
      style={{
        background: 'linear-gradient(180deg, #EAF1EC 0%, #E3ECE5 100%)',
      }}
    >
      <div className="max-w-[1200px] mx-auto">
        <Reveal>
          <div className="mb-14 sm:mb-16 flex flex-col lg:flex-row lg:items-end justify-between gap-6">
            <div>
              <Eyebrow accentColor="#2D5A40">OUR PROCESS</Eyebrow>
              <h2
                className="m-0 font-normal tracking-[-0.02em] text-[#17261D]"
                style={{
                  fontFamily: "'Fraunces', serif",
                  fontSize: 'clamp(28px, 3.6vw, 46px)',
                  lineHeight: 1.14,
                }}
              >
                How we work.
              </h2>
            </div>

            <div
              className="flex items-center gap-3 text-[11px] uppercase tracking-[0.16em] text-[#3B5947]"
              style={{ fontFamily: "'IBM Plex Mono', monospace" }}
            >
              <span className="inline-block w-2 h-2 rounded-full bg-[#2D5A40]" />
              <span>06 STRUCTURED STAGES · END-TO-END DELIVERY</span>
            </div>
          </div>
        </Reveal>

        {/* Connected Structured Process Grid (Desktop 3x2 connected timeline, Mobile vertical spine) */}
        <div className="relative">
          {/* Mobile vertical connecting spine */}
          <div
            aria-hidden="true"
            className="md:hidden absolute left-[15px] top-6 bottom-6 w-px bg-[#B7CBBF]"
          />

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 md:gap-7">
            {PROCESS_STAGES.map((stage, idx) => (
              <Reveal key={stage.step} delay={idx * 0.06} className="h-full">
                <div className="relative pl-10 md:pl-0 h-full flex flex-col">
                  {/* Mobile timeline node marker */}
                  <div
                    aria-hidden="true"
                    className="md:hidden absolute left-2 top-6 w-3.5 h-3.5 rounded-full bg-[#F7FAF8] border-2 border-[#2D5A40]"
                  />

                  {/* Desktop & Tablet horizontal connector track row bar above card */}
                  <div className="hidden md:flex items-center gap-3 mb-3.5">
                    <span className="inline-flex items-center justify-center w-7 h-7 rounded-full bg-[#2D5A40] text-[#F7FAF8] text-[11px] font-mono font-semibold shrink-0">
                      {stage.step}
                    </span>
                    <div className="relative flex-1 h-px bg-[#BED0C4]">
                      <span className="absolute right-0 top-1/2 -translate-y-1/2 w-1.5 h-1.5 rotate-45 border-t border-r border-[#2D5A40]/60" />
                    </div>
                  </div>

                  {/* Off-white Sage Stage Container */}
                  <div className="flex-1 rounded-2xl border border-[#C6D6CB] bg-[#F8FAF8] p-6 sm:p-7 flex flex-col justify-between transition-[border-color,box-shadow] duration-250 hover:border-[#2D5A40]/55 hover:shadow-[0_14px_30px_-16px_rgba(23,38,29,0.16)]">
                    <div>
                      <div className="flex items-center justify-between mb-4">
                        <span
                          className="text-[10.5px] uppercase tracking-[0.16em] text-[#2D5A40] font-semibold"
                          style={{ fontFamily: "'IBM Plex Mono', monospace" }}
                        >
                          <span className="md:hidden mr-1.5">{stage.step} ·</span>
                          STAGE // {stage.phase}
                        </span>
                        <span
                          aria-hidden="true"
                          className="w-2 h-2 rounded-[2px] border border-[#2D5A40]/45 bg-[#E3EDE6]"
                        />
                      </div>

                      <h3
                        className="mb-2.5 text-[20px] sm:text-[21px] font-normal text-[#17261D] leading-[1.25]"
                        style={{ fontFamily: "'Fraunces', serif" }}
                      >
                        {stage.title}
                      </h3>
                      <p
                        className="m-0 text-[14px] sm:text-[14.5px] leading-[1.65] text-[#44594C]"
                        style={{ fontFamily: "'Inter', sans-serif" }}
                      >
                        {stage.description}
                      </p>
                    </div>
                  </div>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
