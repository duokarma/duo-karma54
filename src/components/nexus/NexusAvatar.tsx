import { m as motion, useReducedMotion } from 'framer-motion';

interface NexusAvatarProps {
  isOpen: boolean;
  onToggle: () => void;
  avatarSrc?: string;
}

export function NexusAvatar({
  isOpen,
  onToggle,
  avatarSrc = '/nexus-avatar.jpg',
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
      transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
      whileHover={prefersReducedMotion ? undefined : { y: -2 }}
      whileTap={prefersReducedMotion ? undefined : { scale: 0.97 }}
      style={{ touchAction: 'manipulation' }}
      className={`group relative w-14 h-14 sm:w-[60px] sm:h-[60px] rounded-full p-[2.5px] transition-shadow duration-300 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8C6F47] ${
        isOpen
          ? 'bg-[#8C6F47] shadow-[0_14px_34px_-10px_rgba(24,23,21,0.45)]'
          : 'bg-gradient-to-br from-[#D4BE98] via-[#8C6F47] to-[#5E4A2E] shadow-[0_16px_36px_-12px_rgba(24,23,21,0.42)] hover:shadow-[0_20px_42px_-12px_rgba(24,23,21,0.52)]'
      }`}
    >
      <span className="block w-full h-full rounded-full overflow-hidden bg-[#181715]">
        <img
          src={avatarSrc}
          alt="Nexus — DuoKarma Assistant"
          width={60}
          height={60}
          draggable={false}
          className="w-full h-full object-cover object-top select-none transition-transform duration-500 ease-out group-hover:scale-[1.04]"
        />
      </span>

      {/* Subtle Online Status Indicator */}
      <span
        aria-label="Online"
        className="absolute bottom-0.5 right-0.5 flex items-center justify-center w-3.5 h-3.5 rounded-full bg-[#FAF7F0] shadow-sm"
      >
        <span className="w-2 h-2 rounded-full bg-[#2E8B57]" />
      </span>
    </motion.button>
  );
}
