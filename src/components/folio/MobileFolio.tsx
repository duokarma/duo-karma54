import { useRef } from 'react';
import { Link } from 'react-router-dom';
import { m as motion, AnimatePresence, useReducedMotion } from 'framer-motion';
import {
  FOLIO_PROJECTS,
  type FolioProject,
} from '@/components/landing/magazine/folio-projects';
import { ArchivalPlate } from './ArchivalPlate';
import { StampedMonogram } from './StampedMonogram';

export type MobileSpreadTab = 'foreword' | 'contents';

interface MobileFolioProps {
  spread: number;
  maxSpread: number;
  tab: MobileSpreadTab;
  onChangeTab: (tab: MobileSpreadTab) => void;
  onGoToSpread: (target: number) => void;
  onPrev: () => void;
  onNext: () => void;
  onOpenBook: () => void;
  onSelectProject: (projectIdx: number) => void;
  onScrollToTopOfFolio: () => void;
}

/* ── Dedicated Mobile Closed Hardcover Cover (Fits cleanly with all-around margins) ── */
function MobileClosedCover({ onOpen }: { onOpen: () => void }) {
  return (
    <div className="flex flex-col items-center py-2">
      <div className="dk-mobile-cover-wrap relative mx-auto">
        {/* Grounded directional contact shadow sitting directly on walnut tabletop */}
        <div className="dk-mobile-cover-shadow" aria-hidden="true" />

        {/* Protruding espresso back cover board & recessed ivory fore-edge paper block */}
        <div className="dk-mobile-back-board" aria-hidden="true" />
        <div className="dk-mobile-paper-fore-edge" aria-hidden="true" />
        <div className="dk-mobile-paper-bottom-edge" aria-hidden="true" />

        {/* Tactile Handcrafted Saddlery Leather Cover */}
        <button
          type="button"
          onClick={onOpen}
          aria-label="Open DuoKarma Engineering Folio"
          className="dk-leather-cover dk-page-scale relative z-10 flex h-full w-full flex-col items-center justify-between p-[clamp(18px,5cqh,32px)] text-center cursor-pointer"
        >
          <span className="dk-cover-hinge" aria-hidden="true" />
          <span className="dk-spine-hub" style={{ top: '14%' }} aria-hidden="true" />
          <span className="dk-spine-hub" style={{ top: '32%' }} aria-hidden="true" />
          <span className="dk-spine-hub" style={{ top: '50%' }} aria-hidden="true" />
          <span className="dk-spine-hub" style={{ top: '68%' }} aria-hidden="true" />
          <span className="dk-spine-hub" style={{ top: '86%' }} aria-hidden="true" />

          <span className="dk-cover-deboss-frame" aria-hidden="true" />

          <span
            className="relative z-10 pl-[5%] text-[8.5px] uppercase tracking-[0.24em] text-[#D7BE88]/90"
            style={{ fontFamily: "'IBM Plex Mono', monospace" }}
          >
            Volume I · 2026
          </span>

          <span className="relative z-10 flex flex-col items-center pl-[5%]">
            <span className="dk-cover-emblem-well mb-[clamp(10px,3cqh,18px)]">
              <StampedMonogram
                variant="foil"
                className="h-[clamp(28px,8.5cqh,42px)] w-auto"
              />
            </span>

            <span
              className="dk-foil-text block text-[clamp(22px,6cqh,30px)] font-semibold leading-none tracking-[0.16em]"
              style={{ fontFamily: "'Cormorant Garamond', Georgia, serif" }}
            >
              DUOKARMA
            </span>

            <span
              className="my-[clamp(6px,2cqh,12px)] block h-px w-16"
              style={{
                background:
                  'linear-gradient(90deg, transparent, #B99A5B, #E7D2A3, #B99A5B, transparent)',
              }}
            />

            <span
              className="dk-foil-text block text-[clamp(9.5px,2.3cqh,12.5px)] font-medium uppercase tracking-[0.22em]"
              style={{ fontFamily: "'Cormorant Garamond', Georgia, serif" }}
            >
              Engineering Folio
            </span>
          </span>

          <span className="relative z-10 space-y-0.5 pl-[5%]">
            <span
              className="dk-foil-text block text-[10px] uppercase tracking-[0.32em]"
              style={{ fontFamily: "'IBM Plex Mono', monospace" }}
            >
              2026
            </span>
            <span
              className="block text-[7.5px] uppercase tracking-[0.2em] text-[#C8AE76]/65"
              style={{ fontFamily: "'Inter', sans-serif" }}
            >
              Software &amp; Systems Archive
            </span>
          </span>
        </button>
      </div>
    </div>
  );
}

