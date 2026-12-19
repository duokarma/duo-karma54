import { useCallback, useEffect, useRef, useState } from 'react';
import { m as motion, AnimatePresence, useReducedMotion } from 'framer-motion';
import { X } from 'lucide-react';
import {
  FOLIO_PROJECTS,
  type FolioProject,
} from '@/components/landing/magazine/folio-projects';
import { ArchivalPlate } from './ArchivalPlate';
import './folio.css';

const TOTAL_PROJECTS = FOLIO_PROJECTS.length; // 10
const TOTAL_LEAVES = TOTAL_PROJECTS + 2; // 12 physical leaves (0 = Cover, 1 = TOC/P1L, 2..10 = P1R..P10L, 11 = P10R/Colophon)
const MAX_SPREAD = TOTAL_LEAVES; // 12 = Closing colophon spread

/* ── Printed Page Sub-Components ── */

function LeftFrontispiece() {
  return (
    <div className="dk-paper dk-paper-left flex h-full w-full flex-col justify-between p-6 sm:p-8 lg:p-10 select-text">
      <div className="flex items-baseline justify-between border-b border-[#2A2118]/20 pb-2 text-[10px] uppercase tracking-[0.22em] text-[#7A6240]" style={{ fontFamily: "'IBM Plex Mono', monospace" }}>
        <span>Volume I</span>
        <span>Gandhinagar · India</span>
      </div>

      <div className="my-auto py-4 text-center flex flex-col items-center">
        <img
          src="/icon-192.png"
          alt="DuoKarma Seal"
          width={64}
          height={64}
          loading="lazy"
          className="h-14 w-14 lg:h-16 lg:w-16 rounded-full border border-[#92774D]/55 object-cover shadow-md mb-5"
        />

        <div
          className="text-[10px] uppercase tracking-[0.3em] text-[#8A7047]"
          style={{ fontFamily: "'IBM Plex Mono', monospace" }}
        >
          DuoKarma Studio
        </div>

        <h3
          className="mt-2.5 text-[28px] lg:text-[36px] font-medium leading-[1.08] tracking-[0.02em] text-[#221912]"
          style={{ fontFamily: "'Cormorant Garamond', Georgia, serif" }}
        >
          Engineering
          <br />
          <em className="font-normal text-[#7B5E32]">Folio</em>
        </h3>

        <div className="my-4 h-px w-16 bg-[#92774D]/60" />

        <p className="max-w-[300px] text-[12.5px] lg:text-[13.5px] leading-[1.7] text-[#3F3327]">
          A printed record of custom software, operating systems, web platforms, and automation engineered for real businesses.
        </p>

        <div className="mt-6 space-y-1 text-[11px] lg:text-[12px] text-[#5B4B39]">
          <div>
            <span className="italic text-[#8A7047]" style={{ fontFamily: "'Cormorant Garamond', Georgia, serif" }}>
              Founders —{' '}
            </span>
            Moiz Dheela &amp; Hatim Suttar
          </div>
          <div className="text-[10px] uppercase tracking-[0.18em] text-[#7A6240]" style={{ fontFamily: "'IBM Plex Mono', monospace" }}>
            Edition I · 2026
          </div>
        </div>
      </div>

      <div
        className="border-t border-[#2A2118]/15 pt-2 text-center text-[10px] tracking-[0.22em] text-[#7A6240]"
        style={{ fontFamily: "'IBM Plex Mono', monospace" }}
      >
        i
      </div>
    </div>
  );
}

