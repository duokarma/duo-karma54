import { m as motion, AnimatePresence, useReducedMotion } from 'framer-motion';
import { X } from 'lucide-react';
import { NEXUS_INITIAL_GREETING } from './types';

interface NexusGreetingProps {
  visible: boolean;
  onDismiss: () => void;
  onOpenChat: () => void;
}

export function NexusGreeting({
  visible,
  onDismiss,
  onOpenChat,
}: NexusGreetingProps) {
  const prefersReducedMotion = useReducedMotion();

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          role="status"
          aria-live="polite"
          initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 10, scale: 0.97 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 8, scale: 0.97 }}
          transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
          className="relative w-[268px] sm:w-[296px] rounded-2xl bg-[#FAF7F0] border border-[#D9CEBC] shadow-[0_18px_40px_-16px_rgba(24,23,21,0.28)] p-3.5 pr-9"
        >
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onDismiss();
            }}
            aria-label="Dismiss greeting"
            style={{ touchAction: 'manipulation' }}
            className="absolute top-2.5 right-2.5 w-6 h-6 rounded-full flex items-center justify-center text-[#6B6254] hover:text-[#181715] hover:bg-[#EFE9DC] transition-colors cursor-pointer"
          >
            <X size={13} />
          </button>

          <button
            type="button"
            onClick={onOpenChat}
            style={{ touchAction: 'manipulation' }}
            className="block w-full text-left cursor-pointer focus-visible:outline-none"
          >
            <div className="flex items-center gap-1.5 mb-1">
              <span className="w-1.5 h-1.5 rounded-full bg-[#2E8B57]" />
              <span
                className="text-[10px] uppercase tracking-[0.16em] text-[#7A5E39] font-medium"
                style={{ fontFamily: "'IBM Plex Mono', monospace" }}
              >
                Nexus · Concierge
              </span>
            </div>
            <p
              className="m-0 text-[13px] leading-[1.5] text-[#1E1B16]"
              style={{ fontFamily: "'Inter', sans-serif" }}
            >
              {NEXUS_INITIAL_GREETING}
            </p>
          </button>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
