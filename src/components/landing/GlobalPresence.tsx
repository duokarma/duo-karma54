import { m as motion, useReducedMotion } from 'framer-motion';

const APPLE_EASE = [0.22, 1, 0.36, 1] as [number, number, number, number];

// Delays in seconds
const TIMINGS = {
  line1: 0.8,
  node1: 1.4,
  line2: 1.4,
  node2: 2.0,
  line3: 2.0,
  node3: 2.6,
  line4: 2.6,
  node4: 3.2,
  line5: 3.2,
  node5: 3.8,
  shimmer: 5.0,
  finalText: 5.6,
};

const drawLine = (drawDelay: number, shimmerDelay: number) => {
  const duration = shimmerDelay - drawDelay + 1.2;
  return {
    hidden: { pathLength: 0, opacity: 0 },
    visible: {
      pathLength: 1,
      opacity: [0, 0.6, 0.6, 0.3, 0.6],
      strokeWidth: 1,
      transition: {
        pathLength: { duration: 1.4, delay: drawDelay, ease: APPLE_EASE },
        opacity: { duration, times: [0, 0.1, 0.85, 0.92, 1], delay: drawDelay, ease: 'easeInOut' as any },
      },
    },
  };
};

const fadeUp = (delay: number) => ({
  hidden: { opacity: 0, y: 12 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.8, delay, ease: APPLE_EASE } },
});

const nodeVariants = (delay: number) => ({
  hidden: { scale: 0, opacity: 0 },
  visible: { scale: 1, opacity: 1, transition: { duration: 0.5, delay, ease: APPLE_EASE } },
});

const pulseVariants = (delay: number) => ({
  hidden: { scale: 0.1, opacity: 0 },
  visible: {
    scale: [0.1, 1.8],
    opacity: [0, 0.35, 0],
    transition: { duration: 3.0, delay, repeat: Infinity, ease: 'easeOut' as any },
  },
});

export function GlobalPresence() {
  return (
    <motion.section
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, amount: 0.1 }}
      className="relative -mt-px w-full md:min-h-screen flex items-center justify-center overflow-hidden font-sans py-12 md:py-0"
      style={{
        backgroundColor: '#05070B',
        backgroundImage:
          'radial-gradient(ellipse 76% 62% at 50% 52%, #0E1525 0%, #090C14 54%, #05070B 100%)',
      }}
    >
      {/* Seamless top blend from Founders (#05070B) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-32 sm:h-44 md:h-56 z-[2]"
        style={{
          background:
            'linear-gradient(180deg, #05070B 0%, #05070B 18%, rgba(5, 7, 11, 0.72) 52%, rgba(5, 7, 11, 0.28) 78%, rgba(5, 7, 11, 0) 100%)',
        }}
      />

      {/* Seamless bottom blend into FreelancerCollaboration (#1B1E24) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-24 sm:h-32 md:h-40 z-[1]"
        style={{
          background:
            'linear-gradient(180deg, rgba(27, 30, 36, 0) 0%, rgba(27, 30, 36, 0.46) 48%, rgba(27, 30, 36, 0.88) 80%, #1B1E24 100%)',
        }}
      />

      {/* Subtle cinematic studio lighting & soft gold reflection */}
      <div className="absolute inset-0 pointer-events-none z-0">
        <div
          className="absolute inset-0 hidden md:block"
          style={{
            background:
              'radial-gradient(circle 280px at 50% 50%, rgba(212, 184, 134, 0.09) 0%, rgba(185, 160, 120, 0.03) 45%, transparent 75%)',
          }}
        />
        <div
          className="absolute inset-0 md:hidden"
          style={{
            background:
              'radial-gradient(circle 200px at 50% 10%, rgba(212, 184, 134, 0.09) 0%, rgba(185, 160, 120, 0.03) 45%, transparent 75%)',
          }}
        />
        <div
          className="absolute inset-0 opacity-[0.02]"
          style={{ backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noise'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noise)'/%3E%3C/svg%3E")` }}
        />
      </div>

      {/* DESKTOP LAYOUT (>= 768px) */}
      <div className="hidden md:block relative w-full max-w-[1200px] aspect-[12/8] mx-auto z-10">
        <DesktopAnimation />
      </div>

      {/* MOBILE LAYOUT (< 768px) */}
      <div className="md:hidden relative w-full max-w-[400px] mx-auto z-10 mt-8" style={{ aspectRatio: '4/12.5' }}>
        <MobileAnimation />
      </div>
    </motion.section>
  );
}