function RightTableOfContents({ onSelectProject }: { onSelectProject: (projectIdx: number) => void }) {
  return (
    <div className="dk-paper dk-paper-right flex h-full w-full flex-col justify-between p-6 sm:p-8 lg:p-10 select-text">
      <div>
        <div
          className="flex items-baseline justify-between border-b border-[#2A2118]/20 pb-2 text-[10px] uppercase tracking-[0.22em] text-[#7A6240]"
          style={{ fontFamily: "'IBM Plex Mono', monospace" }}
        >
          <span>Table of Contents</span>
          <span>2026</span>
        </div>

        <h3
          className="mt-4 mb-3 text-[24px] lg:text-[28px] font-medium tracking-[0.01em] text-[#221912]"
          style={{ fontFamily: "'Cormorant Garamond', Georgia, serif" }}
        >
          Contents
        </h3>

        <ol className="space-y-1.5 lg:space-y-2">
          {FOLIO_PROJECTS.map((project, idx) => {
            const pageNum = String(idx * 2 + 1).padStart(2, '0');
            return (
              <li key={project.id}>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    onSelectProject(idx);
                  }}
                  className="group flex w-full items-baseline gap-2 py-0.5 text-left transition-colors hover:text-[#7B5E32] cursor-pointer"
                >
                  <span
                    className="shrink-0 text-[10px] text-[#8A7047]"
                    style={{ fontFamily: "'IBM Plex Mono', monospace" }}
                  >
                    {project.number}
                  </span>
                  <div className="flex min-w-0 flex-1 items-baseline gap-1.5">
                    <span
                      className="shrink-0 text-[15px] lg:text-[17px] font-medium leading-tight text-[#231B14] group-hover:text-[#7B5E32]"
                      style={{ fontFamily: "'Cormorant Garamond', Georgia, serif" }}
                    >
                      {project.name}
                    </span>
                    <span
                      className="hidden sm:inline shrink truncate text-[10px] text-[#7A6954]"
                      style={{ fontFamily: "'IBM Plex Mono', monospace" }}
                    >
                      — {project.sector}
                    </span>
                    <span
                      aria-hidden="true"
                      className="flex-1 border-b border-dotted border-[#2A2118]/28 mx-1 -translate-y-[3px]"
                    />
                  </div>
                  <span
                    className="shrink-0 text-[10.5px] text-[#6A5740] group-hover:text-[#231B14]"
                    style={{ fontFamily: "'IBM Plex Mono', monospace" }}
                  >
                    {pageNum}
                  </span>
                </button>
              </li>
            );
          })}
        </ol>
      </div>

      <div
        className="border-t border-[#2A2118]/15 pt-2 flex items-center justify-between text-[10px] tracking-[0.2em] text-[#7A6240]"
        style={{ fontFamily: "'IBM Plex Mono', monospace" }}
      >
        <span>DUOKARMA</span>
        <span>ii</span>
      </div>
    </div>
  );
}

function ProjectLeftPage({ project, index }: { project: FolioProject; index: number }) {
  const pageNum = String(index * 2 + 1).padStart(2, '0');
  const romans = ['i', 'ii', 'iii', 'iv'];

  return (
    <div className="dk-paper dk-paper-left flex h-full w-full flex-col justify-between p-6 sm:p-8 lg:p-9 select-text">
      <div className="min-h-0 flex-1 overflow-y-auto pr-1">
        {/* Running Head */}
        <div
          className="flex items-baseline justify-between gap-2 border-b border-[#2A2118]/20 pb-2 text-[9.5px] lg:text-[10px] uppercase tracking-[0.18em] text-[#7A6240]"
          style={{ fontFamily: "'IBM Plex Mono', monospace" }}
        >
          <span>Project {project.number}</span>
          <span className="truncate">{project.status}</span>
        </div>

        {/* Category & Prominent Serif Title */}
        <div
          className="mt-3.5 text-[9.5px] lg:text-[10px] uppercase tracking-[0.18em] text-[#8A7047]"
          style={{ fontFamily: "'IBM Plex Mono', monospace" }}
        >
          {project.category}
        </div>
        <h3
          className="mt-1 text-[28px] lg:text-[34px] font-semibold leading-[1.06] tracking-[-0.015em] text-[#221912]"
          style={{ fontFamily: "'Cormorant Garamond', Georgia, serif" }}
        >
          {project.name}
        </h3>

        <div className="mt-2.5 h-px w-12 bg-[#92774D]" />

        {/* Overview */}
        <p className="mt-3 text-[12px] lg:text-[13px] leading-[1.6] text-[#2F251B]">
          {project.overview}
        </p>

        {/* Typeset Requirement & Approach (NO grey boxes!) */}
        <div className="mt-3.5 space-y-2 border-l border-[#92774D]/55 pl-3">
          <p className="text-[11.5px] lg:text-[12px] leading-[1.52] text-[#3B2F23]">
            <span
              className="italic font-medium text-[#7A5E34]"
              style={{ fontFamily: "'Cormorant Garamond', Georgia, serif", fontSize: '13.5px' }}
            >
              Requirement:{' '}
            </span>
            {project.challenge}
          </p>
          <p className="text-[11.5px] lg:text-[12px] leading-[1.52] text-[#3B2F23]">
            <span
              className="italic font-medium text-[#7A5E34]"
              style={{ fontFamily: "'Cormorant Garamond', Georgia, serif", fontSize: '13.5px' }}
            >
              Approach:{' '}
            </span>
            {project.engineered}
          </p>
        </div>

        {/* Capabilities — Roman Numerals */}
        <div className="mt-3.5">
          <div
            className="text-[9.5px] uppercase tracking-[0.2em] text-[#7A6240] mb-1.5"
            style={{ fontFamily: "'IBM Plex Mono', monospace" }}
          >
            Key Capabilities
          </div>
          <ul className="space-y-1">
            {project.features.slice(0, 4).map((feat, idx) => (
              <li
                key={feat}
                className="flex items-start gap-2 text-[11.5px] lg:text-[12px] leading-[1.45] text-[#2A2118]"
              >
                <span
                  className="shrink-0 w-3.5 italic text-[#8A7047]"
                  style={{ fontFamily: "'Cormorant Garamond', Georgia, serif" }}
                >
                  {romans[idx] ?? '·'}
                </span>
                <span>{feat}</span>
              </li>
            ))}
          </ul>
        </div>

        {/* Inline Typography Stack Credit (NO pills!) */}
        <div className="mt-3.5 border-t border-[#2A2118]/14 pt-2.5 text-[10.5px] lg:text-[11px] leading-[1.5] text-[#5C4C39]">
          <span
            className="uppercase tracking-[0.16em] text-[#8A7047] mr-2 text-[9px]"
            style={{ fontFamily: "'IBM Plex Mono', monospace" }}
          >
            Stack
          </span>
          {project.stack.join('  ·  ')}
        </div>
      </div>

      {/* Bottom Printed Folio */}
      <div
        className="mt-2 border-t border-[#2A2118]/15 pt-2 flex items-center justify-between text-[9.5px] lg:text-[10px] tracking-[0.18em] text-[#7A6240]"
        style={{ fontFamily: "'IBM Plex Mono', monospace" }}
      >
        <span>{pageNum}</span>
        <span className="truncate ml-2">{project.sector}</span>
      </div>
    </div>
  );
}

