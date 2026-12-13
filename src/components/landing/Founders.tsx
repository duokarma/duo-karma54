import { useRef } from 'react';
import { m as motion, useReducedMotion, useScroll, useTransform } from 'framer-motion';
import { Eyebrow } from './ui/Eyebrow';
import { Reveal } from './ui/Reveal';

interface TechIconItem {
  id: 'github' | 'react' | 'typescript' | 'vercel' | 'docker';
  label: string;
  positionClass: string;
}

interface FounderProfile {
  id: 'moiz' | 'hatim';
  chapter: string;
  name: string;
  designation: string;
  backdropWord: string;
  image: string;
  imageAlt: string;
  circularFrame?: boolean;
  align: 'left' | 'right';
  bio: string;
  focusLine: string;
  techStack: TechIconItem[];
}

/**
 * Editable founder profiles & biographies.
 */
const FOUNDERS: FounderProfile[] = [
  {
    id: 'moiz',
    chapter: 'CHAPTER 01',
    name: 'Moiz',
    designation: 'Founder',
    backdropWord: 'FOUNDER',
    image: '/founders/moiz.jpg',
    imageAlt: 'Moiz — Founder of DuoKarma',
    circularFrame: true,
    align: 'left',
    bio: 'Building DuoKarma around one belief: technology should solve real business problems. Focused on the vision, product direction and creating software that makes businesses work better.',
    focusLine: 'Vision · Product Direction · Business Systems',
    techStack: [
      { id: 'github', label: 'GitHub', positionClass: 'md:-left-6 md:top-10' },
      { id: 'react', label: 'React', positionClass: 'md:-right-6 md:top-14' },
      { id: 'typescript', label: 'TypeScript', positionClass: 'md:-left-8 md:bottom-20' },
      { id: 'vercel', label: 'Vercel', positionClass: 'md:-right-5 md:bottom-16' },
      { id: 'docker', label: 'Docker', positionClass: 'md:left-1/2 md:-translate-x-1/2 md:-bottom-5' },
    ],
  },
  {
    id: 'hatim',
    chapter: 'CHAPTER 02',
    name: 'Hatim',
    designation: 'Co-Founder',
    backdropWord: 'CO-FOUNDER',
    image: '/founders/hatim.jpg',
    imageAlt: 'Hatim — Co-Founder of DuoKarma',
    circularFrame: false,
    align: 'right',
    bio: "Turning ideas into practical digital experiences. Focused on shaping solutions, collaborating on product development and helping bring DuoKarma's vision to life.",
    focusLine: 'Product Solutions · Digital Craft · Execution',
    techStack: [
      { id: 'react', label: 'React', positionClass: 'md:-left-6 md:top-12' },
      { id: 'typescript', label: 'TypeScript', positionClass: 'md:-right-6 md:top-16' },
      { id: 'github', label: 'GitHub', positionClass: 'md:-left-7 md:bottom-20' },
      { id: 'docker', label: 'Docker', positionClass: 'md:-right-6 md:bottom-20' },
      { id: 'vercel', label: 'Vercel', positionClass: 'md:left-1/2 md:-translate-x-1/2 md:-bottom-5' },
    ],
  },
];