function DesktopAnimation() {
  return (
    <>
      {/* Final Story Text positioned at the TOP */}
      <motion.div variants={fadeUp(TIMINGS.finalText)} className="absolute left-[50%] top-[12%] -translate-x-1/2 flex flex-col items-center whitespace-nowrap">
        <p className="text-[20px] font-light tracking-[0.12em] text-[#F1F1EF] opacity-90 uppercase" style={{ fontFamily: "'IBM Plex Mono', monospace" }}>
          Building software beyond borders.
        </p>
      </motion.div>

      <svg viewBox="0 0 1200 800" className="absolute inset-0 w-full h-full pointer-events-none">
        {/* Animated Lines - Restrained Champagne Gold / Subtle warm charcoal */}
        <motion.path d="M 600,400 C 450,400 350,250 250,250" fill="none" stroke="#B9A078" className="opacity-50" variants={drawLine(TIMINGS.line1, TIMINGS.shimmer)} />
        <motion.path d="M 600,400 C 750,400 850,250 950,250" fill="none" stroke="#B9A078" className="opacity-50" variants={drawLine(TIMINGS.line2, TIMINGS.shimmer)} />
        <motion.path d="M 600,400 C 450,400 300,550 200,550" fill="none" stroke="#B9A078" className="opacity-50" variants={drawLine(TIMINGS.line3, TIMINGS.shimmer)} />
        <motion.path d="M 600,400 C 750,400 900,550 1000,550" fill="none" stroke="#B9A078" className="opacity-50" variants={drawLine(TIMINGS.line4, TIMINGS.shimmer)} />
        <motion.path d="M 600,400 C 600,500 600,600 600,700" fill="none" stroke="#B9A078" className="opacity-50" variants={drawLine(TIMINGS.line5, TIMINGS.shimmer)} />

        {/* Small, refined connection points */}
        <g>
          <motion.circle cx="250" cy="250" r="2.5" fill="#B9A078" variants={nodeVariants(TIMINGS.node1)} />
          <motion.circle cx="250" cy="250" r="2.5" fill="none" stroke="#B9A078" strokeWidth="0.75" variants={pulseVariants(TIMINGS.node1)} />
        </g>
        <g>
          <motion.circle cx="950" cy="250" r="2.5" fill="#B9A078" variants={nodeVariants(TIMINGS.node2)} />
          <motion.circle cx="950" cy="250" r="2.5" fill="none" stroke="#B9A078" strokeWidth="0.75" variants={pulseVariants(TIMINGS.node2)} />
        </g>
        <g>
          <motion.circle cx="200" cy="550" r="2.5" fill="#B9A078" variants={nodeVariants(TIMINGS.node3)} />
          <motion.circle cx="200" cy="550" r="2.5" fill="none" stroke="#B9A078" strokeWidth="0.75" variants={pulseVariants(TIMINGS.node3)} />
        </g>
        <g>
          <motion.circle cx="1000" cy="550" r="2.5" fill="#B9A078" variants={nodeVariants(TIMINGS.node4)} />
          <motion.circle cx="1000" cy="550" r="2.5" fill="none" stroke="#B9A078" strokeWidth="0.75" variants={pulseVariants(TIMINGS.node4)} />
        </g>
        <g>
          <motion.circle cx="600" cy="700" r="2.5" fill="#B9A078" variants={nodeVariants(TIMINGS.node5)} />
          <motion.circle cx="600" cy="700" r="2.5" fill="none" stroke="#B9A078" strokeWidth="0.75" variants={pulseVariants(TIMINGS.node5)} />
        </g>
      </svg>

      {/* Center Logo Overlay - Authentic logo without artificial illumination */}
      <LogoOverlay className="absolute left-[50%] top-[50%] -translate-x-1/2 -translate-y-1/2" />
      
      {/* 1. India */}
      <motion.div variants={fadeUp(TIMINGS.node1)} className="absolute left-[20.8%] top-[31.25%] -translate-x-1/2 -translate-y-[135%] flex flex-col items-center whitespace-nowrap">
        <div className="flex items-center gap-2.5 mb-1 px-3 py-1 rounded-full border border-[#292D35] bg-[#191C22]/95">
          <img src="https://flagcdn.com/in.svg" alt="India" className="w-4 object-contain rounded-[2px]" />
          <span className="text-[15px] font-medium tracking-[0.14em] text-[#F1F1EF]">INDIA</span>
        </div>
        <p className="text-[#AAB4C2] font-light text-[13.5px] tracking-normal">Engineering Digital Products</p>
      </motion.div>

      {/* 2. Kuwait */}
      <motion.div variants={fadeUp(TIMINGS.node2)} className="absolute left-[79.1%] top-[31.25%] -translate-x-1/2 -translate-y-[135%] flex flex-col items-center whitespace-nowrap">
        <div className="flex items-center gap-2.5 mb-1 px-3 py-1 rounded-full border border-[#292D35] bg-[#191C22]/95">
          <img src="https://flagcdn.com/kw.svg" alt="Kuwait" className="w-4 object-contain rounded-[2px]" />
          <span className="text-[15px] font-medium tracking-[0.14em] text-[#F1F1EF]">KUWAIT</span>
        </div>
        <p className="text-[#AAB4C2] font-light text-[13.5px] tracking-normal">Business Automation</p>
      </motion.div>

      {/* 3. Australia */}
      <motion.div variants={fadeUp(TIMINGS.node3)} className="absolute left-[16.6%] top-[68.75%] -translate-x-1/2 pt-6 flex flex-col items-center whitespace-nowrap">
        <div className="flex items-center gap-2.5 mb-1 px-3 py-1 rounded-full border border-[#292D35] bg-[#191C22]/95">
          <img src="https://flagcdn.com/au.svg" alt="Australia" className="w-4 object-contain rounded-[2px]" />
          <span className="text-[15px] font-medium tracking-[0.14em] text-[#F1F1EF]">AUSTRALIA</span>
        </div>
        <p className="text-[#AAB4C2] font-light text-[13.5px] tracking-normal">Scalable SaaS Solutions</p>
      </motion.div>

      {/* 4. Dubai */}
      <motion.div variants={fadeUp(TIMINGS.node4)} className="absolute left-[83.3%] top-[68.75%] -translate-x-1/2 pt-6 flex flex-col items-center whitespace-nowrap">
        <div className="flex items-center gap-2.5 mb-1 px-3 py-1 rounded-full border border-[#292D35] bg-[#191C22]/95">
          <img src="https://flagcdn.com/ae.svg" alt="Dubai" className="w-4 object-contain rounded-[2px]" />
          <span className="text-[15px] font-medium tracking-[0.14em] text-[#F1F1EF]">DUBAI</span>
        </div>
        <p className="text-[#AAB4C2] font-light text-[13.5px] tracking-normal">Digital Transformation</p>
      </motion.div>

      {/* 5. USA */}
      <motion.div variants={fadeUp(TIMINGS.node5)} className="absolute left-[50%] top-[87.5%] -translate-x-1/2 pt-8 flex flex-col items-center whitespace-nowrap">
        <div className="flex items-center gap-2.5 mb-1 px-3 py-1 rounded-full border border-[#292D35] bg-[#191C22]/95">
          <img src="https://flagcdn.com/us.svg" alt="USA" className="w-4 object-contain rounded-[2px]" />
          <span className="text-[15px] font-medium tracking-[0.14em] text-[#F1F1EF]">USA</span>
        </div>
        <p className="text-[#AAB4C2] font-light text-[13.5px] tracking-normal">Enterprise Innovation</p>
      </motion.div>
    </>
  );
}