function ProjectRightPage({
  project,
  index,
  onZoom,
}: {
  project: FolioProject;
  index: number;
  onZoom: (src: string, alt: string) => void;
}) {
  const pageNum = String(index * 2 + 2).padStart(2, '0');
  const hasMultiple = project.screenshots.length >= 2;

  return (
    <div className="dk-paper dk-paper-right flex h-full w-full flex-col justify-between p-6 sm:p-8 lg:p-9 select-text">
      <div className="min-h-0 flex-1 flex flex-col">
        {/* Running Head */}
        <div
          className="flex items-baseline justify-between gap-2 border-b border-[#2A2118]/20 pb-2 text-[9.5px] lg:text-[10px] uppercase tracking-[0.18em] text-[#7A6240]"
          style={{ fontFamily: "'IBM Plex Mono', monospace" }}
        >
          <span>Plate {project.number}</span>
          <span className="truncate">{project.name}</span>
        </div>

        {/* Photographic Plate Area */}
        <div className="my-auto py-3">
          {project.screenshots.length === 0 ? (
            <ArchivalPlate project={project} />
          ) : hasMultiple ? (
            <div className="space-y-3">
              {project.screenshots.slice(0, 2).map((src, sIdx) => (
                <figure key={src} className="m-0">
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      onZoom(src, `${project.name} view ${sIdx + 1}`);
                    }}
                    className="dk-plate-mount block w-full cursor-zoom-in text-left"
                    aria-label={`Inspect ${project.name} view ${sIdx + 1}`}
                  >
                    <img
                      src={src}
                      alt={`${project.name} interface view ${sIdx + 1}`}
                      width={1200}
                      height={750}
                      loading="lazy"
                      decoding="async"
                      className="block max-h-[168px] lg:max-h-[195px] w-full object-contain bg-[#17130F]"
                    />
                  </button>
                  <figcaption
                    className="mt-1 text-[9.5px] italic text-[#5C4C39]"
                    style={{ fontFamily: "'Cormorant Garamond', Georgia, serif" }}
                  >
                    Fig. {project.number}.{sIdx + 1} —{' '}
                    {sIdx === 0 ? 'Primary Public Presentation' : 'Companion Interior View'}
                  </figcaption>
                </figure>
              ))}
            </div>
          ) : (
            <figure className="m-0">
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onZoom(project.screenshots[0], `${project.name} — ${project.category}`);
                }}
                className="dk-plate-mount block w-full cursor-zoom-in text-left"
                aria-label={`Inspect ${project.name} screenshot`}
              >
                <img
                  src={project.screenshots[0]}
                  alt={`${project.name} — ${project.category}`}
                  width={1280}
                  height={860}
                  loading="lazy"
                  decoding="async"
                  className="block max-h-[340px] lg:max-h-[410px] w-full object-contain bg-[#14110D]"
                />
              </button>
              <figcaption
                className="mt-2.5 flex items-baseline justify-between gap-2 text-[11px] italic text-[#4E4031]"
                style={{ fontFamily: "'Cormorant Garamond', Georgia, serif" }}
              >
                <span>
                  Fig. {project.number} — {project.name}, {project.category}.
                </span>
                <span
                  className="not-italic text-[9px] uppercase tracking-[0.14em] text-[#8A7047] shrink-0"
                  style={{ fontFamily: "'IBM Plex Mono', monospace" }}
                >
                  Click to enlarge
                </span>
              </figcaption>
            </figure>
          )}

          {project.screenshots.length === 0 && (
            <p
              className="mt-2.5 text-[11px] italic text-[#4E4031]"
              style={{ fontFamily: "'Cormorant Garamond', Georgia, serif" }}
            >
              Fig. {project.number} — Architecture plate summarizing {project.name} ({project.platform}).
            </p>
          )}
        </div>
      </div>

      {/* Bottom Printed Folio */}
      <div
        className="mt-2 border-t border-[#2A2118]/15 pt-2 flex items-center justify-between text-[9.5px] lg:text-[10px] tracking-[0.18em] text-[#7A6240]"
        style={{ fontFamily: "'IBM Plex Mono', monospace" }}
      >
        <span className="truncate mr-2">{project.platform}</span>
        <span>{pageNum}</span>
      </div>
    </div>
  );
}

