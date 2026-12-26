import React, { useCallback, useEffect, useRef, useState } from 'react';
import { useReducedMotion } from 'framer-motion';
import { ArrowDown, ArrowUpRight } from 'lucide-react';
import { FOLIO_PROJECTS } from '@/components/landing/magazine/folio-projects';
import { DkMonogram } from '@/components/shared/DkMonogram';
import { PortfolioBackdrop } from './PortfolioBackdrop';
import { PortfolioPodium } from './PortfolioPodium';
import { PortfolioArchiveModal } from './PortfolioArchiveModal';
import { trackSeoEvent } from '@/lib/analytics';
import './folio.css';

interface FannedCardSpec {
  projectIndex: number;
  leftPercent: string;
  topOffsetPx: number;
  rotateDeg: number;
  zIndex: number;
  theme: 'dark' | 'cream' | 'white' | 'obsidian';
}

const FANNED_CARDS: readonly FannedCardSpec[] = [
  {
    projectIndex: 3, // 04 LEVEL UP
    leftPercent: '1%',
    topOffsetPx: -40,
    rotateDeg: -10.2,
    zIndex: 8,
    theme: 'dark',
  },
  {
    projectIndex: 2, // 03 PATHWAY
    leftPercent: '18%',
    topOffsetPx: -56,
    rotateDeg: -4,
    zIndex: 9,
    theme: 'cream',
  },
  {
    projectIndex: 1, // 02 ALVOUN
    leftPercent: '35.5%',
    topOffsetPx: -62,
    rotateDeg: 2.2,
    zIndex: 10,
    theme: 'white',
  },
  {
    projectIndex: 0, // 01 TEN11
    leftPercent: '52%',
    topOffsetPx: -45,
    rotateDeg: 8.5,
    zIndex: 11,
    theme: 'obsidian',
  },
];