function MobileAnimation() {
  return (
    <>
      <svg viewBox="0 0 400 1250" className="absolute inset-0 w-full h-full pointer-events-none">
        <motion.path d="M 200,100 C 250,150 150,200 200,250" fill="none" stroke="#B9A078" className="opacity-50" variants={drawLine(TIMINGS.line1, TIMINGS.shimmer)} />
        <motion.path d="M 200,350 C 150,380 250,420 200,450" fill="none" stroke="#B9A078" className="opacity-50" variants={drawLine(TIMINGS.line2, TIMINGS.shimmer)} />
        <motion.path d="M 200,550 C 250,580 150,620 200,650" fill="none" stroke="#B9A078" className="opacity-50" variants={drawLine(TIMINGS.line3, TIMINGS.shimmer)} />
        <motion.path d="M 200,750 C 150,780 250,820 200,850" fill="none" stroke="#B9A078" className="opacity-50" variants={drawLine(TIMINGS.line4, TIMINGS.shimmer)} />
        <motion.path d="M 200,950 C 250,980 150,1020 200,1050" fill="none" stroke="#B9A078" className="opacity-50" variants={drawLine(TIMINGS.line5, TIMINGS.shimmer)} />

        <g>
          <motion.circle cx="200" cy="250" r="2.5" fill="#B9A078" variants={nodeVariants(TIMINGS.node1)} />
          <motion.circle cx="200" cy="250" r="2.5" fill="none" stroke="#B9A078" strokeWidth="0.75" variants={pulseVariants(TIMINGS.node1)} />
        </g>
        <g>
          <motion.circle cx="200" cy="450" r="2.5" fill="#B9A078" variants={nodeVariants(TIMINGS.node2)} />
          <motion.circle cx="200" cy="450" r="2.5" fill="none" stroke="#B9A078" strokeWidth="0.75" variants={pulseVariants(TIMINGS.node2)} />
        </g>
        <g>
          <motion.circle cx="200" cy="650" r="2.5" fill="#B9A078" variants={nodeVariants(TIMINGS.node3)} />
          <motion.circle cx="200" cy="650" r="2.5" fill="none" stroke="#B9A078" strokeWidth="0.75" variants={pulseVariants(TIMINGS.node3)} />
        </g>
        <g>
          <motion.circle cx="200" cy="850" r="2.5" fill="#B9A078" variants={nodeVariants(TIMINGS.node4)} />
          <motion.circle cx="200" cy="850" r="2.5" fill="none" stroke="#B9A078" strokeWidth="0.75" variants={pulseVariants(TIMINGS.node4)} />
        </g>
        <g>
          <motion.circle cx="200" cy="1050" r="2.5" fill="#B9A078" variants={nodeVariants(TIMINGS.node5)} />
          <motion.circle cx="200" cy="1050" r="2.5" fill="none" stroke="#B9A078" strokeWidth="0.75" variants={pulseVariants(TIMINGS.node5)} />
        </g>
      </svg>

      <LogoOverlay className="absolute left-[50%] top-[8.0%] -translate-x-1/2 -translate-y-1/2 scale-[0.85]" />

      {/* 1. India */}
      <motion.div variants={fadeUp(TIMINGS.node1)} className="absolute left-[50%] top-[22.4%] -translate-x-1/2 flex flex-col items-center whitespace-nowrap text-center pt-1">
        <div className="flex items-center gap-2 mb-1 px-3 py-1 rounded-full border border-[#292D35] bg-[#191C22]/95">
          <img src="https://flagcdn.com/in.svg" alt="India" className="w-4 object-contain rounded-[2px]" />
          <span className="text-[15px] font-medium tracking-[0.14em] text-[#F1F1EF]">INDIA</span>
        </div>
        <p className="text-[#AAB4C2] font-light text-[12.5px] tracking-normal">Engineering Digital Products</p>
      </motion.div>

      {/* 2. Kuwait */}
      <motion.div variants={fadeUp(TIMINGS.node2)} className="absolute left-[50%] top-[38.4%] -translate-x-1/2 flex flex-col items-center whitespace-nowrap text-center pt-1">
        <div className="flex items-center gap-2 mb-1 px-3 py-1 rounded-full border border-[#292D35] bg-[#191C22]/95">
          <img src="https://flagcdn.com/kw.svg" alt="Kuwait" className="w-4 object-contain rounded-[2px]" />
          <span className="text-[15px] font-medium tracking-[0.14em] text-[#F1F1EF]">KUWAIT</span>
        </div>
        <p className="text-[#AAB4C2] font-light text-[12.5px] tracking-normal">Business Automation</p>
      </motion.div>

      {/* 3. Australia */}
      <motion.div variants={fadeUp(TIMINGS.node3)} className="absolute left-[50%] top-[54.4%] -translate-x-1/2 flex flex-col items-center whitespace-nowrap text-center pt-1">
        <div className="flex items-center gap-2 mb-1 px-3 py-1 rounded-full border border-[#292D35] bg-[#191C22]/95">
          <img src="https://flagcdn.com/au.svg" alt="Australia" className="w-4 object-contain rounded-[2px]" />
          <span className="text-[15px] font-medium tracking-[0.14em] text-[#F1F1EF]">AUSTRALIA</span>
        </div>
        <p className="text-[#AAB4C2] font-light text-[12.5px] tracking-normal">Scalable SaaS Solutions</p>
      </motion.div>

      {/* 4. Dubai */}
      <motion.div variants={fadeUp(TIMINGS.node4)} className="absolute left-[50%] top-[70.4%] -translate-x-1/2 flex flex-col items-center whitespace-nowrap text-center pt-1">
        <div className="flex items-center gap-2 mb-1 px-3 py-1 rounded-full border border-[#292D35] bg-[#191C22]/95">
          <img src="https://flagcdn.com/ae.svg" alt="Dubai" className="w-4 object-contain rounded-[2px]" />
          <span className="text-[15px] font-medium tracking-[0.14em] text-[#F1F1EF]">DUBAI</span>
        </div>
        <p className="text-[#AAB4C2] font-light text-[12.5px] tracking-normal">Digital Transformation</p>
      </motion.div>

      {/* 5. USA */}
      <motion.div variants={fadeUp(TIMINGS.node5)} className="absolute left-[50%] top-[86.4%] -translate-x-1/2 flex flex-col items-center whitespace-nowrap text-center pt-1">
        <div className="flex items-center gap-2 mb-1 px-3 py-1 rounded-full border border-[#292D35] bg-[#191C22]/95">
          <img src="https://flagcdn.com/us.svg" alt="USA" className="w-4 object-contain rounded-[2px]" />
          <span className="text-[15px] font-medium tracking-[0.14em] text-[#F1F1EF]">USA</span>
        </div>
        <p className="text-[#AAB4C2] font-light text-[12.5px] tracking-normal">Enterprise Innovation</p>
      </motion.div>

      {/* Final Story Text */}
      <motion.div variants={fadeUp(TIMINGS.finalText)} className="absolute left-[50%] top-[94.4%] -translate-x-1/2 flex flex-col items-center whitespace-nowrap w-full">
        <p className="text-[14px] font-light tracking-[0.1em] text-[#F1F1EF] opacity-90 text-center" style={{ fontFamily: "'IBM Plex Mono', monospace" }}>
          Building software beyond borders.
        </p>
      </motion.div>
    </>
  );
}