function ClosingColophonLeft() {
  return (
    <div className="dk-paper dk-paper-left flex h-full w-full flex-col justify-between p-6 sm:p-8 lg:p-10 select-text">
      <div
        className="flex items-baseline justify-between border-b border-[#2A2118]/20 pb-2 text-[10px] uppercase tracking-[0.22em] text-[#7A6240]"
        style={{ fontFamily: "'IBM Plex Mono', monospace" }}
      >
        <span>Colophon</span>
        <span>Volume I</span>
      </div>

      <div className="my-auto text-center">
        <div
          className="text-[10px] uppercase tracking-[0.28em] text-[#8A7047]"
          style={{ fontFamily: "'IBM Plex Mono', monospace" }}
        >
          End of Volume I
        </div>
        <h3
          className="mt-3 text-[28px] lg:text-[36px] font-medium leading-[1.15] text-[#221912]"
          style={{ fontFamily: "'Cormorant Garamond', Georgia, serif" }}
        >
          The next chapter is
          <br />
          <em className="text-[#7B5E32]">being engineered.</em>
        </h3>
        <div className="mx-auto my-5 h-px w-16 bg-[#92774D]/70" />
        <p className="mx-auto max-w-[300px] text-[13px] leading-[1.7] text-[#3F3327]">
          Every project inside this volume was built directly by founders Moiz Dheela and Hatim Suttar for real operating businesses.
        </p>
      </div>

      <div
        className="border-t border-[#2A2118]/15 pt-2 text-center text-[10px] tracking-[0.2em] text-[#7A6240]"
        style={{ fontFamily: "'IBM Plex Mono', monospace" }}
      >
        {String(TOTAL_PROJECTS * 2 + 1).padStart(2, '0')}
      </div>
    </div>
  );
}

function InsideBackEndpaper() {
  return (
    <div className="dk-endpaper flex h-full w-full flex-col items-center justify-center p-8 text-center">
      <div className="border border-[#B99A64]/28 px-8 py-12 max-w-[340px]">
        <div
          className="text-[10px] uppercase tracking-[0.3em] text-[#B99A64]"
          style={{ fontFamily: "'IBM Plex Mono', monospace" }}
        >
          DuoKarma
        </div>
        <div
          className="mt-3 text-[26px] italic text-[#E9E0D0]"
          style={{ fontFamily: "'Cormorant Garamond', Georgia, serif" }}
        >
          Your Vision, Engineered.
        </div>
        <div className="mx-auto my-5 h-px w-12 bg-[#92774D]/60" />
        <div
          className="text-[10px] uppercase tracking-[0.2em] text-[#A49B8C] space-y-1.5"
          style={{ fontFamily: "'IBM Plex Mono', monospace" }}
        >
          <div>Gandhinagar · Gujarat · India</div>
          <div>Moiz Dheela · Hatim Suttar</div>
          <div>2026 Edition</div>
        </div>
      </div>
    </div>
  );
}