/* ── Dedicated Mobile Foreword Page (Fits comfortably in one screen with clear typography) ── */
function MobileForewordPage() {
  return (
    <article className="dk-paper dk-mobile-page px-4 py-4 select-text">
      {/* Volume + Geography */}
      <div
        className="flex items-baseline justify-between gap-2 border-b border-[#2A2118]/18 pb-2 text-[9.5px] uppercase tracking-[0.16em] text-[#7A6240]"
        style={{ fontFamily: "'IBM Plex Mono', monospace" }}
      >
        <span>Volume I</span>
        <span>Gandhinagar · India</span>
      </div>

      {/* Crisp Single-Column Print Centerpiece */}
      <div className="py-4 text-center flex flex-col items-center">
        <div className="mb-3 border border-[#92774D]/45 bg-[#F6EFE2]/70 px-2.5 py-2">
          <StampedMonogram variant="ink" className="h-8 w-auto" />
        </div>

        <div
          className="text-[10px] font-medium uppercase tracking-[0.2em] text-[#7D6239]"
          style={{ fontFamily: "'Inter', sans-serif" }}
        >
          DuoKarma Studio
        </div>

        <h3
          className="mt-1.5 text-[27px] font-medium leading-[1.06] tracking-[0.005em] text-[#1E1610]"
          style={{ fontFamily: "'Cormorant Garamond', Georgia, serif" }}
        >
          Engineering <em className="font-normal text-[#7B5E32]">Folio</em>
        </h3>

        <div className="my-3 h-px w-12 bg-[#92774D]/65" />

        <p
          className="max-w-[310px] text-[13.5px] leading-[1.56] text-[#352A1F]"
          style={{ fontFamily: "'Inter', sans-serif" }}
        >
          A selected archival record of custom software, operational platforms, web applications, and automation engineered for real businesses.
        </p>

        <div
          className="mt-4 space-y-0.5 text-[12.5px] text-[#4E3F30]"
          style={{ fontFamily: "'Inter', sans-serif" }}
        >
          <div>
            <span
              className="italic text-[#7D6239]"
              style={{ fontFamily: "'Cormorant Garamond', Georgia, serif", fontSize: '1.12em' }}
            >
              Co-Founders —{' '}
            </span>
            Moiz Dheela &amp; Hatim Suttar
          </div>
          <div
            className="text-[10px] text-[#6C5840]"
            style={{ fontFamily: "'IBM Plex Mono', monospace", letterSpacing: '0.1em' }}
          >
            First Edition · 2026
          </div>
        </div>
      </div>

      {/* Printed Folio Footer */}
      <div
        className="flex items-center justify-between border-t border-[#2A2118]/15 pt-2 text-[9.5px] tracking-[0.2em] text-[#7A6240]"
        style={{ fontFamily: "'IBM Plex Mono', monospace" }}
      >
        <span>DUOKARMA</span>
        <span>i</span>
      </div>
    </article>
  );
}