function TechBrandSvg({ id }: { id: TechIconItem['id'] }) {
  switch (id) {
    case 'github':
      return (
        <svg viewBox="0 0 24 24" className="w-4 h-4" fill="currentColor" aria-hidden="true">
          <path d="M12 1.5a10.5 10.5 0 0 0-3.32 20.46c.53.1.72-.23.72-.5v-1.76c-2.92.64-3.54-1.24-3.54-1.24-.48-1.21-1.17-1.53-1.17-1.53-.95-.65.07-.64.07-.64 1.05.07 1.61 1.08 1.61 1.08.94 1.6 2.46 1.14 3.06.87.09-.68.37-1.14.67-1.4-2.33-.27-4.78-1.16-4.78-5.18 0-1.15.41-2.08 1.08-2.82-.11-.26-.47-1.33.1-2.77 0 0 .88-.28 2.89 1.08a10.04 10.04 0 0 1 5.26 0c2.01-1.36 2.89-1.08 2.89-1.08.57 1.44.21 2.51.1 2.77.67.74 1.08 1.67 1.08 2.82 0 4.03-2.46 4.91-4.8 5.17.38.33.72.97.72 1.96v2.9c0 .28.19.61.73.5A10.5 10.5 0 0 0 12 1.5Z" />
        </svg>
      );
    case 'react':
      return (
        <svg viewBox="0 0 24 24" className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
          <circle cx="12" cy="12" r="2" fill="currentColor" stroke="none" />
          <ellipse cx="12" cy="12" rx="10" ry="4" />
          <ellipse cx="12" cy="12" rx="10" ry="4" transform="rotate(60 12 12)" />
          <ellipse cx="12" cy="12" rx="10" ry="4" transform="rotate(120 12 12)" />
        </svg>
      );
    case 'typescript':
      return (
        <svg viewBox="0 0 24 24" className="w-4 h-4" fill="none" aria-hidden="true">
          <rect x="2.5" y="2.5" width="19" height="19" rx="3" stroke="currentColor" strokeWidth="1.6" />
          <path
            d="M7.2 11.2h4.6M9.5 11.2v6.6M17.3 12.1c-.4-.5-1.1-.8-1.9-.8-1.1 0-1.9.6-1.9 1.5 0 1 .8 1.3 2 1.7 1.2.4 2 .8 2 1.9 0 1.1-.9 1.8-2.2 1.8-1 0-1.9-.4-2.4-1"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      );
    case 'vercel':
      return (
        <svg viewBox="0 0 24 24" className="w-3.5 h-3.5" fill="currentColor" aria-hidden="true">
          <path d="M12 3 22 20.2H2L12 3Z" />
        </svg>
      );
    case 'docker':
      return (
        <svg viewBox="0 0 24 24" className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M4 13h13.5c1.7 0 2.7-.8 3.2-2.1-.6-.4-1.5-.4-2.1-.1-.2-1-.9-1.7-1.7-2.2-.6.7-.9 1.7-.7 2.6-.6.3-1.4.4-2.1.4H4Z" />
          <path d="M5.5 13c.2 3.2 2.4 5.5 6.4 5.5 4.2 0 7.1-2 8.4-5.5" />
          <rect x="6" y="9.5" width="2.5" height="2.2" />
          <rect x="9.5" y="9.5" width="2.5" height="2.2" />
          <rect x="13" y="9.5" width="2.5" height="2.2" />
          <rect x="9.5" y="6.5" width="2.5" height="2.2" />
        </svg>
      );
  }
}