function HardcoverFrontFace({ onOpen }: { onOpen: () => void }) {
  return (
    <div
      className="dk-leather-cover flex h-full w-full flex-col items-center justify-between p-10 lg:p-14 text-center cursor-pointer"
      onClick={onOpen}
      role="button"
      tabIndex={0}
      aria-label="Open DuoKarma Engineering Folio"
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onOpen();
        }
      }}
    >
      <div className="dk-cover-hinge" aria-hidden="true" />
      <div className="dk-cover-stitch" aria-hidden="true" />

      <div
        className="relative z-10 text-[10px] uppercase tracking-[0.34em] text-[#B99A64]/80 pl-5"
        style={{ fontFamily: "'IBM Plex Mono', monospace" }}
      >
        Volume I
      </div>

      <div className="relative z-10 flex flex-col items-center pl-5">
        <div className="mb-7 rounded-full border border-[#B99A64]/55 p-1 shadow-[0_10px_24px_rgba(0,0,0,0.75)]">
          <img
            src="/icon-192.png"
            alt="DuoKarma Embossed Crest"
            width={104}
            height={104}
            className="h-24 w-24 lg:h-28 lg:w-28 rounded-full object-cover"
          />
        </div>

        <h3
          className="dk-foil-text text-[40px] lg:text-[52px] font-semibold tracking-[0.14em] leading-none"
          style={{ fontFamily: "'Cormorant Garamond', Georgia, serif" }}
        >
          DUOKARMA
        </h3>

        <div className="my-4 h-px w-24 bg-gradient-to-r from-transparent via-[#B99A64]/70 to-transparent" />

        <div
          className="dk-foil-text text-[14px] lg:text-[17px] uppercase tracking-[0.28em]"
          style={{ fontFamily: "'Cormorant Garamond', Georgia, serif" }}
        >
          Engineering Folio
        </div>
      </div>

      <div className="relative z-10 pl-5 space-y-2">
        <div
          className="text-[11px] uppercase tracking-[0.32em] text-[#B99A64]/85"
          style={{ fontFamily: "'IBM Plex Mono', monospace" }}
        >
          2026
        </div>
        <div
          className="text-[9.5px] uppercase tracking-[0.26em] text-[#A49B8C]/75"
          style={{ fontFamily: "'IBM Plex Mono', monospace" }}
        >
          Select to Open
        </div>
      </div>
    </div>
  );
}

/* ── Main Physical Book Component ── */

