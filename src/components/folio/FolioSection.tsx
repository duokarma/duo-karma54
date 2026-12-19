import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, m as motion, useReducedMotion } from 'framer-motion';
import {
  ArrowUpRight,
  BookOpen,
  ChevronLeft,
  ChevronRight,
  Maximize2,
  X,
} from 'lucide-react';
import {
  FOLIO_PROJECTS,
  type FolioProject,
} from '@/components/landing/magazine/folio-projects';
import { EditorialMockup } from './EditorialMockup';

// Subtle static cotton paper grain (tiny inline SVG data URI, zero runtime cost)
const PAPER_GRAIN_BG =
  "url(\"data:image/svg+xml,%3Csvg viewBox='0 0 180 180' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='p'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.82' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23p)' opacity='0.045'/%3E%3C/svg%3E\")";

export default function FolioSection() {
  // 0 = Frontispiece / Table of Contents, 1..N = Individual Project Spreads
  const [spread, setSpread] = useState(1);
  const [direction, setDirection] = useState(1);
  const [activeShotIdx, setActiveShotIdx] = useState(0);
  const [lightboxSrc, setLightboxSrc] = useState<{ src: string; alt: string } | null>(null);
  const prefersReducedMotion = useReducedMotion();

  const totalProjects = FOLIO_PROJECTS.length;
  const activeProject: FolioProject | null =
    spread >= 1 && spread <= totalProjects ? FOLIO_PROJECTS[spread - 1] : null;

  const goTo = useCallback(
    (next: number) => {
      const clamped = Math.max(0, Math.min(totalProjects, next));
      if (clamped === spread) return;
      setDirection(clamped > spread ? 1 : -1);
      setSpread(clamped);
      setActiveShotIdx(0);
    },
    [spread, totalProjects]
  );

  const handlePrev = useCallback(() => goTo(spread - 1), [goTo, spread]);
  const handleNext = useCallback(() => goTo(spread + 1), [goTo, spread]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (lightboxSrc) {
        if (e.key === 'Escape') setLightboxSrc(null);
        return;
      }
      const target = e.target as HTMLElement | null;
      if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA')) return;
      const folioEl = document.getElementById('folio');
      if (!folioEl) return;
      const rect = folioEl.getBoundingClientRect();
      const inView = rect.top < window.innerHeight * 0.7 && rect.bottom > window.innerHeight * 0.25;
      if (!inView) return;

      if (e.key === 'ArrowRight') handleNext();
      else if (e.key === 'ArrowLeft') handlePrev();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [handleNext, handlePrev, lightboxSrc]);

  const currentShotSrc =
    activeProject && activeProject.screenshots.length > 0
      ? activeProject.screenshots[Math.min(activeShotIdx, activeProject.screenshots.length - 1)]
      : null;

  return (
    <section
      id="folio"
      aria-labelledby="folio-heading"
      className="relative overflow-x-clip bg-[#0A0908] px-[4%] sm:px-[5%] py-20 sm:py-24 lg:py-28 text-[#E9E0D0]"
      style={{
        borderTop: '1px solid rgba(197, 164, 109, 0.16)',
        borderBottom: '1px solid rgba(197, 164, 109, 0.16)',
      }}
    >
      {/* LAYER 1: Dark Architectural Studio Environment (Static, Zero GPU Loops) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(ellipse 75% 48% at 50% 42%, rgba(197, 164, 109, 0.065) 0%, rgba(18, 17, 15, 0.4) 48%, transparent 80%)',
        }}
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-[#C5A46D]/25 to-transparent"
      />

      <div className="relative z-10 mx-auto max-w-[1260px]">
        {/* Editorial Section Header */}
        <header className="mx-auto max-w-[680px] text-center mb-10 sm:mb-12">
          <div
            className="inline-flex items-center gap-3 text-[10.5px] sm:text-[11px] uppercase tracking-[0.26em] text-[#C5A46D]"
            style={{ fontFamily: "'IBM Plex Mono', monospace" }}
          >
            <span className="h-px w-6 bg-[#C5A46D]/50" aria-hidden="true" />
            <span>Selected Work · Engineering Archive</span>
            <span className="h-px w-6 bg-[#C5A46D]/50" aria-hidden="true" />
          </div>

          <h2
            id="folio-heading"
            className="mt-4 text-[32px] sm:text-[42px] lg:text-[48px] font-normal tracking-[-0.02em] leading-[1.12] text-[#E9E0D0]"
            style={{ fontFamily: "'Cormorant Garamond', 'Fraunces', Georgia, serif" }}
          >
            Engineering <em className="text-[#C5A46D]">Folio</em>
          </h2>

          <p className="mt-3 text-[14.5px] sm:text-[15.5px] leading-[1.65] text-[#A49B8C]">
            Production websites, desktop software, POS systems, CRMs, and AI automation platforms engineered by DuoKarma.
          </p>
        </header>

        {/* Top Editorial Navigation Strip (Index + Quick Jump 01..10) */}
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3 px-1">
          <div className="flex items-center gap-2 overflow-x-auto pb-1 max-w-full">
            <button
              type="button"
              onClick={() => goTo(0)}
              className={`inline-flex shrink-0 items-center gap-1.5 rounded-full border px-3 py-1.5 text-[10.5px] uppercase tracking-[0.16em] transition-colors cursor-pointer ${
                spread === 0
                  ? 'border-[#C5A46D]/70 bg-[#C5A46D]/15 text-[#E9E0D0]'
                  : 'border-[#C5A46D]/20 bg-[#12110F] text-[#A49B8C] hover:border-[#C5A46D]/45 hover:text-[#E9E0D0]'
              }`}
              style={{ fontFamily: "'IBM Plex Mono', monospace" }}
            >
              <BookOpen size={12} />
              <span>Index</span>
            </button>

            <span className="h-3.5 w-px bg-[#C5A46D]/20 shrink-0" aria-hidden="true" />

            {FOLIO_PROJECTS.map((p, idx) => {
              const targetSpread = idx + 1;
              const isActive = spread === targetSpread;
              return (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => goTo(targetSpread)}
                  aria-label={`View project ${p.number}: ${p.name}`}
                  aria-current={isActive ? 'true' : undefined}
                  className={`shrink-0 rounded-full border px-2.5 py-1.5 text-[10.5px] tracking-[0.12em] transition-colors cursor-pointer ${
                    isActive
                      ? 'border-[#C5A46D] bg-[#C5A46D] text-[#0A0908] font-medium'
                      : 'border-[#C5A46D]/18 bg-[#12110F] text-[#A49B8C] hover:border-[#C5A46D]/50 hover:text-[#E9E0D0]'
                  }`}
                  style={{ fontFamily: "'IBM Plex Mono', monospace" }}
                >
                  {p.number}
                </button>
              );
            })}
          </div>

          <div
            className="hidden md:flex items-center gap-2 text-[11px] uppercase tracking-[0.18em] text-[#A49B8C]"
            style={{ fontFamily: "'IBM Plex Mono', monospace" }}
          >
            <span className="text-[#C5A46D]">
              {activeProject ? `${activeProject.number} / ${String(totalProjects).padStart(2, '0')}` : `00 / ${String(totalProjects).padStart(2, '0')}`}
            </span>
            <span>·</span>
            <span>{activeProject ? activeProject.name : 'TABLE OF CONTENTS'}</span>
          </div>
        </div>

        {/* LAYER 2: Tactile Physical Folio Chassis (Offset Stacked Page Edges + Central Gutter) */}
        <div className="relative">
          {/* Deep grounded ambient shadow */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -inset-x-2 -bottom-5 top-4 rounded-2xl bg-black/70 blur-xl"
          />

          {/* Offset stacked paper sheets (left & right edge thickness illusion) */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-2 left-2.5 right-2.5 top-2 rounded-[14px] border border-[#C5A46D]/22 bg-[#161410]"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-1 left-1 right-1 top-1 rounded-[14px] border border-[#C5A46D]/28 bg-[#1C1914]"
          />

          {/* Main Bound Folio Spread */}
          <div className="relative overflow-hidden rounded-[14px] border border-[#C5A46D]/30 bg-[#12110F] shadow-[0_28px_64px_-24px_rgba(0,0,0,0.9)]">
            {/* Restrained metallic gold top & bottom cover lip */}
            <div
              aria-hidden="true"
              className="h-[2px] w-full bg-gradient-to-r from-[#9F855A]/25 via-[#C5A46D]/60 to-[#9F855A]/25"
            />

            <AnimatePresence mode="wait" initial={false}>
              {spread === 0 ? (
                /* ── SPREAD 0: ARCHIVE FRONTISPIECE & CLICKABLE TABLE OF CONTENTS ── */
                <motion.div
                  key="folio-index"
                  initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, x: direction * 18 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, x: direction * -18 }}
                  transition={{ duration: prefersReducedMotion ? 0 : 0.24, ease: [0.22, 1, 0.36, 1] }}
                  className="grid grid-cols-1 lg:grid-cols-2 min-h-[540px]"
                >
                  {/* Left Obsidian Cover Plate */}
                  <div className="relative flex flex-col justify-between p-8 sm:p-11 lg:p-12 bg-[#12110F] border-b lg:border-b-0 lg:border-r border-[#C5A46D]/20">
                    <div
                      className="flex items-center justify-between text-[10.5px] uppercase tracking-[0.22em] text-[#9F855A]"
                      style={{ fontFamily: "'IBM Plex Mono', monospace" }}
                    >
                      <span>Volume I · 2026</span>
                      <span>{String(totalProjects).padStart(2, '0')} Systems</span>
                    </div>

                    <div className="my-10 sm:my-12">
                      <img
                        src="/icon-192.png"
                        alt="DuoKarma Monogram"
                        width={68}
                        height={68}
                        loading="lazy"
                        className="mb-7 h-16 w-16 rounded-full border border-[#C5A46D]/45 object-cover shadow-lg"
                      />
                      <div
                        className="text-[36px] sm:text-[46px] font-normal leading-[1.06] tracking-[-0.02em] text-[#E9E0D0]"
                        style={{ fontFamily: "'Cormorant Garamond', 'Fraunces', Georgia, serif" }}
                      >
                        DuoKarma
                        <br />
                        <em className="text-[#C5A46D]">Engineering Folio</em>
                      </div>
                      <p className="mt-4 max-w-[380px] text-[14.5px] leading-[1.68] text-[#A49B8C]">
                        A curated archive of production web platforms, desktop operating systems, retail POS terminals, CRMs, and workflow automation built for real businesses.
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-4 border-t border-[#C5A46D]/18 pt-5">
                      <span
                        className="text-[10.5px] uppercase tracking-[0.2em] text-[#A49B8C]"
                        style={{ fontFamily: "'IBM Plex Mono', monospace" }}
                      >
                        Moiz Dheela · Hatim Suttar
                      </span>
                      <button
                        type="button"
                        onClick={() => goTo(1)}
                        className="inline-flex items-center gap-2 rounded-full border border-[#C5A46D]/55 bg-[#C5A46D]/12 px-4 py-2 text-[11px] uppercase tracking-[0.16em] text-[#E9E0D0] transition-colors hover:bg-[#C5A46D] hover:text-[#0A0908] cursor-pointer"
                        style={{ fontFamily: "'IBM Plex Mono', monospace" }}
                      >
                        <span>Open Project 01</span>
                        <ChevronRight size={14} />
                      </button>
                    </div>
                  </div>

                  {/* Right Table of Contents Page */}
                  <div className="p-6 sm:p-10 lg:p-11 bg-[#161411]">
                    <div
                      className="mb-5 flex items-center justify-between border-b border-[#C5A46D]/18 pb-3 text-[10.5px] uppercase tracking-[0.22em] text-[#C5A46D]"
                      style={{ fontFamily: "'IBM Plex Mono', monospace" }}
                    >
                      <span>Archive Index</span>
                      <span>Select a Project</span>
                    </div>

                    <ul className="divide-y divide-[#C5A46D]/12">
                      {FOLIO_PROJECTS.map((project, idx) => (
                        <li key={project.id}>
                          <button
                            type="button"
                            onClick={() => goTo(idx + 1)}
                            className="group flex w-full items-center justify-between gap-4 py-3 text-left transition-colors hover:bg-[#C5A46D]/[0.05] px-2 -mx-2 rounded-md cursor-pointer"
                          >
                            <div className="flex items-baseline gap-3.5 min-w-0">
                              <span
                                className="shrink-0 text-[11px] text-[#9F855A] group-hover:text-[#C5A46D]"
                                style={{ fontFamily: "'IBM Plex Mono', monospace" }}
                              >
                                {project.number}
                              </span>
                              <span
                                className="truncate text-[20px] leading-tight text-[#E9E0D0] group-hover:text-[#C5A46D] transition-colors"
                                style={{ fontFamily: "'Cormorant Garamond', Georgia, serif" }}
                              >
                                {project.name}
                              </span>
                            </div>
                            <div className="flex items-center gap-3 shrink-0">
                              <span className="hidden sm:inline text-[12px] text-[#A49B8C]">
                                {project.sector}
                              </span>
                              <ArrowUpRight
                                size={14}
                                className="text-[#9F855A] group-hover:text-[#C5A46D] group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform"
                              />
                            </div>
                          </button>
                        </li>
                      ))}
                    </ul>
                  </div>
                </motion.div>
              ) : activeProject ? (
                /* ── SPREADS 01–10: LAYER 3 — PROJECT EDITORIAL SPREAD ── */
                <motion.article
                  key={activeProject.id}
                  initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, x: direction * 18 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, x: direction * -18 }}
                  transition={{ duration: prefersReducedMotion ? 0 : 0.24, ease: [0.22, 1, 0.36, 1] }}
                  className="relative grid grid-cols-1 lg:grid-cols-[minmax(0,0.92fr)_minmax(0,1.08fr)]"
                >
                  {/* Central Spine Binding Gutter Shadow (Desktop Only) */}
                  <div
                    aria-hidden="true"
                    className="pointer-events-none hidden lg:block absolute inset-y-0 left-[46%] -translate-x-1/2 w-10 z-10"
                    style={{
                      background:
                        'linear-gradient(90deg, rgba(0,0,0,0) 0%, rgba(0,0,0,0.48) 46%, rgba(197,164,109,0.22) 50%, rgba(0,0,0,0.42) 54%, rgba(0,0,0,0) 100%)',
                    }}
                  />

                  {/* LEFT PAGE: Tactile Warm Ivory Editorial Spec Sheet */}
                  <div
                    className="relative flex flex-col justify-between p-6 sm:p-9 lg:p-10 text-[#1B1712] border-b lg:border-b-0 border-[#C5A46D]/25"
                    style={{
                      backgroundColor: '#EDE5D5',
                      backgroundImage: `${PAPER_GRAIN_BG}, linear-gradient(135deg, #F3ECE0 0%, #EAE0CC 60%, #E3D7BF 100%)`,
                    }}
                  >
                    <div>
                      {/* Top Classification Bar */}
                      <div
                        className="flex flex-wrap items-center justify-between gap-2 border-b border-[#1B1712]/15 pb-3 text-[10.5px] uppercase tracking-[0.18em] text-[#7D633A]"
                        style={{ fontFamily: "'IBM Plex Mono', monospace" }}
                      >
                        <span>
                          Project {activeProject.number} / {String(totalProjects).padStart(2, '0')}
                        </span>
                        <span className="text-[#4F4536]">{activeProject.status}</span>
                      </div>

                      {/* Category & Title */}
                      <div
                        className="mt-5 text-[10.5px] uppercase tracking-[0.18em] text-[#6D5B3E]"
                        style={{ fontFamily: "'IBM Plex Mono', monospace" }}
                      >
                        {activeProject.category}
                      </div>
                      <h3
                        className="mt-1.5 text-[32px] sm:text-[38px] lg:text-[42px] font-semibold leading-[1.06] tracking-[-0.018em] text-[#17130E]"
                        style={{ fontFamily: "'Cormorant Garamond', 'Fraunces', Georgia, serif" }}
                      >
                        {activeProject.name}
                      </h3>

                      <div className="mt-3 h-[2px] w-14 bg-[#9F855A]" aria-hidden="true" />

                      {/* Short Overview */}
                      <p className="mt-4 text-[14.5px] leading-[1.64] text-[#352E23]">
                        {activeProject.overview}
                      </p>

                      {/* Requirement vs Engineered Grid */}
                      <div className="mt-5 grid grid-cols-1 sm:grid-cols-2 gap-3.5 rounded-lg border border-[#1B1712]/12 bg-[#F8F3E8]/65 p-3.5">
                        <div>
                          <div
                            className="text-[9.5px] uppercase tracking-[0.18em] text-[#8C6D3F] mb-1"
                            style={{ fontFamily: "'IBM Plex Mono', monospace" }}
                          >
                            Requirement
                          </div>
                          <p className="text-[12.5px] leading-[1.55] text-[#2F281E]">
                            {activeProject.challenge}
                          </p>
                        </div>
                        <div className="sm:border-l sm:border-[#1B1712]/12 sm:pl-3.5">
                          <div
                            className="text-[9.5px] uppercase tracking-[0.18em] text-[#8C6D3F] mb-1"
                            style={{ fontFamily: "'IBM Plex Mono', monospace" }}
                          >
                            Engineered
                          </div>
                          <p className="text-[12.5px] leading-[1.55] text-[#2F281E]">
                            {activeProject.engineered}
                          </p>
                        </div>
                      </div>

                      {/* Key Capabilities */}
                      <div className="mt-5">
                        <div
                          className="text-[10px] uppercase tracking-[0.2em] text-[#7D633A] mb-2.5"
                          style={{ fontFamily: "'IBM Plex Mono', monospace" }}
                        >
                          Key Capabilities
                        </div>
                        <ul className="space-y-1.5">
                          {activeProject.features.map((feat, idx) => (
                            <li
                              key={feat}
                              className="flex items-start gap-2.5 text-[13.5px] leading-[1.5] text-[#231D15]"
                            >
                              <span
                                className="shrink-0 mt-0.5 text-[12px] italic text-[#8C6D3F] w-4"
                                style={{ fontFamily: "'Cormorant Garamond', Georgia, serif" }}
                              >
                                {['i', 'ii', 'iii', 'iv'][idx] ?? '•'}
                              </span>
                              <span>{feat}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    </div>

                    {/* Tech Stack & Page Footer */}
                    <div className="mt-6 pt-4 border-t border-[#1B1712]/14">
                      <div className="flex flex-wrap gap-1.5 mb-4">
                        {activeProject.stack.map((tech) => (
                          <span
                            key={tech}
                            className="rounded-full border border-[#8C6D3F]/35 bg-[#F8F3E8]/75 px-2.5 py-0.5 text-[11px] text-[#352C1F]"
                            style={{ fontFamily: "'IBM Plex Mono', monospace" }}
                          >
                            {tech}
                          </span>
                        ))}
                      </div>
                      <div
                        className="flex items-center justify-between text-[10px] uppercase tracking-[0.18em] text-[#6B5A3E]"
                        style={{ fontFamily: "'IBM Plex Mono', monospace" }}
                      >
                        <span>{activeProject.sector}</span>
                        <span>Page {String((spread - 1) * 2 + 1).padStart(2, '0')}</span>
                      </div>
                    </div>
                  </div>

                  {/* RIGHT PAGE: Dark Architectural Showcase Plate (Screenshots First!) */}
                  <div className="relative flex flex-col justify-between p-6 sm:p-9 lg:p-10 bg-[#141310] text-[#E9E0D0]">
                    <div>
                      <div
                        className="flex items-center justify-between gap-2 border-b border-[#C5A46D]/18 pb-3 text-[10.5px] uppercase tracking-[0.18em]"
                        style={{ fontFamily: "'IBM Plex Mono', monospace" }}
                      >
                        <span className="text-[#C5A46D]">Visual Showcase</span>
                        <span className="text-[#A49B8C] truncate">{activeProject.platform}</span>
                      </div>

                      {/* Large Sharp Screenshot or Vector Architecture Mockup */}
                      <div className="mt-6">
                        {currentShotSrc ? (
                          <div className="space-y-3">
                            <button
                              type="button"
                              onClick={() =>
                                setLightboxSrc({
                                  src: currentShotSrc,
                                  alt: `${activeProject.name} — ${activeProject.category}`,
                                })
                              }
                              aria-label={`Inspect ${activeProject.name} screenshot full size`}
                              className="group relative block w-full overflow-hidden rounded-lg border border-[#C5A46D]/25 bg-[#0C0B09] p-2 transition-colors hover:border-[#C5A46D]/55 cursor-zoom-in"
                            >
                              <img
                                src={currentShotSrc}
                                alt={`${activeProject.name} — ${activeProject.category} interface`}
                                width={1280}
                                height={860}
                                decoding="async"
                                loading={spread === 1 ? 'eager' : 'lazy'}
                                className="mx-auto max-h-[380px] w-full rounded object-contain bg-[#0A0908]"
                              />
                              <span className="absolute right-4 bottom-4 inline-flex items-center gap-1 rounded-full border border-[#C5A46D]/40 bg-[#0A0908]/85 px-2.5 py-1 text-[10px] uppercase tracking-[0.14em] text-[#E9E0D0] opacity-0 group-hover:opacity-100 transition-opacity">
                                <Maximize2 size={11} />
                                <span>Zoom</span>
                              </span>
                            </button>

                            {/* Multi-View Thumbnail Switcher (PATHWAY, WOW SALON) */}
                            {activeProject.screenshots.length > 1 && (
                              <div className="flex items-center gap-2.5">
                                {activeProject.screenshots.map((shot, sIdx) => {
                                  const selected = sIdx === activeShotIdx;
                                  return (
                                    <button
                                      key={shot}
                                      type="button"
                                      onClick={() => setActiveShotIdx(sIdx)}
                                      className={`overflow-hidden rounded-md border p-1 transition-colors cursor-pointer ${
                                        selected
                                          ? 'border-[#C5A46D] bg-[#C5A46D]/12'
                                          : 'border-white/10 bg-[#0C0B09] opacity-65 hover:opacity-100'
                                      }`}
                                      aria-label={`View screenshot ${sIdx + 1}`}
                                    >
                                      <img
                                        src={shot}
                                        alt={`${activeProject.name} view ${sIdx + 1}`}
                                        width={120}
                                        height={75}
                                        loading="lazy"
                                        decoding="async"
                                        className="h-12 w-20 rounded-sm object-cover"
                                      />
                                    </button>
                                  );
                                })}
                                <span
                                  className="ml-auto text-[10px] uppercase tracking-[0.16em] text-[#A49B8C]"
                                  style={{ fontFamily: "'IBM Plex Mono', monospace" }}
                                >
                                  View {String(activeShotIdx + 1).padStart(2, '0')} /{' '}
                                  {String(activeProject.screenshots.length).padStart(2, '0')}
                                </span>
                              </div>
                            )}
                          </div>
                        ) : (
                          <EditorialMockup project={activeProject} />
                        )}
                      </div>
                    </div>

                    {/* Case Study CTA + Right Page Footer */}
                    <div className="mt-7 pt-5 border-t border-[#C5A46D]/18 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                      <div
                        className="text-[10px] uppercase tracking-[0.18em] text-[#A49B8C]"
                        style={{ fontFamily: "'IBM Plex Mono', monospace" }}
                      >
                        FIG. {activeProject.number} · PAGE{' '}
                        {String((spread - 1) * 2 + 2).padStart(2, '0')}
                      </div>

                      <div className="flex flex-wrap items-center gap-2.5">
                        {activeProject.demoUrl && (
                          <Link
                            to={activeProject.demoUrl}
                            className="inline-flex items-center gap-1.5 rounded-full border border-[#C5A46D]/45 px-4 py-2 text-[11px] uppercase tracking-[0.16em] text-[#E9E0D0] transition-colors hover:bg-[#C5A46D]/15"
                            style={{ fontFamily: "'IBM Plex Mono', monospace" }}
                          >
                            <span>Try Live Demo</span>
                            <ArrowUpRight size={13} />
                          </Link>
                        )}
                        <Link
                          to={`/work/${activeProject.id}`}
                          className="inline-flex items-center gap-1.5 rounded-full bg-[#C5A46D] px-4 py-2 text-[11px] font-medium uppercase tracking-[0.16em] text-[#0A0908] transition-colors hover:bg-[#D5B781]"
                          style={{ fontFamily: "'IBM Plex Mono', monospace" }}
                        >
                          <span>Case Study</span>
                          <ArrowUpRight size={13} />
                        </Link>
                      </div>
                    </div>
                  </div>
                </motion.article>
              ) : null}
            </AnimatePresence>

            {/* Bottom metallic hairline */}
            <div
              aria-hidden="true"
              className="h-[1px] w-full bg-gradient-to-r from-[#9F855A]/20 via-[#C5A46D]/45 to-[#9F855A]/20"
            />
          </div>
        </div>

        {/* Bottom Architectural Spread Controls */}
        <div className="mt-8 flex flex-wrap items-center justify-between gap-4">
          <button
            type="button"
            onClick={handlePrev}
            disabled={spread === 0}
            className="inline-flex items-center gap-2 rounded-full border border-[#C5A46D]/30 bg-[#12110F] px-4 py-2 text-[11px] uppercase tracking-[0.16em] text-[#E9E0D0] transition-colors hover:border-[#C5A46D]/70 hover:bg-[#191713] disabled:opacity-30 disabled:cursor-not-allowed cursor-pointer"
            style={{ fontFamily: "'IBM Plex Mono', monospace" }}
          >
            <ChevronLeft size={15} />
            <span>{spread <= 1 ? 'Index' : 'Previous'}</span>
          </button>

          <div className="flex flex-col items-center gap-2">
            <div
              className="text-[11px] uppercase tracking-[0.2em] text-[#C5A46D]"
              style={{ fontFamily: "'IBM Plex Mono', monospace" }}
            >
              {activeProject
                ? `${activeProject.number} · ${activeProject.name}`
                : 'Engineering Archive Index'}
            </div>
            <div className="flex items-center gap-1.5" role="tablist" aria-label="Folio projects">
              {Array.from({ length: totalProjects + 1 }).map((_, idx) => {
                const isSelected = idx === spread;
                const label =
                  idx === 0 ? 'Index' : `${FOLIO_PROJECTS[idx - 1].number} ${FOLIO_PROJECTS[idx - 1].name}`;
                return (
                  <button
                    key={label}
                    type="button"
                    role="tab"
                    aria-selected={isSelected}
                    aria-label={label}
                    title={label}
                    onClick={() => goTo(idx)}
                    className={`h-1.5 rounded-full transition-all cursor-pointer ${
                      isSelected
                        ? 'w-6 bg-[#C5A46D]'
                        : 'w-1.5 bg-[#C5A46D]/25 hover:bg-[#C5A46D]/55'
                    }`}
                  />
                );
              })}
            </div>
          </div>

          <button
            type="button"
            onClick={handleNext}
            disabled={spread === totalProjects}
            className="inline-flex items-center gap-2 rounded-full border border-[#C5A46D]/30 bg-[#12110F] px-4 py-2 text-[11px] uppercase tracking-[0.16em] text-[#E9E0D0] transition-colors hover:border-[#C5A46D]/70 hover:bg-[#191713] disabled:opacity-30 disabled:cursor-not-allowed cursor-pointer"
            style={{ fontFamily: "'IBM Plex Mono', monospace" }}
          >
            <span>Next</span>
            <ChevronRight size={15} />
          </button>
        </div>

        {/* Full Archive Link */}
        <div className="mt-7 text-center">
          <Link
            to="/work"
            className="inline-flex items-center gap-1.5 text-[11.5px] uppercase tracking-[0.2em] text-[#A49B8C] hover:text-[#C5A46D] transition-colors"
            style={{ fontFamily: "'IBM Plex Mono', monospace" }}
          >
            <span>Browse Full Case-Study Archive</span>
            <ArrowUpRight size={13} />
          </Link>
        </div>
      </div>

      {/* Accessible Full-Resolution Screenshot Lightbox */}
      <AnimatePresence>
        {lightboxSrc && (
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label={lightboxSrc.alt}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18 }}
            onClick={() => setLightboxSrc(null)}
            className="fixed inset-0 z-[200] flex items-center justify-center bg-black/88 p-4 sm:p-8"
          >
            <button
              type="button"
              onClick={() => setLightboxSrc(null)}
              aria-label="Close full-size screenshot"
              className="absolute right-4 top-4 sm:right-6 sm:top-6 grid h-10 w-10 place-items-center rounded-full border border-[#C5A46D]/40 bg-[#12110F] text-[#E9E0D0] hover:border-[#C5A46D] cursor-pointer"
            >
              <X size={18} />
            </button>
            <img
              src={lightboxSrc.src}
              alt={lightboxSrc.alt}
              onClick={(e) => e.stopPropagation()}
              className="max-h-[88vh] max-w-[94vw] rounded-lg border border-[#C5A46D]/30 bg-[#0A0908] object-contain shadow-2xl"
            />
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
