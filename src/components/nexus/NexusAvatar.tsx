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
          ? 'bg-gradient-to-br from-[#F3E5C8] via-[#CBB591] to-[#5E4A2E] shadow-[0_14px_34px_-8px_rgba(6,10,20,0.78),0_0_22px_-6px_rgba(212,190,152,0.38)]'
          : 'bg-gradient-to-br from-[#E2CDA8]/85 via-[#8C6F47]/55 to-[#232938] shadow-[0_14px_34px_-10px_rgba(6,10,20,0.72),0_0_18px_-6px_rgba(212,190,152,0.22)] hover:shadow-[0_18px_38px_-10px_rgba(6,10,20,0.84),0_0_24px_-4px_rgba(212,190,152,0.34)]'
      }`}
    >
      {/* Restrained Breathing Glow */}
      {!prefersReducedMotion && !isOpen && (
        <motion.span
          aria-hidden="true"
          animate={{ scale: [1, 1.1, 1], opacity: [0.26, 0.06, 0.26] }}
          transition={{ duration: 3.8, repeat: Infinity, ease: 'easeInOut' }}
          className="pointer-events-none absolute -inset-1 rounded-full border border-[#D4BE98]/40"
        />
      )}

      {/* Hover / Focus Label */}
      <span
        aria-hidden="true"
        className="pointer-events-none hidden sm:flex items-center gap-2 absolute right-full mr-3 top-1/2 -translate-y-1/2 translate-x-1.5 opacity-0 group-hover:opacity-100 group-hover:translate-x-0 group-focus-visible:opacity-100 group-focus-visible:translate-x-0 transition-all duration-200 px-3 py-1.5 rounded-full bg-[#090E1A]/95 border border-[#D4BE98]/30 shadow-[0_10px_24px_-8px_rgba(0,0,0,0.65)] whitespace-nowrap"
      >
        <span className="w-1.5 h-1.5 rounded-full bg-[#10B981]" />
        <span
          className="text-[11.5px] font-medium tracking-[0.02em] text-[#FAF8F2]"
          style={{ fontFamily: "'Inter', sans-serif" }}
        >
          Nexus AI Assistant
        </span>
      </span>

      {/* Deep Midnight Navy Core with Glass-Metal Specular Rim */}
      <span className="relative flex items-center justify-center w-full h-full rounded-full overflow-hidden bg-[radial-gradient(circle_at_30%_22%,#162036_0%,#0A0F1A_68%,#060910_100%)] ring-1 ring-inset ring-white/15">
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_28%_18%,rgba(255,255,255,0.14)_0%,transparent_50%)]"
        />

        {/* Custom Interlocked DK × AI Geometric Monogram */}
        <svg
          viewBox="0 0 36 36"
          fill="none"
          aria-hidden="true"
          className="relative z-10 w-7 h-7 sm:w-[31px] sm:h-[31px] transition-transform duration-300 ease-out group-hover:scale-[1.04]"
        >
          <defs>
            <linearGradient id="dk-monogram-gold" x1="8" y1="8" x2="28" y2="28" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#FAF8F2" />
              <stop offset="45%" stopColor="#DFC8A2" />
              <stop offset="100%" stopColor="#9D7F53" />
            </linearGradient>
          </defs>

          {/* Subtle Precision Inner Ring */}
          <circle
            cx="18"
            cy="18"
            r="14.2"
            stroke="#D4BE98"
            strokeOpacity="0.18"
            strokeWidth="0.75"
          />

          {/* Interlocked Geometric "D" */}
          <path
            d="M9.2 10.2H13.4C17.4 10.2 19.6 13.1 19.6 18C19.6 22.9 17.4 25.8 13.4 25.8H9.2V10.2Z"
            stroke="url(#dk-monogram-gold)"
            strokeWidth="2.15"
            strokeLinejoin="round"
            strokeLinecap="round"
          />

          {/* Interlocked Geometric "K" */}
          <path
            d="M19.6 10.2V25.8"
            stroke="url(#dk-monogram-gold)"
            strokeWidth="2.15"
            strokeLinecap="round"
          />
          <path
            d="M26.4 10.6L19.8 17.8L26.6 25.8"
            stroke="url(#dk-monogram-gold)"
            strokeWidth="2.15"
            strokeLinecap="round"
            strokeLinejoin="round"
          />

          {/* Subtle AI Intelligent Core Node at Upper Terminal */}
          <circle
            cx="26.4"
            cy="10.6"
            r="2.4"
            fill="#0A0F1A"
            stroke="#DFC8A2"
            strokeOpacity="0.55"
            strokeWidth="0.85"
          />
          <circle cx="26.4" cy="10.6" r="1.15" fill="#FAF8F2" />
        </svg>
      </span>

      {/* Refined Online Status Indicator */}
      <span
        aria-label="Online"
        className="absolute bottom-0.5 right-0.5 flex items-center justify-center w-3.5 h-3.5 rounded-full bg-[#090E1A] ring-1 ring-[#D4BE98]/55 shadow-sm"
      >
        <span className="w-2 h-2 rounded-full bg-[#10B981] shadow-[0_0_5px_rgba(16,185,129,0.7)]" />
      </span>
    </motion.button>
  );
}