export default function FolioSection() {
  const [spread, setSpread] = useState(0); // 0 = Closed cover, 1 = TOC, 2..11 = Projects 01..10, 12 = Colophon
  const [turningLeaf, setTurningLeaf] = useState<number | null>(null);
  const [lightbox, setLightbox] = useState<{ src: string; alt: string } | null>(null);
  const [mobilePage, setMobilePage] = useState<'info' | 'plate'>('info');
  const timersRef = useRef<number[]>([]);
  const prefersReducedMotion = useReducedMotion();

  const clearTimers = useCallback(() => {
    timersRef.current.forEach((id) => window.clearTimeout(id));
    timersRef.current = [];
  }, []);

  useEffect(() => clearTimers, [clearTimers]);

  const markTurning = useCallback(
    (leafIdx: number) => {
      setTurningLeaf(leafIdx);
      const tid = window.setTimeout(() => {
        setTurningLeaf((curr) => (curr === leafIdx ? null : curr));
      }, 840);
      timersRef.current.push(tid);
    },
    []
  );

  const goToSpread = useCallback(
    (target: number) => {
      const clamped = Math.max(0, Math.min(MAX_SPREAD, target));
      if (clamped === spread) return;
      clearTimers();

      const distance = Math.abs(clamped - spread);
      if (prefersReducedMotion || distance === 1) {
        const leafIdx = clamped > spread ? spread : clamped;
        markTurning(leafIdx);
        setSpread(clamped);
        setMobilePage('info');
        return;
      }

      // Physical ripple flip when jumping across multiple spreads (e.g. from Table of Contents)
      const stepDir = clamped > spread ? 1 : -1;
      for (let i = 0; i < distance; i++) {
        const nextVal = spread + stepDir * (i + 1);
        const leafIdx = stepDir > 0 ? nextVal - 1 : nextVal;
        const tid = window.setTimeout(() => {
          setTurningLeaf(leafIdx);
          setSpread(nextVal);
          setMobilePage('info');
        }, i * 85);
        timersRef.current.push(tid);
      }
      const endTid = window.setTimeout(() => setTurningLeaf(null), distance * 85 + 820);
      timersRef.current.push(endTid);
    },
    [clearTimers, markTurning, prefersReducedMotion, spread]
  );

  const handlePrev = useCallback(() => goToSpread(spread - 1), [goToSpread, spread]);
  const handleNext = useCallback(() => goToSpread(spread + 1), [goToSpread, spread]);
  const jumpToProject = useCallback((projectIdx: number) => goToSpread(projectIdx + 2), [goToSpread]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (lightbox) {
        if (e.key === 'Escape') setLightbox(null);
        return;
      }
      const target = e.target as HTMLElement | null;
      if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA')) return;
      const el = document.getElementById('folio');
      if (!el) return;
      const rect = el.getBoundingClientRect();
      if (!(rect.top < window.innerHeight * 0.7 && rect.bottom > window.innerHeight * 0.25)) return;

      if (e.key === 'ArrowRight') handleNext();
      else if (e.key === 'ArrowLeft') handlePrev();
      else if (e.key === 'Home') goToSpread(0);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [goToSpread, handleNext, handlePrev, lightbox]);

  const activeProject: FolioProject | null =
    spread >= 2 && spread <= TOTAL_PROJECTS + 1 ? FOLIO_PROJECTS[spread - 2] : null;

  const isOpen = spread > 0;
  const leftStackWidth = Math.round(3 + (Math.max(0, spread - 1) / MAX_SPREAD) * 11);
  const rightStackWidth = Math.round(3 + (Math.max(0, MAX_SPREAD - spread) / MAX_SPREAD) * 11);

  const currentLabel =
    spread === 0
      ? 'Closed Cover'
      : spread === 1
        ? 'Contents'
        : activeProject
          ? `${activeProject.number} · ${activeProject.name}`
          : 'Colophon';

  const getLeafZIndex = (leafIdx: number) => {
    if (turningLeaf === leafIdx) return 60;
    if (leafIdx < spread) return 10 + leafIdx;
    return 10 + (TOTAL_LEAVES - leafIdx);
  };

  return (
    <section
      id="folio"
      aria-labelledby="folio-heading"
      className="relative overflow-x-clip bg-[#0A0908] px-[4%] py-20 sm:py-24 lg:py-28 text-[#E9E0D0]"
      style={{
        borderTop: '1px solid rgba(185, 154, 100, 0.14)',
        borderBottom: '1px solid rgba(185, 154, 100, 0.14)',
      }}
    >
      {/* Subtle static ambient light pool on obsidian surface */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(ellipse 68% 52% at 50% 54%, rgba(185, 154, 100, 0.075) 0%, rgba(18, 15, 12, 0.35) 52%, transparent 80%)',
        }}
      />

      <div className="relative z-10 mx-auto max-w-[1260px]">
        {/* Restrained Editorial Section Heading */}
        <header className="mx-auto max-w-[600px] text-center mb-10 sm:mb-12">
          <div
            className="text-[10.5px] uppercase tracking-[0.28em] text-[#B99A64]"
            style={{ fontFamily: "'IBM Plex Mono', monospace" }}
          >
            Selected Work · Volume I
          </div>
          <h2
            id="folio-heading"
            className="mt-3 text-[34px] sm:text-[42px] lg:text-[48px] font-normal leading-[1.1] text-[#F1E9DA]"
            style={{ fontFamily: "'Cormorant Garamond', Georgia, serif" }}
          >
            Engineering <em className="text-[#B99A64]">Folio</em>
          </h2>
        </header>

        {/* ── DESKTOP & TABLET: TRUE CSS 3D PHYSICAL HARDCOVER BOOK (≥ 768px) ── */}
        <div className="hidden md:block dk-book-stage py-4">
          <div className={`dk-book-rig ${isOpen ? 'is-open' : 'is-closed'}`}>
            {/* Grounded shadow */}
            <div className="dk-book-shadow" aria-hidden="true" />

            {/* Protruding hardcover boards */}
            <div className="dk-board dk-board-back-left" aria-hidden="true" />
            <div className="dk-board dk-board-back-right" aria-hidden="true" />

            {/* Visible bottom paper block thickness */}
            <div className="dk-edge-bottom" aria-hidden="true" />

            {/* Dynamic stacked paper edges (left & right fore-edges) */}
            <div
              className="dk-edge-stack dk-edge-stack-left"
              style={{ width: `${leftStackWidth}px`, opacity: spread > 1 ? 1 : 0 }}
              aria-hidden="true"
            />
            <div
              className="dk-edge-stack dk-edge-stack-right"
              style={{ width: `${rightStackWidth}px`, opacity: spread < MAX_SPREAD ? 1 : 0 }}
              aria-hidden="true"
            />

            {/* Central stitched leather spine */}
            <div className="dk-spine" aria-hidden="true" />

            {/* Static Inside Back Hardcover Endpaper */}
            <div className="absolute inset-y-0 right-0 w-1/2 overflow-hidden z-[5]">
              <InsideBackEndpaper />
            </div>

            {/* Physical Rotating Leaves (0..11) */}
            {Array.from({ length: TOTAL_LEAVES }).map((_, leafIdx) => {
              const isTurned = leafIdx < spread;
              const isCover = leafIdx === 0;
              const zIndex = getLeafZIndex(leafIdx);

              let frontContent: React.ReactNode = null;
              let backContent: React.ReactNode = null;

              if (leafIdx === 0) {
                frontContent = <HardcoverFrontFace onOpen={() => goToSpread(1)} />;
                backContent = <LeftFrontispiece />;
              } else if (leafIdx === 1) {
                frontContent = <RightTableOfContents onSelectProject={jumpToProject} />;
                backContent = <ProjectLeftPage project={FOLIO_PROJECTS[0]} index={0} />;
              } else if (leafIdx <= TOTAL_PROJECTS) {
                frontContent = (
                  <ProjectRightPage
                    project={FOLIO_PROJECTS[leafIdx - 2]}
                    index={leafIdx - 2}
                    onZoom={(src, alt) => setLightbox({ src, alt })}
                  />
                );
                backContent = (
                  <ProjectLeftPage
                    project={FOLIO_PROJECTS[leafIdx - 1]}
                    index={leafIdx - 1}
                  />
                );
              } else {
                // Leaf 11 (last leaf): Project 10 Right Plate / Colophon Left
                frontContent = (
                  <ProjectRightPage
                    project={FOLIO_PROJECTS[TOTAL_PROJECTS - 1]}
                    index={TOTAL_PROJECTS - 1}
                    onZoom={(src, alt) => setLightbox({ src, alt })}
                  />
                );
                backContent = <ClosingColophonLeft />;
              }

              return (
                <div
                  key={leafIdx}
                  className={`dk-leaf ${isCover ? 'is-cover' : ''} ${isTurned ? 'is-turned' : ''}`}
                  style={{ zIndex }}
                >
                  <div
                    className="dk-face dk-face-front"
                    onClick={() => {
                      if (!isCover) handleNext();
                    }}
                  >
                    {frontContent}
                  </div>
                  <div
                    className="dk-face dk-face-back"
                    onClick={() => {
                      if (spread > 0) handlePrev();
                    }}
                  >
                    {backContent}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* ── MOBILE: SINGLE-PAGE PHYSICAL READING EXPERIENCE (< 768px) ── */}
        <div className="md:hidden">
          <div className="mx-auto max-w-[460px] border-l-[6px] border-l-[#2B2118] border border-[#92774D]/35 shadow-[0_20px_48px_-18px_rgba(0,0,0,0.9)] overflow-hidden">
            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                key={`${spread}-${mobilePage}`}
                initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, x: 16 }}
                animate={{ opacity: 1, x: 0 }}
                exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, x: -16 }}
                transition={{ duration: prefersReducedMotion ? 0 : 0.22 }}
                className="min-h-[520px]"
              >
                {spread === 0 ? (
                  <div className="h-[520px]">
                    <HardcoverFrontFace onOpen={() => goToSpread(1)} />
                  </div>
                ) : spread === 1 ? (
                  mobilePage === 'info' ? (
                    <LeftFrontispiece />
                  ) : (
                    <RightTableOfContents onSelectProject={jumpToProject} />
                  )
                ) : activeProject ? (
                  mobilePage === 'info' ? (
                    <ProjectLeftPage project={activeProject} index={spread - 2} />
                  ) : (
                    <ProjectRightPage
                      project={activeProject}
                      index={spread - 2}
                      onZoom={(src, alt) => setLightbox({ src, alt })}
                    />
                  )
                ) : mobilePage === 'info' ? (
                  <ClosingColophonLeft />
                ) : (
                  <InsideBackEndpaper />
                )}
              </motion.div>
            </AnimatePresence>
          </div>

          {spread > 0 && (
            <div className="mt-4 flex items-center justify-center gap-6 text-[11px] uppercase tracking-[0.2em]" style={{ fontFamily: "'IBM Plex Mono', monospace" }}>
              <button
                type="button"
                onClick={() => setMobilePage('info')}
                className={`pb-1 border-b cursor-pointer ${
                  mobilePage === 'info'
                    ? 'border-[#B99A64] text-[#F1E9DA]'
                    : 'border-transparent text-[#A49B8C]'
                }`}
              >
                {spread === 1 ? 'Foreword' : spread === MAX_SPREAD ? 'Colophon' : 'Details'}
              </button>
              <button
                type="button"
                onClick={() => setMobilePage('plate')}
                className={`pb-1 border-b cursor-pointer ${
                  mobilePage === 'plate'
                    ? 'border-[#B99A64] text-[#F1E9DA]'
                    : 'border-transparent text-[#A49B8C]'
                }`}
              >
                {spread === 1 ? 'Contents' : spread === MAX_SPREAD ? 'Endpaper' : 'Plate'}
              </button>
            </div>
          )}
        </div>

        {/* Minimal Plain Typographic Navigation Bar (NO pills, NO dashboard buttons!) */}
        <nav
          aria-label="Engineering Folio navigation"
          className="mt-10 flex items-center justify-center gap-8 sm:gap-12 border-t border-[#B99A64]/16 pt-5 text-[11px] uppercase tracking-[0.22em]"
          style={{ fontFamily: "'IBM Plex Mono', monospace" }}
        >
          <button
            type="button"
            onClick={handlePrev}
            disabled={spread === 0}
            className="text-[#E9E0D0] hover:text-[#B99A64] disabled:opacity-25 disabled:cursor-not-allowed transition-colors cursor-pointer"
          >
            ← Previous
          </button>

          <div className="flex items-center gap-4 text-[#A49B8C]">
            <button
              type="button"
              onClick={() => goToSpread(spread === 1 ? 0 : 1)}
              className="hover:text-[#F1E9DA] transition-colors cursor-pointer"
            >
              {spread === 1 ? 'Close Cover' : 'Contents'}
            </button>
            <span aria-hidden="true" className="text-[#92774D]/50">
              |
            </span>
            <span className="text-[#B99A64] min-w-[110px] text-center">{currentLabel}</span>
          </div>

          <button
            type="button"
            onClick={handleNext}
            disabled={spread === MAX_SPREAD}
            className="text-[#E9E0D0] hover:text-[#B99A64] disabled:opacity-25 disabled:cursor-not-allowed transition-colors cursor-pointer"
          >
            {spread === 0 ? 'Open Book →' : 'Next →'}
          </button>
        </nav>

        {/* Quiet usage note */}
        <p
          className="mt-3 text-center text-[10px] uppercase tracking-[0.22em] text-[#8E8271]"
          style={{ fontFamily: "'IBM Plex Mono', monospace" }}
        >
          {spread === 0
            ? 'Click the cover to open'
            : 'Click any page or use arrow keys to turn'}
        </p>

        {/* Semantic Screen-Reader / SEO Record of All 10 Projects */}
        <div className="sr-only">
          <h3>DuoKarma Engineering Folio — Complete Project Record</h3>
          <ol>
            {FOLIO_PROJECTS.map((p) => (
              <li key={p.id}>
                {p.number} {p.name} ({p.category}): {p.overview}
              </li>
            ))}
          </ol>
        </div>
      </div>

      {/* Full-Resolution Screenshot Inspection Lightbox */}
      <AnimatePresence>
        {lightbox && (
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label={lightbox.alt}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.16 }}
            onClick={() => setLightbox(null)}
            className="fixed inset-0 z-[200] flex items-center justify-center bg-black/90 p-4 sm:p-8"
          >
            <button
              type="button"
              onClick={() => setLightbox(null)}
              aria-label="Close enlarged screenshot"
              className="absolute right-4 top-4 sm:right-6 sm:top-6 grid h-10 w-10 place-items-center border border-[#B99A64]/45 bg-[#17130F] text-[#F1E9DA] hover:border-[#B99A64] cursor-pointer"
            >
              <X size={18} />
            </button>
            <img
              src={lightbox.src}
              alt={lightbox.alt}
              onClick={(e) => e.stopPropagation()}
              className="max-h-[88vh] max-w-[94vw] border border-[#B99A64]/35 bg-[#0A0908] object-contain"
            />
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