function LogoOverlay({ className = "" }: { className?: string }) {
  const prefersReducedMotion = useReducedMotion();

  return (
    <motion.div
      variants={{
        hidden: { opacity: 0, scale: 0.94 },
        visible: {
          opacity: 1,
          scale: 1,
          transition: { duration: 1.0, ease: APPLE_EASE },
        },
      }}
      className={`z-20 flex items-center justify-center ${className}`}
    >
      <div className="relative flex items-center justify-center">
        {/* Soft ambient gold halo behind emblem */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -inset-7 rounded-full"
          style={{
            background:
              'radial-gradient(circle, rgba(212, 184, 134, 0.16) 0%, rgba(185, 160, 120, 0.04) 48%, transparent 72%)',
          }}
        />

        {/* Subtle outer precision ring */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -inset-2.5 rounded-full border border-[#B9A078]/20"
        />

        {/* Metallic gold bezel + deep obsidian frame */}
        <div className="relative z-10 w-[104px] h-[104px] md:w-[122px] md:h-[122px] rounded-full p-[1.5px] bg-gradient-to-b from-[#E7D1A4]/60 via-[#B9A078]/30 to-[#6D5635]/45 shadow-[0_24px_60px_-14px_rgba(0,0,0,0.85),0_0_36px_-10px_rgba(185,160,120,0.22)]">
          <div className="relative w-full h-full rounded-full overflow-hidden bg-[#0A0D14] flex items-center justify-center">
            <img
              src="/logo.jpeg"
              alt="DuoKarma"
              className="w-full h-full object-cover scale-[1.04]"
            />

            {/* Subtle moving light reflection across the logo */}
            {!prefersReducedMotion && (
              <motion.div
                aria-hidden="true"
                initial={{ x: '-140%' }}
                animate={{ x: '160%' }}
                transition={{
                  duration: 2.4,
                  delay: 1.4,
                  repeat: Infinity,
                  repeatDelay: 5.5,
                  ease: [0.4, 0, 0.2, 1],
                }}
                className="pointer-events-none absolute inset-y-0 w-[65%] -skew-x-12"
                style={{
                  background:
                    'linear-gradient(90deg, transparent 0%, rgba(255, 238, 200, 0.16) 50%, transparent 100%)',
                }}
              />
            )}
          </div>
        </div>
      </div>
    </motion.div>
  );
}
