import { m as motion, useReducedMotion } from 'framer-motion';
import { DkMonogram } from '@/components/shared/DkMonogram';

interface NexusAvatarProps {
  isOpen: boolean;
  onToggle: () => void;
  avatarSrc?: string;
  compact?: boolean;
}

export function NexusAvatar({
  isOpen,
  onToggle,
  avatarSrc,
  compact = false,
}: NexusAvatarProps) {
  const prefersReducedMotion = useReducedMotion();

  return (
    <motion.button
      type="button"
      onClick={onToggle}
      aria-label={isOpen ? 'Close Nexus assistant' : 'Open Nexus assistant'}
      aria-expanded={isOpen}
      aria-controls="dk-nexus-panel"
      initial={prefersReducedMotion ? false : { opacity: 0, scale: 0.9, y: 12 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
      whileHover={prefersReducedMotion ? undefined : { y: -2 }}
      whileTap={prefersReducedMotion ? undefined : { scale: 0.97 }}
      style={{ touchAction: 'manipulation' }}
      className={`group relative ${
        compact ? 'w-11 h-11 md:w-[60px] md:h-[60px]' : 'w-12 h-12 sm:w-[60px] sm:h-[60px]'
      } rounded-full p-[2.5px] transition-all duration-300 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6366F1]/50 ${
        isOpen
          ? 'bg-gradient-to-tr from-[#93C5FD] via-[#C4B5FD] to-[#FDA4AF] shadow-[0_14px_34px_-10px_rgba(15,23,42,0.34)]'
          : 'bg-gradient-to-tr from-[#E2E8F0] via-[#C7D2FE] to-[#FBCFE8] shadow-[0_16px_36px_-12px_rgba(15,23,42,0.28)] hover:shadow-[0_20px_42px_-12px_rgba(15,23,42,0.38)]'
      }`}
    >
      <span className="flex items-center justify-center w-full h-full rounded-full overflow-hidden bg-[#151618] ring-2 ring-white/85">
        {avatarSrc ? (
          <img
            src={avatarSrc}
            alt="Nexus — DuoKarma AI Assistant"
            width={60}
            height={60}
            draggable={false}
            className="w-full h-full object-cover object-center select-none transition-transform duration-500 ease-out group-hover:scale-[1.03]"
          />
        ) : (
          <DkMonogram className="w-7 h-6 sm:w-8 sm:h-[26px] transition-transform duration-300 ease-out group-hover:scale-110" />
        )}
      </span>

      {/* Subtle Online Status Indicator */}
      <span
        aria-label="Online"
        className="absolute bottom-0.5 right-0.5 flex items-center justify-center w-3.5 h-3.5 rounded-full bg-white shadow-sm"
      >
        <span className="w-2 h-2 rounded-full bg-[#10B981]" />
      </span>
    </motion.button>
  );
}
