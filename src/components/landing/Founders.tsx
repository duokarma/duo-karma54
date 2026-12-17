import { useRef } from 'react';
import { m as motion, useReducedMotion, useScroll, useTransform } from 'framer-motion';
import { Eyebrow } from './ui/Eyebrow';
import { Reveal } from './ui/Reveal';
import { FOUNDER_PROFILES } from '@/data/founders';

export function Founders() {
  const prefersReducedMotion = useReducedMotion();
  const moizRef = useRef<HTMLDivElement>(null);
  const hatimRef = useRef<HTMLDivElement>(null);

  const { scrollYProgress: moizScroll } = useScroll({
    target: moizRef,
    offset: ['start end', 'end start'],
  });
  const { scrollYProgress: hatimScroll } = useScroll({
    target: hatimRef,
    offset: ['start end', 'end start'],
  });

  const moizPortraitY = useTransform(moizScroll, [0, 1], [18, -18]);
  const hatimPortraitY = useTransform(hatimScroll, [0, 1], [20, -20]);

  const { moiz, hatim } = FOUNDER_PROFILES;

  return (
    <section
      id="founders"
      aria-labelledby="founders-heading"
      className="relative overflow-hidden px-[5%] py-24 sm:py-32 lg:py-36 border-b border-[#DED6C6]"
      style={{
        background: 'linear-gradient(180deg, #FAF7F0 0%, #F4EFE4 52%, #FAF7F0 100%)',
      }}
    >
      <div className="relative z-10 max-w-[1200px] mx-auto">
        {/* Editorial Section Header */}
        <Reveal>
          <div className="pb-10 sm:pb-14 border-b border-[#181715]/[0.1] flex flex-col md:flex-row md:items-end justify-between gap-6">
            <div>
              <Eyebrow accentColor="#8C6F47">LEADERSHIP</Eyebrow>
              <h2
                id="founders-heading"
                className="mt-4 mb-0 font-normal tracking-[-0.025em] text-[#181715]"
                style={{
                  fontFamily: "'Fraunces', serif",
                  fontSize: 'clamp(2.1rem, 4vw, 3.4rem)',
                  lineHeight: 1.08,
                }}
              >
                Meet the <span className="italic text-[#7A5E39]">Founders.</span>
              </h2>
            </div>

            <p
              className="m-0 max-w-[360px] text-[14.5px] leading-[1.68] text-[#575044]"
              style={{ fontFamily: "'Inter', sans-serif" }}
            >
              Direct leadership from strategy to execution—built on clarity, accountability, and lasting craft.
            </p>
          </div>
        </Reveal>

        {/* Chapter 01 — Moiz (Circular Editorial Aperture Left, Typography Right) */}
        <div
          ref={moizRef}
          className="relative py-16 sm:py-24 lg:py-28 border-b border-[#181715]/[0.1]"
        >
          <span
            aria-hidden="true"
            className="pointer-events-none select-none hidden lg:block absolute right-0 top-10 font-bold uppercase tracking-[-0.04em] text-[#181715]/[0.09]"
            style={{
              fontFamily: "'Inter', sans-serif",
              fontSize: 'clamp(5rem, 11vw, 9.5rem)',
              lineHeight: 0.9,
            }}
          >
            {moiz.backdrop}
          </span>

          <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-16 items-center">
            {/* 1. Portrait reveals first */}
            <div className="lg:col-span-6 flex justify-center lg:justify-start">
              <motion.div
                style={prefersReducedMotion ? undefined : { y: moizPortraitY }}
                initial={prefersReducedMotion ? false : { opacity: 0, scale: 0.96 }}
                whileInView={{ opacity: 1, scale: 1 }}
                viewport={{ once: true, amount: 0.25 }}
                transition={{ duration: 0.75, ease: [0.22, 1, 0.36, 1] }}
                className="relative w-full max-w-[300px] sm:max-w-[360px] lg:max-w-[400px] aspect-square"
              >
                <div className="w-full h-full rounded-full p-2.5 border border-[#8C6F47]/30 bg-[#FAF7F0]/70 shadow-[0_28px_60px_-28px_rgba(24,23,21,0.24)]">
                  <div className="w-full h-full rounded-full overflow-hidden bg-[#181715]">
                    <img
                      src={moiz.image}
                      alt={moiz.alt}
                      width={400}
                      height={400}
                      loading="lazy"
                      draggable={false}
                      className="w-full h-full object-cover object-top scale-[1.04] select-none"
                    />
                  </div>
                </div>
              </motion.div>
            </div>

            {/* 2. Name, Role & Bio follow */}
            <div className="lg:col-span-6 lg:pl-4">
              <motion.div
                initial={prefersReducedMotion ? false : { opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.25 }}
                transition={{ duration: 0.6, delay: 0.16, ease: [0.22, 1, 0.36, 1] }}
              >
                <div className="flex items-center gap-3 mb-4">
                  <span
                    className="text-[11px] font-semibold tracking-[0.2em] text-[#8C6F47]"
                    style={{ fontFamily: "'IBM Plex Mono', monospace" }}
                  >
                    {moiz.chapter}
                  </span>
                  <span className="h-px w-8 bg-[#8C6F47]/45" aria-hidden="true" />
                  <span
                    className="text-[11px] uppercase tracking-[0.2em] text-[#575044]"
                    style={{ fontFamily: "'IBM Plex Mono', monospace" }}
                  >
                    {moiz.role}
                  </span>
                </div>

                <h3
                  className="m-0 font-normal tracking-[-0.03em] text-[#181715]"
                  style={{
                    fontFamily: "'Fraunces', serif",
                    fontSize: 'clamp(2.5rem, 5vw, 4.25rem)',
                    lineHeight: 1.02,
                  }}
                >
                  <a
                    href={moiz.externalProfileUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={moiz.externalAriaLabel}
                    className="text-inherit no-underline transition-colors hover:text-[#7A5E39] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8C6F47] rounded-sm"
                  >
                    {moiz.name}
                  </a>
                </h3>
              </motion.div>

              <motion.div
                initial={prefersReducedMotion ? false : { opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.25 }}
                transition={{ duration: 0.65, delay: 0.28, ease: [0.22, 1, 0.36, 1] }}
                className="mt-7 pt-7 border-t border-[#181715]/[0.12] max-w-[480px]"
              >
                <p
                  className="m-0 text-[16px] sm:text-[18px] leading-[1.72] text-[#2F2B24]"
                  style={{ fontFamily: "'Inter', sans-serif" }}
                >
                  {moiz.bio}
                </p>

                <div
                  className="mt-6 text-[15px] sm:text-[17px] font-medium uppercase tracking-[0.22em] text-[#8C6F47]"
                  style={{ fontFamily: "'IBM Plex Mono', monospace" }}
                >
                  DuoKarma
                </div>
              </motion.div>
            </div>
          </div>
        </div>

        {/* Chapter 02 — Hatim (Asymmetric Tall Architectural Portrait Right, Typography Left) */}
        <div ref={hatimRef} className="relative pt-16 sm:pt-24 lg:pt-28">
          <span
            aria-hidden="true"
            className="pointer-events-none select-none hidden lg:block absolute left-0 top-12 font-bold uppercase tracking-[-0.04em] text-[#181715]/[0.09]"
            style={{
              fontFamily: "'Inter', sans-serif",
              fontSize: 'clamp(4.5rem, 9.5vw, 8.25rem)',
              lineHeight: 0.9,
            }}
          >
            {hatim.backdrop}
          </span>

          <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-16 items-center">
            {/* 1. Portrait reveals first (Right on desktop, first on mobile) */}
            <div className="lg:col-span-6 lg:order-2 flex justify-center lg:justify-end">
              <motion.div
                style={prefersReducedMotion ? undefined : { y: hatimPortraitY }}
                initial={prefersReducedMotion ? false : { opacity: 0, y: 24, scale: 0.98 }}
                whileInView={{ opacity: 1, y: 0, scale: 1 }}
                viewport={{ once: true, amount: 0.25 }}
                transition={{ duration: 0.75, ease: [0.22, 1, 0.36, 1] }}
                className="relative w-full max-w-[300px] sm:max-w-[360px] lg:max-w-[400px] aspect-square"
              >
                <div className="w-full h-full rounded-full p-2.5 border border-[#181715]/[0.16] bg-[#FAF7F0] shadow-[0_32px_64px_-28px_rgba(24,23,21,0.22)]">
                  <div className="w-full h-full rounded-full overflow-hidden bg-[#181715]">
                    <img
                      src={hatim.image}
                      alt={hatim.alt}
                      width={400}
                      height={400}
                      loading="lazy"
                      draggable={false}
                      className="w-full h-full object-cover object-top scale-[1.04] select-none"
                    />
                  </div>
                </div>
              </motion.div>
            </div>

            {/* 2. Name, Role & Bio follow (Left on desktop, second on mobile) */}
            <div className="lg:col-span-6 lg:order-1 lg:pr-6">
              <motion.div
                initial={prefersReducedMotion ? false : { opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.25 }}
                transition={{ duration: 0.6, delay: 0.16, ease: [0.22, 1, 0.36, 1] }}
              >
                <div className="flex items-center gap-3 mb-4">
                  <span
                    className="text-[11px] font-semibold tracking-[0.2em] text-[#8C6F47]"
                    style={{ fontFamily: "'IBM Plex Mono', monospace" }}
                  >
                    {hatim.chapter}
                  </span>
                  <span className="h-px w-8 bg-[#8C6F47]/45" aria-hidden="true" />
                  <span
                    className="text-[11px] uppercase tracking-[0.2em] text-[#575044]"
                    style={{ fontFamily: "'IBM Plex Mono', monospace" }}
                  >
                    {hatim.role}
                  </span>
                </div>

                <h3
                  className="m-0 font-normal italic tracking-[-0.03em] text-[#181715]"
                  style={{
                    fontFamily: "'Fraunces', serif",
                    fontSize: 'clamp(2.5rem, 5vw, 4.25rem)',
                    lineHeight: 1.02,
                  }}
                >
                  <a
                    href={hatim.externalProfileUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={hatim.externalAriaLabel}
                    className="text-inherit no-underline transition-colors hover:text-[#7A5E39] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8C6F47] rounded-sm"
                  >
                    {hatim.name}
                  </a>
                </h3>
              </motion.div>

              <motion.div
                initial={prefersReducedMotion ? false : { opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.25 }}
                transition={{ duration: 0.65, delay: 0.28, ease: [0.22, 1, 0.36, 1] }}
                className="mt-7 pt-7 border-t border-[#181715]/[0.12] max-w-[480px]"
              >
                <p
                  className="m-0 text-[16px] sm:text-[18px] leading-[1.72] text-[#2F2B24]"
                  style={{ fontFamily: "'Inter', sans-serif" }}
                >
                  {hatim.bio}
                </p>

                <div
                  className="mt-6 text-[15px] sm:text-[17px] font-medium uppercase tracking-[0.22em] text-[#8C6F47]"
                  style={{ fontFamily: "'IBM Plex Mono', monospace" }}
                >
                  DuoKarma
                </div>
              </motion.div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
