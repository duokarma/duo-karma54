import { m as motion } from "framer-motion";

export function PageLoader() {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[var(--color-void)] backdrop-blur-3xl overflow-hidden">
      <div className="absolute inset-0 z-0 flex items-center justify-center pointer-events-none">
        <motion.div
          animate={{ scale: [1, 1.08, 1], opacity: [0.12, 0.22, 0.12] }}
          transition={{ duration: 3.5, repeat: Infinity, ease: "easeInOut" }}
          className="h-72 w-72 rounded-full bg-[var(--color-accent)] blur-[96px]"
        />
      </div>

      <motion.div
        className="relative z-10 flex flex-col items-center justify-center gap-4"
        initial={{ opacity: 0, scale: 0.96 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.96 }}
        transition={{ duration: 0.3, ease: "easeOut" }}
      >
        <img
          src="/duokarma-emblem.png"
          alt="DuoKarma"
          className="h-14 w-14 rounded-2xl object-contain shadow-2xl border border-white/10"
        />
        <span className="text-xs font-medium tracking-[0.22em] uppercase text-white/60">
          DuoKarma
        </span>
      </motion.div>
    </div>
  );
}
