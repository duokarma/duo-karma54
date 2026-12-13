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
          transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
          className="relative w-[268px] sm:w-[292px] rounded-2xl bg-white border border-[#E5E7EB] shadow-[0_18px_40px_-14px_rgba(15,23,42,0.18)] p-3.5 pr-9"
        >
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onDismiss();
            }}
            aria-label="Dismiss greeting"
            style={{ touchAction: 'manipulation' }}
            className="absolute top-2.5 right-2.5 w-6 h-6 rounded-full flex items-center justify-center text-[#6B7280] hover:text-[#111827] hover:bg-[#F3F4F6] transition-colors cursor-pointer"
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
              <span className="w-1.5 h-1.5 rounded-full bg-[#10B981]" />
              <span className="text-[11px] font-medium text-[#6B7280] tracking-[0.02em]">
                Nexus
              </span>
            </div>
            <p
              className="m-0 text-[13px] leading-[1.5] text-[#111827]"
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