export default function SelectedWorkShowcase() {
  const sectionRef = useRef<HTMLElement>(null);
  const prefersReducedMotion = useReducedMotion();
  const [parallax, setParallax] = useState({ x: 0, y: 0 });
  const [archiveOpen, setArchiveOpen] = useState(false);
  const [activeProjectIndex, setActiveProjectIndex] = useState(0);
  const [inView, setInView] = useState(false);

  // Notify NexusWidget so its floating greeting stays clear while browsing the portfolio stage
  useEffect(() => {
    const el = sectionRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') return;
    const observer = new IntersectionObserver(
      (entries) => {
        setInView(Boolean(entries[0]?.isIntersecting));
      },
      { threshold: 0.15 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    window.dispatchEvent(
      new CustomEvent('duokarma:folio-state', {
        detail: { inView, isOpen: archiveOpen },
      })
    );
  }, [inView, archiveOpen]);

  const handleOpenProject = useCallback((projectIndex: number, source: string) => {
    const project = FOLIO_PROJECTS[projectIndex] ?? FOLIO_PROJECTS[0];
    setActiveProjectIndex(projectIndex);
    setArchiveOpen(true);
    trackSeoEvent('project_click', {
      project_id: project.id,
      project_name: project.name,
      source,
    });
  }, []);

  const handleMouseMove = useCallback(
    (e: React.MouseEvent<HTMLElement>) => {
      if (prefersReducedMotion || window.innerWidth < 1024) return;
      const rect = e.currentTarget.getBoundingClientRect();
      const nx = ((e.clientX - rect.left) / Math.max(1, rect.width)) * 2 - 1;
      const ny = ((e.clientY - rect.top) / Math.max(1, rect.height)) * 2 - 1;
      setParallax({ x: nx, y: ny });
    },
    [prefersReducedMotion]
  );

  const handleMouseLeave = useCallback(() => {
    setParallax({ x: 0, y: 0 });
  }, []);

  const scrollToServices = useCallback(() => {
    const el = document.getElementById('services');
    if (el) {
      const headerHeight = document.querySelector('header')?.getBoundingClientRect().height ?? 84;
      const top = Math.max(0, el.getBoundingClientRect().top + window.scrollY - (headerHeight + 8));
      window.scrollTo({ top, behavior: 'smooth' });
    }
  }, []);

  return (
    <>
      <section
        ref={sectionRef}
        id="folio"
        tabIndex={-1}
        aria-labelledby="folio-heading"
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
        className="dk-portfolio-stage relative w-full md:h-[100svh] md:min-h-[760px] md:max-h-[980px] overflow-hidden border-y border-white/[0.06] text-[#F6F3EC]"
      >
        {/* Multi-layer 3D Ribbons, Purple/Gold Studio Glow, Watermark & Rocky Horizon */}
        <PortfolioBackdrop parallaxX={parallax.x} parallaxY={parallax.y} />

        {/* Foreground Interactive Layout Container */}
        <div className="relative z-[15] mx-auto h-full max-w-[1440px] px-5 sm:px-8 lg:px-14 pt-24 pb-14 md:pt-[102px] md:pb-8 flex flex-col justify-between md:block">
          {/* TOP-LEFT EDITORIAL TYPOGRAPHY & METRICS */}
          <div className="md:absolute md:left-10 lg:left-14 xl:left-20 md:top-[13%] lg:top-[14%] max-w-[440px] lg:max-w-[460px] z-[20]">
            {/* Eyebrow */}
            <div className="flex items-center gap-3 mb-3.5 sm:mb-4">
              <span className="inline-flex items-center" aria-hidden="true">
                <span className="w-[7px] h-[5px] bg-[#D8B478] rounded-[1px]" />
                <span className="w-5 h-px bg-[#C6A46E]/75" />
              </span>
              <span
                className="text-[10.5px] sm:text-[11px] uppercase tracking-[0.24em] text-[#C8A670]"
                style={{ fontFamily: "'IBM Plex Mono', monospace" }}
              >
                PORTFOLIO / 2026
              </span>
            </div>

            {/* Editorial Serif Headline */}
            <h2
              id="folio-heading"
              className="m-0 font-normal text-[#F7F4ED]"
              style={{
                fontFamily: "'Fraunces', Georgia, serif",
                fontSize: 'clamp(2.15rem, 3.65vw, 3.45rem)',
                lineHeight: 1.05,
                letterSpacing: '-0.025em',
              }}
            >
              A look inside what
              <span className="block">
                we&apos;ve <span className="dk-gold-engineered">engineered.</span>
              </span>
            </h2>

            {/* Supporting Copy */}
            <p
              className="mt-3.5 sm:mt-4 mb-0 max-w-[400px] text-[14px] sm:text-[14.5px] leading-[1.56] text-[#B7B3BE]"
              style={{ fontFamily: "'Inter', sans-serif" }}
            >
              We build digital experiences, intelligent systems and software that help ambitious businesses grow.
            </p>

            {/* Three Metric Columns Separated by Fine Hairlines */}
            <div className="mt-5 sm:mt-6 flex items-stretch gap-5 sm:gap-8">
              <div>
                <div
                  className="text-[26px] sm:text-[31px] leading-none text-[#F7F4ED] font-normal tabular-nums"
                  style={{ fontFamily: "'Fraunces', Georgia, serif" }}
                >
                  10+
                </div>
                <div
                  className="mt-1.5 text-[11.5px] sm:text-[12px] text-[#8E8A96]"
                  style={{ fontFamily: "'Inter', sans-serif" }}
                >
                  Projects
                </div>
              </div>

              <div className="w-px bg-white/[0.15] my-0.5" aria-hidden="true" />

              <div>
                <div
                  className="text-[26px] sm:text-[31px] leading-none text-[#F7F4ED] font-normal tabular-nums"
                  style={{ fontFamily: "'Fraunces', Georgia, serif" }}
                >
                  04
                </div>
                <div
                  className="mt-1.5 text-[11.5px] sm:text-[12px] text-[#8E8A96]"
                  style={{ fontFamily: "'Inter', sans-serif" }}
                >
                  Industries
                </div>
              </div>

              <div className="w-px bg-white/[0.15] my-0.5" aria-hidden="true" />

              <div>
                <div
                  className="text-[26px] sm:text-[31px] leading-none text-[#F7F4ED] font-normal tabular-nums"
                  style={{ fontFamily: "'Fraunces', Georgia, serif" }}
                >
                  03
                </div>
                <div
                  className="mt-1.5 text-[11.5px] sm:text-[12px] text-[#8E8A96]"
                  style={{ fontFamily: "'Inter', sans-serif" }}
                >
                  Core Disciplines
                </div>
              </div>
            </div>
          </div>

          {/* CENTER LAYERED PROJECT CARD STACK & ILLUMINATED BRONZE PODIUM */}
          <div className="relative mt-20 sm:mt-24 md:mt-0 md:absolute md:left-1/2 md:-translate-x-1/2 md:bottom-[4.5%] lg:bottom-[5.5%] z-[18] flex flex-col items-center">
            {/* Interactive Fanned Cards + Front Signature Cover Card */}
            <div className="relative w-[292px] sm:w-[376px] md:w-[392px] lg:w-[426px] h-[184px] sm:h-[234px] lg:h-[250px]">
              {/* Four Layered Project Preview Cards Behind Cover */}
              {FANNED_CARDS.map((card) => {
                const proj = FOLIO_PROJECTS[card.projectIndex];
                const previewImg = proj.screenshots[0];
                const isLight = card.theme === 'cream' || card.theme === 'white';
                const surfaceClass =
                  card.theme === 'dark'
                    ? 'bg-[#171918] border-[#4A4942]/70 text-[#EFECE4]'
                    : card.theme === 'cream'
                      ? 'bg-[#EAE9E4] border-white/80 text-[#191B1F]'
                      : card.theme === 'white'
                        ? 'bg-[#F6F5F1] border-white text-[#18191D]'
                        : 'bg-[#111115] border-[#B9965B]/45 text-[#F4EFE4]';

                return (
                  <button
                    key={proj.id}
                    type="button"
                    onClick={() => handleOpenProject(card.projectIndex, 'fanned_card')}
                    aria-label={`Inspect ${proj.number} ${proj.name} project`}
                    className={`dk-fanned-card group absolute w-[150px] sm:w-[192px] lg:w-[216px] h-[142px] sm:h-[178px] lg:h-[196px] rounded-[11px] border overflow-hidden text-left shadow-[0_14px_34px_rgba(0,0,0,0.72)] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#DFC08F] ${surfaceClass}`}
                    style={{
                      left: card.leftPercent,
                      top: `${card.topOffsetPx}px`,
                      zIndex: card.zIndex,
                      transform: `rotate(${card.rotateDeg}deg)`,
                      transformOrigin: 'center bottom',
                    }}
                  >
                    {/* Card Header Label */}
                    <div
                      className={`px-2.5 sm:px-3 py-1.5 sm:py-2 flex items-center gap-1.5 border-b ${
                        isLight ? 'border-black/[0.08]' : 'border-white/[0.08]'
                      }`}
                    >
                      <span
                        className={`text-[8.5px] sm:text-[9.5px] tracking-[0.08em] ${
                          isLight ? 'text-[#84693E]' : 'text-[#C8A772]'
                        }`}
                        style={{ fontFamily: "'IBM Plex Mono', monospace" }}
                      >
                        {proj.number}
                      </span>
                      <span
                        className="text-[9px] sm:text-[10px] font-medium tracking-[0.08em] truncate"
                        style={{ fontFamily: "'Inter', sans-serif" }}
                      >
                        {proj.name}
                      </span>
                    </div>

                    {/* Peeking Real Project Screenshot */}
                    <div className="relative h-full w-full overflow-hidden">
                      {previewImg && (
                        <img
                          src={previewImg}
                          alt={`${proj.name} — ${proj.category}`}
                          loading="lazy"
                          className="h-full w-full object-cover object-top transition-transform duration-300 group-hover:scale-[1.03]"
                        />
                      )}
                    </div>
                  </button>
                );
              })}

              {/* Front Matte Brushed Obsidian Signature Card */}
              <button
                type="button"
                onClick={() => handleOpenProject(0, 'selected_work_cover')}
                aria-label="Open Selected Work — 10 DuoKarma projects"
                className="dk-selected-work-card group relative z-20 flex h-full w-full flex-col justify-between rounded-[14px] p-5 sm:p-6 lg:p-7 text-left transition-transform duration-300 hover:-translate-y-1 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E6C792]"
              >
                {/* Top-Right DuoKarma Gold Monogram */}
                <div className="relative z-10 flex justify-end">
                  <DkMonogram
                    className="h-6 sm:h-7 lg:h-8 w-auto transition-transform duration-300 group-hover:scale-[1.05]"
                    fill="#DFC08E"
                  />
                </div>

                {/* Bottom Row: Selected Work + 10 items */}
                <div className="relative z-10 flex items-end justify-between gap-4">
                  <div>
                    <h3
                      className="m-0 font-normal text-[23px] sm:text-[27px] lg:text-[31px] leading-[1.08] tracking-[-0.02em] text-[#F8F5EE]"
                      style={{ fontFamily: "'Fraunces', Georgia, serif" }}
                    >
                      Selected Work
                    </h3>
                    <p
                      className="mt-1 mb-0 text-[11.5px] sm:text-[12.5px] text-[#B5ABA0]"
                      style={{ fontFamily: "'Inter', sans-serif" }}
                    >
                      10 Projects &bull; Our Digital Craft
                    </p>
                  </div>

                  <span
                    className="inline-flex items-center gap-1 text-[12px] sm:text-[13px] font-medium text-[#E5C690] group-hover:text-[#F7E3BE] transition-colors shrink-0"
                    style={{ fontFamily: "'Inter', sans-serif" }}
                  >
                    <span>10 items</span>
                    <ArrowUpRight
                      size={13}
                      className="transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                    />
                  </span>
                </div>
              </button>
            </div>

            {/* Illuminated Circular Platform Directly Beneath Front Card */}
            <div className="-mt-4 sm:-mt-5">
              <PortfolioPodium />
            </div>
          </div>

          {/* BOTTOM-LEFT SCROLL INDICATOR */}
          <div className="hidden md:flex md:absolute md:left-10 lg:left-14 xl:left-20 md:bottom-[15%] lg:bottom-[17%] z-[20] items-end gap-3.5">
            <div className="flex flex-col items-center">
              <span
                aria-hidden="true"
                className="w-px h-14 bg-gradient-to-b from-transparent via-[#C6A46E]/55 to-[#C6A46E]/85 mb-2.5"
              />
              <button
                type="button"
                onClick={scrollToServices}
                aria-label="Scroll to services"
                className="group flex items-center gap-3 cursor-pointer focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#C6A46E] rounded-sm"
              >
                <span className="relative flex items-start justify-center w-[21px] h-[34px] rounded-full border border-[#C6A46E]/75 group-hover:border-[#EED5AA] transition-colors pt-2">
                  <span className="dk-scroll-dot block w-[2px] h-[6px] rounded-full bg-[#E5C690]" />
                </span>
                <span
                  className="inline-flex items-center gap-1.5 text-[11.5px] text-[#B6B2BD] group-hover:text-[#F4ECE0] transition-colors"
                  style={{ fontFamily: "'Inter', sans-serif" }}
                >
                  <span>Scroll to explore</span>
                  <ArrowDown size={12} className="text-[#C6A46E]" />
                </span>
              </button>
            </div>
          </div>

          {/* BOTTOM-RIGHT DISCIPLINE SIGNATURE */}
          <div className="mt-6 md:mt-0 md:absolute md:right-10 lg:right-14 xl:right-20 md:bottom-[24.5%] z-[20] flex flex-col items-center md:items-end">
            <div
              className="text-[9.5px] sm:text-[10.5px] uppercase tracking-[0.26em] text-[#D7B887] text-center md:text-right"
              style={{ fontFamily: "'IBM Plex Mono', monospace" }}
            >
              IDEAS &bull; STRATEGY &bull; ENGINEERING
            </div>
            <div
              aria-hidden="true"
              className="mt-2.5 h-px w-[220px] sm:w-[270px] bg-gradient-to-r from-[#C6A46E]/75 via-[#C6A46E]/40 to-transparent"
            />
          </div>
        </div>

        {/* Semantic SEO & Screen-Reader Index of All 10 DuoKarma Production Projects */}
        <div className="sr-only">
          <h3>DuoKarma Selected Work — Complete 10-Project Archive</h3>
          <ol>
            {FOLIO_PROJECTS.map((p) => (
              <li key={p.id}>
                {p.number} {p.name} ({p.category}): {p.overview}
              </li>
            ))}
          </ol>
        </div>
      </section>

      <PortfolioArchiveModal
        open={archiveOpen}
        activeIndex={activeProjectIndex}
        onSelectIndex={setActiveProjectIndex}
        onClose={() => setArchiveOpen(false)}
      />
    </>
  );
}