/* ── Dedicated Mobile Contents Index (Compact printed index: all 10 entries + footer visible in one screen) ── */
function MobileContentsPage({
  onSelectProject,
}: {
  onSelectProject: (idx: number) => void;
}) {
  return (
    <article className="dk-paper dk-mobile-page px-4 py-3.5 select-text">
      <div
        className="flex items-baseline justify-between gap-2 border-b border-[#2A2118]/18 pb-1.5 text-[9.5px] uppercase tracking-[0.16em] text-[#7A6240]"
        style={{ fontFamily: "'IBM Plex Mono', monospace" }}
      >
        <span>Volume I · Index</span>
        <span>First Edition · 2026</span>
      </div>

      <h3
        className="mt-2.5 mb-1.5 text-[21px] font-medium leading-none tracking-[0.01em] text-[#221912]"
        style={{ fontFamily: "'Cormorant Garamond', Georgia, serif" }}
      >
        Contents
      </h3>

      <ol className="divide-y divide-[#2A2118]/10">
        {FOLIO_PROJECTS.map((project, idx) => {
          const pageRef = String(idx * 2 + 1).padStart(2, '0');
          return (
            <li key={project.id}>
              <button
                type="button"
                onClick={() => onSelectProject(idx)}
                style={{ touchAction: 'manipulation' }}
                className="group flex min-h-[38px] w-full items-baseline justify-between gap-2 py-1.5 text-left transition-colors active:bg-[#2A2118]/[0.05] cursor-pointer"
              >
                <div className="flex min-w-0 flex-1 items-baseline gap-2">
                  <span
                    className="w-4 shrink-0 text-[9.5px] tabular-nums text-[#8A7047]"
                    style={{ fontFamily: "'IBM Plex Mono', monospace" }}
                  >
                    {project.number}
                  </span>
                  <div className="min-w-0 flex-1 flex items-baseline gap-1.5">
                    <span
                      className="shrink-0 text-[15px] font-medium leading-tight text-[#221912] group-hover:text-[#7B5E32]"
                      style={{ fontFamily: "'Cormorant Garamond', Georgia, serif" }}
                    >
                      {project.name}
                    </span>
                    <span className="min-w-0 truncate text-[10.5px] text-[#6C5B47]">
                      {project.sector}
                    </span>
                  </div>
                </div>

                <div
                  className="flex shrink-0 items-baseline gap-1.5 text-[9.5px] tabular-nums text-[#6A5740]"
                  style={{ fontFamily: "'IBM Plex Mono', monospace" }}
                >
                  <span>{pageRef}</span>
                  <span aria-hidden="true" className="text-[#8A7047]">
                    →
                  </span>
                </div>
              </button>
            </li>
          );
        })}
      </ol>

      <div
        className="mt-2 flex items-center justify-between border-t border-[#2A2118]/15 pt-2 text-[9.5px] tracking-[0.2em] text-[#7A6240]"
        style={{ fontFamily: "'IBM Plex Mono', monospace" }}
      >
        <span>DUOKARMA · 10 PROJECTS</span>
        <span>ii</span>
      </div>
    </article>
  );
}

