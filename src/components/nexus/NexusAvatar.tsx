import { m as motion, useReducedMotion } from 'framer-motion';

interface NexusAvatarProps {
  isOpen: boolean;
  onToggle: () => void;
  avatarSrc?: string;
}

export function NexusAvatar({ isOpen, onToggle }: NexusAvatarProps) {
  const prefersReducedMotion = useReducedMotion();

  return (
    <motion.button
      type="button"
      onClick={onToggle}
      aria-label={isOpen ? 'Close Nexus AI Assistant' : 'Open Nexus AI Assistant'}
      aria-expanded={isOpen}
      aria-controls="dk-nexus-panel"
      initial={prefersReducedMotion ? false : { opacity: 0, scale: 0.9, y: 12 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
      whileHover={prefersReducedMotion ? undefined : { y: -2 }}
      whileTap={prefersReducedMotion ? undefined : { scale: 0.97 }}
      style={{ touchAction: 'manipulation' }}
      className={`group relative w-14 h-14 sm:w-[60px] sm:h-[60px] rounded-full p-[1.5px] transition-all duration-300 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4BE98]/70 ${
        isOpen
          ? 'bg-gradient-to-br from-[#F3E5C8] via-[#CBB591] to-[#5E4A2E] shadow-[0_14px_34px_-8px_rgba(8,13,24,0.75),0_0_24px_-4px_rgba(212,190,152,0.42)]'
          : 'bg-gradient-to-br from-[#DFC8A2]/85 via-[#8C6F47]/55 to-[#252B3B] shadow-[0_14px_34px_-10px_rgba(8,13,24,0.7),0_0_20px_-6px_rgba(212,190,152,0.26)] hover:shadow-[0_18px_40px_-10px_rgba(8,13,24,0.82),0_0_28px_-4px_rgba(212,190,152,0.4)]'
      }`}
    >
      {/* Subtle Breathing Ambient Halo */}
      {!prefersReducedMotion && !isOpen && (
        <motion.span
          aria-hidden="true"
          animate={{ scale: [1, 1.12, 1], opacity: [0.28, 0.06, 0.28] }}
          transition={{ duration: 3.6, repeat: Infinity, ease: 'easeInOut' }}
          className="pointer-events-none absolute -inset-1 rounded-full border border-[#D4BE98]/45"
        />
      )}

      {/* Hover / Focus Label */}
      <span
        aria-hidden="true"
        className="pointer-events-none hidden sm:flex items-center gap-2 absolute right-full mr-3 top-1/2 -translate-y-1/2 translate-x-1.5 opacity-0 group-hover:opacity-100 group-hover:translate-x-0 group-focus-visible:opacity-100 group-focus-visible:translate-x-0 transition-all duration-200 px-3 py-1.5 rounded-full bg-[#0B101B]/95 border border-[#D4BE98]/30 shadow-[0_10px_24px_-8px_rgba(0,0,0,0.65)] whitespace-nowrap"
      >
        <span className="w-1.5 h-1.5 rounded-full bg-[#10B981]" />
        <span
          className="text-[11.5px] font-medium tracking-[0.02em] text-[#FAF8F2]"
          style={{ fontFamily: "'Inter', sans-serif" }}
        >
          Nexus AI Assistant
        </span>
      </span>

      {/* Deep Navy / Charcoal Core with Specular Highlight */}
      <span className="relative flex items-center justify-center w-full h-full rounded-full overflow-hidden bg-[radial-gradient(circle_at_32%_24%,#1C263D_0%,#0B101B_68%,#070A12_100%)] ring-1 ring-inset ring-white/15">
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_30%_20%,rgba(255,255,255,0.14)_0%,transparent_52%)]"
        />

        {/* Abstract Neural Intelligence Core Symbol */}
        <svg
          viewBox="0 0 36 36"
          fill="none"
          aria-hidden="true"
          className="relative z-10 w-7 h-7 sm:w-[30px] sm:h-[30px] transition-transform duration-300 ease-out group-hover:scale-105"
        >
          <defs>
            <linearGradient id="dk-nexus-core" x1="8" y1="6" x2="28" y2="30" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#FAF8F2" />
              <stop offset="55%" stopColor="#DFC8A2" />
              <stop offset="100%" stopColor="#9C7E52" />
            </linearGradient>
          </defs>

          {/* Outer Neural Orbit */}
          <circle
            cx="18"
            cy="18"
            r="12.5"
            stroke="#D4BE98"
            strokeOpacity="0.32"
            strokeWidth="1"
            strokeDasharray="2.5 3"
          />

          {/* Subtle Connecting Synapses */}
          <path
            d="M18 5.5V10.5M18 25.5V30.5M5.5 18H10.5M25.5 18H30.5"
            stroke="#D4BE98"
            strokeOpacity="0.48"
            strokeWidth="1"
            strokeLinecap="round"
          />

          {/* Central 4-Point AI Intelligence Core */}
          <path
            d="M18 8.2C18.55 13.75 22.25 17.45 27.8 18C22.25 18.55 18.55 22.25 18 27.8C17.45 22.25 13.75 18.55 8.2 18C13.75 17.45 17.45 13.75 18 8.2Z"
            fill="url(#dk-nexus-core)"
          />

          {/* Inner Precision Core Highlight */}
          <circle cx="18" cy="18" r="2.1" fill="#0B101B" />
          <circle cx="18" cy="18" r="1" fill="#FAF8F2" />

          {/* Orbital Neural Nodes */}
          <circle cx="18" cy="5.5" r="1.25" fill="#DFC8A2" />
          <circle cx="29.2" cy="12.2" r="1.05" fill="#FAF8F2" fillOpacity="0.78" />
          <circle cx="7.2" cy="24.2" r="1.05" fill="#DFC8A2" fillOpacity="0.7" />
        </svg>
      </span>

      {/* Refined Online Status Indicator */}
      <span
        aria-label="Online"
        className="absolute bottom-0.5 right-0.5 flex items-center justify-center w-3.5 h-3.5 rounded-full bg-[#0B101B] ring-1 ring-[#D4BE98]/55 shadow-sm"
      >
        <span className="w-2 h-2 rounded-full bg-[#10B981] shadow-[0_0_6px_rgba(16,185,129,0.75)]" />
      </span>
    </motion.button>
  );
}