function FounderChapter({
  founder,
  isFirst,
}: {
  founder: FounderProfile;
  isFirst: boolean;
}) {
  const chapterRef = useRef<HTMLDivElement>(null);
  const prefersReducedMotion = useReducedMotion();

  const { scrollYProgress } = useScroll({
    target: chapterRef,
    offset: ['start end', 'end start'],
  });

  const backdropX = useTransform(
    scrollYProgress,
    [0, 1],
    founder.align === 'left' ? [-24, 24] : [24, -24]
  );

  const isPortraitRight = founder.align === 'right';

  return (
    <div
      ref={chapterRef}
      className={`relative py-20 sm:py-28 lg:py-36 ${
        !isFirst ? 'border-t border-[#181715]/[0.09]' : ''
      }`}
    >
      {/* Oversized Low-Opacity Background Typography */}
      <motion.div
        aria-hidden="true"
        style={prefersReducedMotion ? undefined : { x: backdropX }}
        className="pointer-events-none select-none absolute inset-x-0 top-10 sm:top-14 flex justify-center overflow-hidden"
      >
        <span
          className="font-bold uppercase tracking-[-0.04em] text-[#181715]/[0.045] whitespace-nowrap"
          style={{
            fontFamily: "'Inter', sans-serif",
            fontSize: 'clamp(4.5rem, 16vw, 13.5rem)',
            lineHeight: 0.88,
          }}
        >
          {founder.backdropWord}
        </span>
      </motion.div>

      <div className="relative z-10 max-w-[1200px] mx-auto grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-14 items-center">
        {/* Portrait & Subtle Tech Ecosystem Icons */}
        <div
          className={`lg:col-span-5 flex flex-col items-center ${
            isPortraitRight ? 'lg:order-2' : 'lg:order-1'
          }`}
        >
          <motion.div
            initial={prefersReducedMotion ? false : { opacity: 0, y: 26, scale: 0.97 }}
            whileInView={{ opacity: 1, y: 0, scale: 1 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
            className="relative w-full max-w-[330px] sm:max-w-[370px]"
          >
            {/* Outer subtle champagne architectural ring */}
            <div
              className={`relative p-2.5 bg-white/55 backdrop-blur-md border border-[#8C6F47]/25 shadow-[0_24px_60px_-24px_rgba(24,23,21,0.22)] ${
                founder.circularFrame ? 'rounded-full aspect-square' : 'rounded-[30px] aspect-[4/5]'
              }`}
            >
              <div
                className={`w-full h-full overflow-hidden bg-[#181715] ${
                  founder.circularFrame ? 'rounded-full' : 'rounded-[22px]'
                }`}
              >
                <img
                  src={founder.image}
                  alt={founder.imageAlt}
                  loading="lazy"
                  draggable={false}
                  className={`w-full h-full object-cover object-top select-none ${
                    founder.circularFrame ? 'scale-[1.04]' : ''
                  }`}
                />
              </div>
            </div>

            {/* Desktop Floating Tech Ecosystem Icons (Gradual Staggered Reveal) */}
            {founder.techStack.map((tech, idx) => (
              <motion.div
                key={`${founder.id}-${tech.id}`}
                initial={prefersReducedMotion ? false : { opacity: 0, y: 12, scale: 0.9 }}
                whileInView={{ opacity: 1, y: 0, scale: 1 }}
                viewport={{ once: true, amount: 0.25 }}
                transition={{
                  duration: 0.48,
                  delay: 0.24 + idx * 0.08,
                  ease: [0.22, 1, 0.36, 1],
                }}
                whileHover={prefersReducedMotion ? undefined : { y: -3 }}
                className={`hidden md:flex items-center gap-2 px-3 py-1.5 rounded-full bg-[#FAF8F2]/90 backdrop-blur-md border border-[#8C6F47]/25 shadow-[0_10px_24px_-10px_rgba(24,23,21,0.18)] text-[#181715] absolute z-20 ${tech.positionClass}`}
                title={tech.label}
              >
                <span className="text-[#7A5E39]">
                  <TechBrandSvg id={tech.id} />
                </span>
                <span
                  className="text-[10.5px] font-medium tracking-[0.04em]"
                  style={{ fontFamily: "'IBM Plex Mono', monospace" }}
                >
                  {tech.label}
                </span>
              </motion.div>
            ))}
          </motion.div>

          {/* Mobile Clean Tech Ecosystem Row (Below Portrait, No Overlap) */}
          <div className="mt-6 flex md:hidden flex-wrap items-center justify-center gap-2">
            {founder.techStack.map((tech, idx) => (
              <motion.div
                key={`${founder.id}-mobile-${tech.id}`}
                initial={prefersReducedMotion ? false : { opacity: 0, y: 8 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.38, delay: 0.12 + idx * 0.06 }}
                className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-white/75 border border-[#8C6F47]/22 text-[#181715] shadow-sm"
              >
                <span className="text-[#7A5E39]">
                  <TechBrandSvg id={tech.id} />
                </span>
                <span
                  className="text-[10px] font-medium tracking-[0.04em]"
                  style={{ fontFamily: "'IBM Plex Mono', monospace" }}
                >
                  {tech.label}
                </span>
              </motion.div>
            ))}
          </div>
        </div>

        {/* Editorial Biography & Designation Panel */}
        <div
          className={`lg:col-span-7 ${
            isPortraitRight ? 'lg:order-1 lg:pr-6' : 'lg:order-2 lg:pl-6'
          }`}
        >
          <motion.div
            initial={prefersReducedMotion ? false : { opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.55, delay: 0.1, ease: [0.22, 1, 0.36, 1] }}
            className="flex items-center gap-3 mb-4"
          >
            <span
              className="text-[11px] font-semibold tracking-[0.2em] text-[#8C6F47]"
              style={{ fontFamily: "'IBM Plex Mono', monospace" }}
            >
              {founder.chapter}
            </span>
            <span className="h-px w-10 bg-[#8C6F47]/40" aria-hidden="true" />
            <span
              className="text-[11px] uppercase tracking-[0.18em] text-[#575044]"
              style={{ fontFamily: "'IBM Plex Mono', monospace" }}
            >
              {founder.designation}
            </span>
          </motion.div>

          <motion.h3
            initial={prefersReducedMotion ? false : { opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.6, delay: 0.18, ease: [0.22, 1, 0.36, 1] }}
            className="m-0 font-normal tracking-[-0.03em] text-[#181715]"
            style={{
              fontFamily: "'Fraunces', serif",
              fontSize: 'clamp(2.5rem, 5vw, 4.25rem)',
              lineHeight: 1.04,
            }}
          >
            {founder.name}
          </motion.h3>

          <motion.div
            initial={prefersReducedMotion ? false : { opacity: 0, y: 22 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.65, delay: 0.28, ease: [0.22, 1, 0.36, 1] }}
            className="mt-7 rounded-[24px] p-6 sm:p-8 lg:p-9 bg-white/65 backdrop-blur-xl border border-white/85 shadow-[0_18px_44px_-22px_rgba(24,23,21,0.12),0_0_0_1px_rgba(140,111,71,0.12)]"
          >
            <p
              className="m-0 text-[16px] sm:text-[18px] leading-[1.72] text-[#2A2620]"
              style={{ fontFamily: "'Inter', sans-serif" }}
            >
              “{founder.bio}”
            </p>

            <div className="mt-6 pt-5 border-t border-[#181715]/[0.08] flex flex-wrap items-center justify-between gap-3">
              <span
                className="text-[11px] uppercase tracking-[0.16em] text-[#7A5E39]"
                style={{ fontFamily: "'IBM Plex Mono', monospace" }}
              >
                {founder.focusLine}
              </span>
              <span
                className="text-[11px] uppercase tracking-[0.16em] text-[#6B6254]"
                style={{ fontFamily: "'IBM Plex Mono', monospace" }}
              >
                DuoKarma Studio
              </span>
            </div>
          </motion.div>
        </div>
      </div>
    </div>
  );
}

export function Founders() {
  return (
    <section
      id="founders"
      aria-labelledby="founders-heading"
      className="relative overflow-hidden px-[5%] pt-24 pb-12 sm:pt-28 sm:pb-16 border-b border-[#DED6C6]"
      style={{
        background: 'linear-gradient(180deg, #FAF7F0 0%, #F4EFE4 52%, #FAF7F0 100%)',
      }}
    >
      {/* Subtle warm champagne ambient pools */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
        <div
          className="absolute top-[8%] left-[-6%] w-[520px] h-[520px] rounded-full"
          style={{
            background:
              'radial-gradient(circle, rgba(163, 132, 87, 0.08) 0%, rgba(212, 190, 152, 0.03) 45%, transparent 72%)',
          }}
        />
        <div
          className="absolute bottom-[10%] right-[-6%] w-[540px] h-[540px] rounded-full"
          style={{
            background:
              'radial-gradient(circle, rgba(140, 111, 71, 0.075) 0%, rgba(226, 212, 186, 0.03) 46%, transparent 72%)',
          }}
        />
      </div>

      {/* Section Header */}
      <div className="relative z-10 max-w-[1200px] mx-auto pb-8 border-b border-[#181715]/[0.09]">
        <Reveal>
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
            <div>
              <Eyebrow accentColor="#8C6F47">MEET THE FOUNDERS</Eyebrow>
              <h2
                id="founders-heading"
                className="mt-4 mb-0 font-normal tracking-[-0.025em] text-[#181715]"
                style={{
                  fontFamily: "'Fraunces', serif",
                  fontSize: 'clamp(2rem, 3.8vw, 3.25rem)',
                  lineHeight: 1.12,
                }}
              >
                The people behind{' '}
                <span className="italic text-[#7A5E39]">DuoKarma.</span>
              </h2>
            </div>

            <p
              className="m-0 max-w-[380px] text-[14.5px] leading-[1.65] text-[#575044]"
              style={{ fontFamily: "'Inter', sans-serif" }}
            >
              Built by hands-on founders partnering directly from architecture through production launch.
            </p>
          </div>
        </Reveal>
      </div>

      {/* Sequential Founder Chapters */}
      <div className="relative z-10">
        {FOUNDERS.map((founder, idx) => (
          <FounderChapter
            key={founder.id}
            founder={founder}
            isFirst={idx === 0}
          />
        ))}
      </div>
    </section>
  );
}