/* ── Dedicated Portrait Mobile Project Page (Req #5 order & no blank voids) ── */
function MobileProjectPage({
  project,
  index,
}: {
  project: FolioProject;
  index: number;
}) {
  const leftPageNum = String(index * 2 + 1).padStart(2, '0');
  const rightPageNum = String(index * 2 + 2).padStart(2, '0');
  const romans = ['i', 'ii', 'iii', 'iv'];

  return (
    <article className="dk-paper dk-mobile-page px-5 py-5 select-text">
      {/* 1. Running Head */}
      <div
        className="flex items-baseline justify-between gap-2 border-b border-[#2A2118]/18 pb-2 text-[10px] uppercase tracking-[0.16em] text-[#7A6240]"
        style={{ fontFamily: "'IBM Plex Mono', monospace" }}
      >
        <span>Project {project.number}</span>
        <span className="truncate">{project.status}</span>
      </div>

      {/* Header: Category + Serif Name */}
      <header className="mt-3.5">
        <div
          className="text-[10px] uppercase tracking-[0.16em] text-[#8A7047]"
          style={{ fontFamily: "'IBM Plex Mono', monospace" }}
        >
          {project.category}
        </div>
        <h3
          className="mt-1 text-[27px] font-semibold leading-[1.08] tracking-[-0.015em] text-[#221912]"
          style={{ fontFamily: "'Cormorant Garamond', Georgia, serif" }}
        >
          {project.name}
        </h3>
        <div className="mt-2.5 h-px w-11 bg-[#92774D]" />
      </header>

      {/* Overview */}
      <p className="mt-3 text-[13.5px] leading-[1.6] text-[#2F251B]">
        {project.overview}
      </p>

      {/* Prominent Full-Width Visual Plate (NO zoom, NO lightbox, NO hover scale) */}
      <div className="mt-4">
        {project.screenshots.length === 0 ? (
          <div>
            <ArchivalPlate project={project} mode="mobile" />
            <p
              className="mt-2 text-[11.5px] italic text-[#46392B]"
              style={{ fontFamily: "'Cormorant Garamond', Georgia, serif" }}
            >
              Fig. {project.number} — System plate summarizing {project.name} ({project.platform}).
            </p>
          </div>
        ) : (
          <figure className="m-0 w-full">
            <div className="dk-plate-mount w-full">
              <img
                src={project.screenshots[0]}
                alt={`${project.name} — ${project.category}`}
                width={1280}
                height={860}
                loading="lazy"
                decoding="async"
                draggable={false}
                className="block h-auto max-h-[210px] w-full object-contain"
              />
            </div>
            <figcaption
              className="mt-2 flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1 text-[11.5px] italic text-[#46392B]"
              style={{ fontFamily: "'Cormorant Garamond', Georgia, serif" }}
            >
              <span>
                Fig. {project.number}
                {project.screenshots.length > 1 ? '.1' : ''} — {project.name}
              </span>
              <span
                className="not-italic text-[9.5px] uppercase tracking-[0.12em] text-[#7D6239]"
                style={{ fontFamily: "'IBM Plex Mono', monospace" }}
              >
                {project.platform}
              </span>
            </figcaption>
          </figure>
        )}
      </div>

      {/* Engineering Information: Requirement + Solution */}
      <div className="mt-4 space-y-2.5 border-l-2 border-[#92774D]/55 pl-3">
        <p className="text-[13px] leading-[1.55] text-[#3B2F23]">
          <span
            className="italic font-medium text-[#7A5E34]"
            style={{ fontFamily: "'Cormorant Garamond', Georgia, serif", fontSize: '15px' }}
          >
            Requirement:{' '}
          </span>
          {project.challenge}
        </p>
        <p className="text-[13px] leading-[1.55] text-[#3B2F23]">
          <span
            className="italic font-medium text-[#7A5E34]"
            style={{ fontFamily: "'Cormorant Garamond', Georgia, serif", fontSize: '15px' }}
          >
            Approach:{' '}
          </span>
          {project.engineered}
        </p>
      </div>

      {/* Continuation Companion Plate for dual-screenshot projects */}
      {project.screenshots.length >= 2 && (
        <div className="mt-4 border-t border-[#2A2118]/12 pt-3.5">
          <div
            className="mb-2 text-[9.5px] uppercase tracking-[0.16em] text-[#7A6240]"
            style={{ fontFamily: "'IBM Plex Mono', monospace" }}
          >
            Continued · Companion View
          </div>
          <figure className="m-0 w-full">
            <div className="dk-plate-mount w-full">
              <img
                src={project.screenshots[1]}
                alt={`${project.name} companion interface view`}
                width={1200}
                height={750}
                loading="lazy"
                decoding="async"
                draggable={false}
                className="block h-auto max-h-[190px] w-full object-contain"
              />
            </div>
            <figcaption
              className="mt-1.5 text-[11.5px] italic text-[#46392B]"
              style={{ fontFamily: "'Cormorant Garamond', Georgia, serif" }}
            >
              Fig. {project.number}.2 — Companion Interior Presentation
            </figcaption>
          </figure>
        </div>
      )}

      {/* Key Capabilities */}
      <div className="mt-4">
        <div
          className="mb-2 text-[10px] uppercase tracking-[0.18em] text-[#7A6240]"
          style={{ fontFamily: "'IBM Plex Mono', monospace" }}
        >
          Key Capabilities
        </div>
        <ul className="space-y-1.5">
          {project.features.slice(0, 4).map((feat, idx) => (
            <li
              key={feat}
              className="flex items-start gap-2 text-[13px] leading-[1.48] text-[#2A2118]"
            >
              <span
                className="w-3.5 shrink-0 italic text-[#8A7047]"
                style={{ fontFamily: "'Cormorant Garamond', Georgia, serif" }}
              >
                {romans[idx] ?? '·'}
              </span>
              <span>{feat}</span>
            </li>
          ))}
        </ul>
      </div>

      {/* Verified Technology Stack & Optional External Link */}
      <div className="mt-4 border-t border-[#2A2118]/14 pt-3 text-[11.5px] leading-[1.55] text-[#4C3E2F]">
        <span
          className="mr-2 text-[9.5px] font-medium uppercase tracking-[0.14em] text-[#7D6239]"
          style={{ fontFamily: "'Inter', sans-serif" }}
        >
          Technology
        </span>
        <span style={{ fontFamily: "'IBM Plex Mono', monospace" }}>
          {project.stack.join(' · ')}
        </span>
      </div>

      {(project.liveUrl || project.demoUrl) && (
        <div className="mt-3">
          {project.liveUrl ? (
            <a
              href={project.liveUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-block border-b border-[#92774D]/55 pb-0.5 text-[10.5px] font-medium text-[#6A502C]"
              style={{ fontFamily: "'Inter', sans-serif" }}
            >
              Visit Live Website ↗
            </a>
          ) : (
            <Link
              to={project.demoUrl!}
              className="inline-block border-b border-[#92774D]/55 pb-0.5 text-[10.5px] font-medium text-[#6A502C]"
              style={{ fontFamily: "'Inter', sans-serif" }}
            >
              Open Interactive Showcase ↗
            </Link>
          )}
        </div>
      )}

      {/* Page Footer */}
      <div
        className="mt-4 flex items-center justify-between gap-2 border-t border-[#2A2118]/15 pt-2.5 text-[10px] tracking-[0.16em] text-[#7A6240]"
        style={{ fontFamily: "'IBM Plex Mono', monospace" }}
      >
        <span className="truncate">{project.sector}</span>
        <span className="shrink-0">
          {leftPageNum} — {rightPageNum}
        </span>
      </div>
    </article>
  );
}

/* ── Dedicated Mobile Closing Colophon Page ── */
function MobileColophonPage({ totalProjects }: { totalProjects: number }) {
  return (
    <article className="dk-paper dk-mobile-page px-5 py-6 text-center select-text">
      <div
        className="flex items-baseline justify-between border-b border-[#2A2118]/18 pb-2 text-[10px] uppercase tracking-[0.18em] text-[#7A6240]"
        style={{ fontFamily: "'IBM Plex Mono', monospace" }}
      >
        <span>Colophon</span>
        <span>Volume I</span>
      </div>

      <div className="py-7">
        <div
          className="text-[10px] uppercase tracking-[0.22em] text-[#8A7047]"
          style={{ fontFamily: "'Inter', sans-serif" }}
        >
          End of Volume I
        </div>
        <h3
          className="mt-3 text-[28px] font-medium leading-[1.15] text-[#221912]"
          style={{ fontFamily: "'Cormorant Garamond', Georgia, serif" }}
        >
          The next chapter is <em className="text-[#7B5E32]">being engineered.</em>
        </h3>
        <div className="mx-auto my-5 h-px w-14 bg-[#92774D]/70" />
        <p className="mx-auto max-w-[300px] text-[13.5px] leading-[1.65] text-[#3F3327]">
          Every project inside this volume was built directly by founders Moiz Dheela and Hatim Suttar for real operating businesses.
        </p>
        <div
          className="mt-5 text-[10px] uppercase tracking-[0.18em] text-[#7A6240]"
          style={{ fontFamily: "'IBM Plex Mono', monospace" }}
        >
          Your Vision, Engineered · 2026
        </div>
      </div>

      <div
        className="flex items-center justify-between border-t border-[#2A2118]/15 pt-2.5 text-[10px] tracking-[0.2em] text-[#7A6240]"
        style={{ fontFamily: "'IBM Plex Mono', monospace" }}
      >
        <span>DUOKARMA</span>
        <span>{String(totalProjects * 2 + 1).padStart(2, '0')}</span>
      </div>
    </article>
  );
}

/* ── Main Mobile Folio Presentation Component ── */
export function MobileFolio({
  spread,
  maxSpread,
  tab,
  onChangeTab,
  onGoToSpread,
  onPrev,
  onNext,
  onOpenBook,
  onSelectProject,
  onScrollToTopOfFolio,
}: MobileFolioProps) {
  const prefersReducedMotion = useReducedMotion();
  const touchStartRef = useRef<{ x: number; y: number } | null>(null);
  const totalProjects = FOLIO_PROJECTS.length;
  const activeProject =
    spread >= 2 && spread <= totalProjects + 1 ? FOLIO_PROJECTS[spread - 2] : null;

  const statusText =
    spread === 0
      ? 'CLOSED VOLUME · VOL. I'
      : spread === 1
        ? tab === 'foreword'
          ? 'FOREWORD · PAGE i'
          : 'CONTENTS · 10 WORKS'
        : activeProject
          ? `${activeProject.number} · ${activeProject.name}`
          : 'COLOPHON · END OF VOL. I';

  const handleTouchStart = (e: React.TouchEvent<HTMLDivElement>) => {
    const t = e.touches[0];
    if (!t) return;
    touchStartRef.current = { x: t.clientX, y: t.clientY };
  };

  const handleTouchEnd = (e: React.TouchEvent<HTMLDivElement>) => {
    const start = touchStartRef.current;
    touchStartRef.current = null;
    if (!start) return;
    const t = e.changedTouches[0];
    if (!t) return;

    const dx = t.clientX - start.x;
    const dy = t.clientY - start.y;
    // Trigger strictly on deliberate dominant horizontal swipe
    if (Math.abs(dx) < 56 || Math.abs(dx) < Math.abs(dy) * 1.65) return;

    if (dx < 0 && spread < maxSpread) {
      onNext();
      onScrollToTopOfFolio();
    } else if (dx > 0 && spread > 0) {
      onPrev();
      onScrollToTopOfFolio();
    }
  };

  const handleAction = (fn: () => void) => {
    fn();
    onScrollToTopOfFolio();
  };

  return (
    <div className="md:hidden w-full pb-[max(64px,calc(env(safe-area-inset-bottom)+54px))]">
      {/* Swipeable Book Container with gentle hinged book-open animation (no horizontal overflow) */}
      <div
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
        className="w-full"
      >
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={`${spread}-${spread === 1 ? tab : 'page'}`}
            initial={
              prefersReducedMotion
                ? { opacity: 1 }
                : { opacity: 0, scale: 0.985, x: 8 }
            }
            animate={{ opacity: 1, scale: 1, x: 0 }}
            exit={
              prefersReducedMotion
                ? { opacity: 0 }
                : { opacity: 0, scale: 0.985, x: -8 }
            }
            transition={{ duration: prefersReducedMotion ? 0 : 0.2, ease: [0.22, 1, 0.36, 1] }}
            style={{ transformOrigin: 'left center' }}
          >
            {spread === 0 ? (
              <MobileClosedCover onOpen={onOpenBook} />
            ) : spread === 1 ? (
              <div className="dk-mobile-book-shell mx-auto max-w-[440px] max-h-[calc(100dvh-262px)] overflow-y-auto overscroll-contain">
                {tab === 'foreword' ? (
                  <MobileForewordPage />
                ) : (
                  <MobileContentsPage onSelectProject={(idx) => handleAction(() => onSelectProject(idx))} />
                )}
              </div>
            ) : activeProject ? (
              <div className="dk-mobile-book-shell mx-auto max-w-[440px] max-h-[calc(100dvh-262px)] overflow-y-auto overscroll-contain">
                <MobileProjectPage project={activeProject} index={spread - 2} />
              </div>
            ) : (
              <div className="dk-mobile-book-shell mx-auto max-w-[440px] max-h-[calc(100dvh-262px)] overflow-y-auto overscroll-contain">
                <MobileColophonPage totalProjects={totalProjects} />
              </div>
            )}
          </motion.div>
        </AnimatePresence>
      </div>

      {/* Dedicated Mobile Navigation Region — Strictly visible below book and above Nexus launcher zone */}
      <div className="mx-auto mt-3 max-w-[440px]">
        {/* Secondary Status & Sub-Mode Bar */}
        <div
          className="mb-2 flex items-center justify-between gap-2 px-1 text-[9.5px] uppercase tracking-[0.16em] text-[#A49B8C]"
          style={{ fontFamily: "'IBM Plex Mono', monospace" }}
        >
          <span className="truncate text-[#D7BD83]">{statusText}</span>

          {spread === 1 ? (
            <div className="flex shrink-0 items-center gap-3">
              <button
                type="button"
                onClick={() => onChangeTab('foreword')}
                className={`border-b pb-0.5 cursor-pointer ${
                  tab === 'foreword'
                    ? 'border-[#D7BD83] text-[#F1E9DA]'
                    : 'border-transparent text-[#9A8B76]'
                }`}
              >
                Foreword
              </button>
              <button
                type="button"
                onClick={() => onChangeTab('contents')}
                className={`border-b pb-0.5 cursor-pointer ${
                  tab === 'contents'
                    ? 'border-[#D7BD83] text-[#F1E9DA]'
                    : 'border-transparent text-[#9A8B76]'
                }`}
              >
                Contents
              </button>
            </div>
          ) : spread > 1 ? (
            <button
              type="button"
              onClick={() => handleAction(() => onGoToSpread(0))}
              className="shrink-0 text-[#9A8B76] hover:text-[#F1E9DA] cursor-pointer"
            >
              Close Cover
            </button>
          ) : (
            <span className="shrink-0 text-[#9A8B76]">Tap cover to open</span>
          )}
        </div>

        {/* Primary 3-Control Navigation Bar: PREVIOUS | CONTENTS | NEXT */}
        <nav
          aria-label="Mobile Engineering Folio navigation"
          className="grid grid-cols-3 items-center divide-x divide-[#B99A5B]/20 border-t border-b border-[#B99A5B]/28 bg-[#12100D]/90"
          style={{ fontFamily: "'IBM Plex Mono', monospace" }}
        >
          <button
            type="button"
            onClick={() => handleAction(onPrev)}
            disabled={spread === 0}
            className="flex min-h-[46px] items-center justify-center whitespace-nowrap px-1.5 text-[9.5px] min-[375px]:text-[10.5px] uppercase tracking-[0.08em] min-[375px]:tracking-[0.14em] text-[#E9E0D0] transition-colors active:bg-[#B99A5B]/12 disabled:cursor-not-allowed disabled:opacity-30 cursor-pointer"
          >
            ← Previous
          </button>

          <button
            type="button"
            onClick={() =>
              handleAction(() => {
                onChangeTab('contents');
                onGoToSpread(1);
              })
            }
            className={`flex min-h-[46px] items-center justify-center whitespace-nowrap px-1.5 text-[9.5px] min-[375px]:text-[10.5px] uppercase tracking-[0.08em] min-[375px]:tracking-[0.14em] transition-colors active:bg-[#B99A5B]/12 cursor-pointer ${
              spread === 1 && tab === 'contents' ? 'text-[#D7BD83]' : 'text-[#E9E0D0]'
            }`}
          >
            Contents
          </button>

          <button
            type="button"
            onClick={() => handleAction(onNext)}
            disabled={spread === maxSpread}
            className="flex min-h-[46px] items-center justify-center whitespace-nowrap px-1.5 text-[9.5px] min-[375px]:text-[10.5px] uppercase tracking-[0.08em] min-[375px]:tracking-[0.14em] text-[#E9E0D0] transition-colors active:bg-[#B99A5B]/12 disabled:cursor-not-allowed disabled:opacity-30 cursor-pointer"
          >
            Next →
          </button>
        </nav>
      </div>
    </div>
  );
}
