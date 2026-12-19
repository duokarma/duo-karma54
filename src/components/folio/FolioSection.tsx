import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react';
import { m as motion, AnimatePresence, useReducedMotion } from 'framer-motion';
import {
  FOLIO_PROJECTS,
  type FolioProject,
} from '@/components/landing/magazine/folio-projects';
import { ArchivalPlate } from './ArchivalPlate';
import './folio.css';

const TOTAL_PROJECTS = FOLIO_PROJECTS.length; // 10
const TOTAL_LEAVES = TOTAL_PROJECTS + 2; // 12 physical leaves (0 = Cover, 1 = TOC/P1L, 2..10 = P1R..P10L, 11 = P10R/Colophon)
const MAX_SPREAD = TOTAL_LEAVES; // 12 = Closing colophon spread

/* ── Printed Page Sub-Components (Editorial Print Hierarchy) ── */

function LeftFrontispiece() {
  return (
    <div className="dk-paper dk-paper-left dk-page-scale dk-page-corner-hint flex h-full w-full flex-col justify-between p-[clamp(16px,4.5cqh,38px)] select-text">
      <div
        className="flex items-baseline justify-between border-b border-[#2A2118]/20 pb-[clamp(5px,1.1cqh,8px)] text-[clamp(8.5px,1.65cqh,10px)] uppercase tracking-[0.22em] text-[#7A6240]"
        style={{ fontFamily: "'IBM Plex Mono', monospace" }}
      >
        <span>Volume I</span>
        <span>Gandhinagar · India</span>
      </div>

      <div className="my-auto flex flex-col items-center py-2 text-center">
        <img
          src="/icon-192.png"
          alt="DuoKarma Seal"
          width={64}
          height={64}
          loading="lazy"
          className="mb-[clamp(10px,2.8cqh,20px)] h-[clamp(42px,10.5cqh,64px)] w-[clamp(42px,10.5cqh,64px)] rounded-full border border-[#92774D]/55 object-cover shadow-md"
        />

        <div
          className="text-[clamp(8.5px,1.65cqh,10px)] uppercase tracking-[0.3em] text-[#8A7047]"
          style={{ fontFamily: "'IBM Plex Mono', monospace" }}
        >
          DuoKarma Studio
        </div>

        <h3
          className="mt-[clamp(4px,1.2cqh,10px)] text-[clamp(22px,5.2cqh,36px)] font-medium leading-[1.06] tracking-[0.02em] text-[#221912]"
          style={{ fontFamily: "'Cormorant Garamond', Georgia, serif" }}
        >
          Engineering
          <br />
          <em className="font-normal text-[#7B5E32]">Folio</em>
        </h3>

        <div className="my-[clamp(8px,2.2cqh,16px)] h-px w-14 bg-[#92774D]/60" />

        <p className="max-w-[290px] text-[clamp(10.5px,2.15cqh,13.5px)] leading-[1.65] text-[#3F3327]">
          A printed record of custom software, operating systems, web platforms, and automation engineered for real businesses.
        </p>

        <div className="mt-[clamp(10px,3cqh,22px)] space-y-1 text-[clamp(9.5px,1.9cqh,12px)] text-[#5B4B39]">
          <div>
            <span
              className="italic text-[#8A7047]"
              style={{ fontFamily: "'Cormorant Garamond', Georgia, serif" }}
            >
              Founders —{' '}
            </span>
            Moiz Dheela &amp; Hatim Suttar
          </div>
          <div
            className="text-[clamp(8.5px,1.65cqh,10px)] uppercase tracking-[0.18em] text-[#7A6240]"
            style={{ fontFamily: "'IBM Plex Mono', monospace" }}
          >
            Edition I · 2026
          </div>
        </div>
      </div>

      <div
        className="border-t border-[#2A2118]/15 pt-[clamp(4px,1cqh,8px)] text-center text-[clamp(8.5px,1.65cqh,10px)] tracking-[0.22em] text-[#7A6240]"
        style={{ fontFamily: "'IBM Plex Mono', monospace" }}
      >
        i
      </div>
    </div>
  );
}

function RightTableOfContents({ onSelectProject }: { onSelectProject: (projectIdx: number) => void }) {
  return (
    <div className="dk-paper dk-paper-right dk-page-scale dk-page-corner-hint flex h-full w-full flex-col justify-between p-[clamp(16px,4.5cqh,38px)] select-text">
      <div className="min-h-0 flex-1 flex flex-col">
        <div
          className="flex items-baseline justify-between border-b border-[#2A2118]/20 pb-[clamp(5px,1.1cqh,8px)] text-[clamp(8.5px,1.65cqh,10px)] uppercase tracking-[0.22em] text-[#7A6240]"
          style={{ fontFamily: "'IBM Plex Mono', monospace" }}
        >
          <span>Table of Contents</span>
          <span>2026</span>
        </div>

        <h3
          className="mt-[clamp(8px,2.2cqh,16px)] mb-[clamp(6px,1.6cqh,12px)] text-[clamp(19px,4.3cqh,28px)] font-medium tracking-[0.01em] text-[#221912]"
          style={{ fontFamily: "'Cormorant Garamond', Georgia, serif" }}
        >
          Contents
        </h3>

        <ol className="flex-1 flex flex-col justify-center space-y-[clamp(2px,0.85cqh,7px)]">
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
                  className="group flex w-full items-baseline gap-2 py-[clamp(1px,0.35cqh,3px)] text-left transition-colors hover:text-[#7B5E32] cursor-pointer"
                >
                  <span
                    className="shrink-0 text-[clamp(8.5px,1.65cqh,10px)] text-[#8A7047]"
                    style={{ fontFamily: "'IBM Plex Mono', monospace" }}
                  >
                    {project.number}
                  </span>
                  <div className="flex min-w-0 flex-1 items-baseline gap-1.5">
                    <span
                      className="shrink-0 text-[clamp(11.5px,2.45cqh,16.5px)] font-medium leading-tight text-[#231B14] group-hover:text-[#7B5E32]"
                      style={{ fontFamily: "'Cormorant Garamond', Georgia, serif" }}
                    >
                      {project.name}
                    </span>
                    <span
                      className="hidden sm:inline shrink truncate text-[clamp(7px,1.28cqh,9.5px)] text-[#7A6954]"
                      style={{ fontFamily: "'IBM Plex Mono', monospace" }}
                    >
                      — {project.sector}
                    </span>
                    <span
                      aria-hidden="true"
                      className="mx-1 flex-1 -translate-y-[3px] border-b border-dotted border-[#2A2118]/28"
                    />
                  </div>
                  <span
                    className="shrink-0 text-[clamp(9px,1.7cqh,10.5px)] text-[#6A5740] group-hover:text-[#231B14]"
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
        className="border-t border-[#2A2118]/15 pt-[clamp(4px,1cqh,8px)] flex items-center justify-between text-[clamp(8.5px,1.65cqh,10px)] tracking-[0.2em] text-[#7A6240]"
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
    <div className="dk-paper dk-paper-left dk-page-scale dk-page-corner-hint flex h-full w-full flex-col justify-between p-[clamp(12px,3.8cqh,34px)] select-text">
      <div className="min-h-0 flex-1 overflow-hidden">
        {/* Running Head */}
        <div
          className="flex items-baseline justify-between gap-2 border-b border-[#2A2118]/20 pb-[clamp(3px,0.85cqh,8px)] text-[clamp(7.5px,1.5cqh,10px)] uppercase tracking-[0.18em] text-[#7A6240]"
          style={{ fontFamily: "'IBM Plex Mono', monospace" }}
        >
          <span>Project {project.number}</span>
          <span className="truncate">{project.status}</span>
        </div>

        {/* Category & Prominent Serif Title */}
        <div
          className="mt-[clamp(4px,1.5cqh,13px)] text-[clamp(7.5px,1.45cqh,9.5px)] uppercase tracking-[0.18em] text-[#8A7047]"
          style={{ fontFamily: "'IBM Plex Mono', monospace" }}
        >
          {project.category}
        </div>
        <h3
          className="mt-[clamp(1px,0.35cqh,4px)] text-[clamp(19px,4.5cqh,34px)] font-semibold leading-[1.04] tracking-[-0.015em] text-[#221912]"
          style={{ fontFamily: "'Cormorant Garamond', Georgia, serif" }}
        >
          {project.name}
        </h3>

        <div className="mt-[clamp(4px,1cqh,9px)] h-px w-10 bg-[#92774D]" />

        {/* Overview */}
        <p className="mt-[clamp(4px,1.3cqh,11px)] text-[clamp(9px,1.95cqh,13px)] leading-[1.42] text-[#2F251B]">
          {project.overview}
        </p>

        {/* Typeset Requirement & Approach (Pure editorial typography, zero grey boxes) */}
        <div className="mt-[clamp(5px,1.4cqh,12px)] space-y-[clamp(3px,0.75cqh,7px)] border-l border-[#92774D]/55 pl-2.5">
          <p className="text-[clamp(8.5px,1.8cqh,12px)] leading-[1.36] text-[#3B2F23]">
            <span
              className="italic font-medium text-[#7A5E34]"
              style={{ fontFamily: "'Cormorant Garamond', Georgia, serif", fontSize: '1.12em' }}
            >
              Requirement:{' '}
            </span>
            {project.challenge}
          </p>
          <p className="text-[clamp(8.5px,1.8cqh,12px)] leading-[1.36] text-[#3B2F23]">
            <span
              className="italic font-medium text-[#7A5E34]"
              style={{ fontFamily: "'Cormorant Garamond', Georgia, serif", fontSize: '1.12em' }}
            >
              Approach:{' '}
            </span>
            {project.engineered}
          </p>
        </div>

        {/* Capabilities — Roman Numerals */}
        <div className="mt-[clamp(5px,1.4cqh,12px)]">
          <div
            className="mb-[clamp(2px,0.65cqh,5px)] text-[clamp(7.5px,1.45cqh,9.5px)] uppercase tracking-[0.2em] text-[#7A6240]"
            style={{ fontFamily: "'IBM Plex Mono', monospace" }}
          >
            Key Capabilities
          </div>
          <ul className="space-y-[clamp(1.5px,0.5cqh,4px)]">
            {project.features.slice(0, 4).map((feat, idx) => (
              <li
                key={feat}
                className="flex items-start gap-1.5 text-[clamp(8.5px,1.8cqh,12px)] leading-[1.32] text-[#2A2118]"
              >
                <span
                  className="w-3 shrink-0 italic text-[#8A7047]"
                  style={{ fontFamily: "'Cormorant Garamond', Georgia, serif" }}
                >
                  {romans[idx] ?? '·'}
                </span>
                <span>{feat}</span>
              </li>
            ))}
          </ul>
        </div>

        {/* Inline Typography Stack Credit */}
        <div className="mt-[clamp(4px,1.3cqh,11px)] border-t border-[#2A2118]/14 pt-[clamp(3px,0.9cqh,8px)] text-[clamp(8px,1.65cqh,11px)] leading-[1.35] text-[#5C4C39]">
          <span
            className="mr-2 text-[clamp(7px,1.35cqh,9px)] uppercase tracking-[0.16em] text-[#8A7047]"
            style={{ fontFamily: "'IBM Plex Mono', monospace" }}
          >
            Stack
          </span>
          {project.stack.join('  ·  ')}
        </div>
      </div>

      {/* Bottom Printed Folio */}
      <div
        className="mt-[clamp(3px,0.8cqh,7px)] border-t border-[#2A2118]/15 pt-[clamp(3px,0.8cqh,7px)] flex items-center justify-between text-[clamp(7.5px,1.5cqh,10px)] tracking-[0.18em] text-[#7A6240]"
        style={{ fontFamily: "'IBM Plex Mono', monospace" }}
      >
        <span>{pageNum}</span>
        <span className="ml-2 truncate">{project.sector}</span>
      </div>
    </div>
  );
}

function ProjectRightPage({ project, index }: { project: FolioProject; index: number }) {
  const pageNum = String(index * 2 + 2).padStart(2, '0');
  const hasMultiple = project.screenshots.length >= 2;

  return (
    <div className="dk-paper dk-paper-right dk-page-scale dk-page-corner-hint flex h-full w-full flex-col justify-between p-[clamp(14px,4.2cqh,36px)] select-text">
      <div className="min-h-0 flex-1 flex flex-col">
        {/* Running Head */}
        <div
          className="flex items-baseline justify-between gap-2 border-b border-[#2A2118]/20 pb-[clamp(4px,1cqh,8px)] text-[clamp(8px,1.6cqh,10px)] uppercase tracking-[0.18em] text-[#7A6240]"
          style={{ fontFamily: "'IBM Plex Mono', monospace" }}
        >
          <span>Plate {project.number}</span>
          <span className="truncate">{project.name}</span>
        </div>

        {/* Printed Photographic Plate Composition (Non-interactive printed images, zero zoom/lightbox) */}
        <div className="my-auto py-[clamp(4px,1.4cqh,12px)]">
          {project.screenshots.length === 0 ? (
            <>
              <ArchivalPlate project={project} />
              <p
                className="mt-[clamp(6px,1.4cqh,10px)] text-[clamp(9.5px,1.8cqh,11px)] italic text-[#4E4031]"
                style={{ fontFamily: "'Cormorant Garamond', Georgia, serif" }}
              >
                Fig. {project.number} — System plate summarizing {project.name} ({project.platform}).
              </p>
            </>
          ) : hasMultiple ? (
            <div className="space-y-[clamp(6px,1.7cqh,14px)]">
              {project.screenshots.slice(0, 2).map((src, sIdx) => (
                <figure key={src} className="m-0 mx-auto w-fit max-w-full">
                  <div className="dk-plate-mount mx-auto w-fit max-w-full">
                    <img
                      src={src}
                      alt={`${project.name} interface view ${sIdx + 1}`}
                      width={1200}
                      height={750}
                      loading="lazy"
                      decoding="async"
                      draggable={false}
                      className="block h-auto w-auto max-w-full max-h-[clamp(108px,28.5cqh,190px)]"
                    />
                  </div>
                  <figcaption
                    className="mt-[clamp(2px,0.7cqh,5px)] text-[clamp(8.5px,1.6cqh,10px)] italic text-[#5C4C39]"
                    style={{ fontFamily: "'Cormorant Garamond', Georgia, serif" }}
                  >
                    Fig. {project.number}.{sIdx + 1} —{' '}
                    {sIdx === 0 ? 'Primary Public Presentation' : 'Companion Interior View'}
                  </figcaption>
                </figure>
              ))}
            </div>
          ) : (
            <figure className="m-0 mx-auto w-fit max-w-full">
              <div className="dk-plate-mount mx-auto w-fit max-w-full">
                <img
                  src={project.screenshots[0]}
                  alt={`${project.name} — ${project.category}`}
                  width={1280}
                  height={860}
                  loading="lazy"
                  decoding="async"
                  draggable={false}
                  className="block h-auto w-auto max-w-full max-h-[clamp(205px,58cqh,400px)]"
                />
              </div>
              <figcaption
                className="mt-[clamp(6px,1.6cqh,12px)] flex items-baseline justify-between gap-3 text-[clamp(9.5px,1.85cqh,11.5px)] italic text-[#4E4031]"
                style={{ fontFamily: "'Cormorant Garamond', Georgia, serif" }}
              >
                <span>
                  Fig. {project.number} — {project.name}, {project.category}.
                </span>
                <span
                  className="shrink-0 not-italic text-[clamp(7.5px,1.45cqh,9px)] uppercase tracking-[0.14em] text-[#8A7047]"
                  style={{ fontFamily: "'IBM Plex Mono', monospace" }}
                >
                  {project.status}
                </span>
              </figcaption>
            </figure>
          )}
        </div>
      </div>

      {/* Bottom Printed Folio */}
      <div
        className="mt-[clamp(4px,1cqh,8px)] border-t border-[#2A2118]/15 pt-[clamp(4px,1cqh,8px)] flex items-center justify-between text-[clamp(8px,1.6cqh,10px)] tracking-[0.18em] text-[#7A6240]"
        style={{ fontFamily: "'IBM Plex Mono', monospace" }}
      >
        <span className="mr-2 truncate">{project.platform}</span>
        <span>{pageNum}</span>
      </div>
    </div>
  );
}

function ClosingColophonLeft() {
  return (
    <div className="dk-paper dk-paper-left dk-page-scale dk-page-corner-hint flex h-full w-full flex-col justify-between p-[clamp(16px,4.5cqh,38px)] select-text">
      <div
        className="flex items-baseline justify-between border-b border-[#2A2118]/20 pb-[clamp(5px,1.1cqh,8px)] text-[clamp(8.5px,1.65cqh,10px)] uppercase tracking-[0.22em] text-[#7A6240]"
        style={{ fontFamily: "'IBM Plex Mono', monospace" }}
      >
        <span>Colophon</span>
        <span>Volume I</span>
      </div>

      <div className="my-auto text-center">
        <div
          className="text-[clamp(8.5px,1.65cqh,10px)] uppercase tracking-[0.28em] text-[#8A7047]"
          style={{ fontFamily: "'IBM Plex Mono', monospace" }}
        >
          End of Volume I
        </div>
        <h3
          className="mt-[clamp(8px,2cqh,14px)] text-[clamp(22px,5cqh,36px)] font-medium leading-[1.15] text-[#221912]"
          style={{ fontFamily: "'Cormorant Garamond', Georgia, serif" }}
        >
          The next chapter is
          <br />
          <em className="text-[#7B5E32]">being engineered.</em>
        </h3>
        <div className="mx-auto my-[clamp(10px,2.5cqh,20px)] h-px w-14 bg-[#92774D]/70" />
        <p className="mx-auto max-w-[290px] text-[clamp(10.5px,2.1cqh,13px)] leading-[1.68] text-[#3F3327]">
          Every project inside this volume was built directly by founders Moiz Dheela and Hatim Suttar for real operating businesses.
        </p>
      </div>

      <div
        className="border-t border-[#2A2118]/15 pt-[clamp(4px,1cqh,8px)] text-center text-[clamp(8.5px,1.65cqh,10px)] tracking-[0.2em] text-[#7A6240]"
        style={{ fontFamily: "'IBM Plex Mono', monospace" }}
      >
        {String(TOTAL_PROJECTS * 2 + 1).padStart(2, '0')}
      </div>
    </div>
  );
}

function InsideBackEndpaper() {
  return (
    <div className="dk-endpaper dk-page-scale flex h-full w-full flex-col items-center justify-center p-[clamp(18px,5cqh,34px)] text-center">
      <div className="max-w-[330px] border border-[#B99A64]/28 px-[clamp(18px,5cqh,32px)] py-[clamp(20px,6cqh,44px)]">
        <div
          className="text-[clamp(8.5px,1.65cqh,10px)] uppercase tracking-[0.3em] text-[#B99A64]"
          style={{ fontFamily: "'IBM Plex Mono', monospace" }}
        >
          DuoKarma
        </div>
        <div
          className="mt-[clamp(6px,1.8cqh,12px)] text-[clamp(18px,3.8cqh,26px)] italic text-[#E9E0D0]"
          style={{ fontFamily: "'Cormorant Garamond', Georgia, serif" }}
        >
          Your Vision, Engineered.
        </div>
        <div className="mx-auto my-[clamp(10px,2.5cqh,20px)] h-px w-12 bg-[#92774D]/60" />
        <div
          className="space-y-1 text-[clamp(8.5px,1.65cqh,10px)] uppercase tracking-[0.2em] text-[#A49B8C]"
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
      className="dk-leather-cover dk-page-scale flex h-full w-full flex-col items-center justify-between p-[clamp(22px,6cqh,54px)] text-center cursor-pointer"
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
      <span className="dk-spine-hub" style={{ top: '14%' }} aria-hidden="true" />
      <span className="dk-spine-hub" style={{ top: '32%' }} aria-hidden="true" />
      <span className="dk-spine-hub" style={{ top: '50%' }} aria-hidden="true" />
      <span className="dk-spine-hub" style={{ top: '68%' }} aria-hidden="true" />
      <span className="dk-spine-hub" style={{ top: '86%' }} aria-hidden="true" />
      <div className="dk-cover-deboss-frame" aria-hidden="true" />

      <div
        className="relative z-10 pl-[4%] text-[clamp(8.5px,1.7cqh,10px)] uppercase tracking-[0.34em] text-[#B99A64]/80"
        style={{ fontFamily: "'IBM Plex Mono', monospace" }}
      >
        Volume I
      </div>

      <div className="relative z-10 flex flex-col items-center pl-[4%]">
        <div className="dk-crest-bezel mb-[clamp(14px,3.8cqh,28px)]">
          <img
            src="/icon-192.png"
            alt="DuoKarma Embossed Crest"
            width={104}
            height={104}
            className="h-[clamp(62px,15.5cqh,106px)] w-[clamp(62px,15.5cqh,106px)] rounded-full object-cover"
          />
        </div>

        <h3
          className="dk-foil-text text-[clamp(26px,6.8cqh,48px)] font-semibold leading-none tracking-[0.14em]"
          style={{ fontFamily: "'Cormorant Garamond', Georgia, serif" }}
        >
          DUOKARMA
        </h3>

        <div className="my-[clamp(8px,2.2cqh,16px)] h-px w-[clamp(64px,16cqw,104px)] bg-gradient-to-r from-transparent via-[#B99A64]/75 to-transparent" />

        <div
          className="dk-foil-text text-[clamp(11px,2.4cqh,17px)] uppercase tracking-[0.28em]"
          style={{ fontFamily: "'Cormorant Garamond', Georgia, serif" }}
        >
          Engineering Folio
        </div>
      </div>

      <div className="relative z-10 space-y-1.5 pl-[4%]">
        <div
          className="text-[clamp(9.5px,1.9cqh,11.5px)] uppercase tracking-[0.32em] text-[#B99A64]/90"
          style={{ fontFamily: "'IBM Plex Mono', monospace" }}
        >
          2026
        </div>
        <div
          className="text-[clamp(8px,1.55cqh,9.5px)] uppercase tracking-[0.26em] text-[#A49B8C]/75"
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
  const [mobilePage, setMobilePage] = useState<'info' | 'plate'>('info');
  const [folioInView, setFolioInView] = useState(false);
  const sectionRef = useRef<HTMLElement>(null);
  const timersRef = useRef<number[]>([]);
  const prefersReducedMotion = useReducedMotion();

  const clearTimers = useCallback(() => {
    timersRef.current.forEach((id) => window.clearTimeout(id));
    timersRef.current = [];
  }, []);

  useEffect(() => clearTimers, [clearTimers]);

  // Notify Nexus concierge widget when #folio is in viewport or opened so greeting stays unobtrusive
  useEffect(() => {
    const el = sectionRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') return;
    const observer = new IntersectionObserver(
      (entries) => {
        setFolioInView(Boolean(entries[0]?.isIntersecting));
      },
      { threshold: 0.2 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    window.dispatchEvent(
      new CustomEvent('duokarma:folio-state', {
        detail: { inView: folioInView, isOpen: spread > 0 },
      })
    );
    return () => {
      window.dispatchEvent(
        new CustomEvent('duokarma:folio-state', {
          detail: { inView: false, isOpen: false },
        })
      );
    };
  }, [folioInView, spread]);

  const markTurning = useCallback((leafIdx: number) => {
    setTurningLeaf(leafIdx);
    const tid = window.setTimeout(() => {
      setTurningLeaf((curr) => (curr === leafIdx ? null : curr));
    }, 740);
    timersRef.current.push(tid);
  }, []);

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

      // Physical ripple flip when jumping across spreads (e.g. from Table of Contents)
      const stepDir = clamped > spread ? 1 : -1;
      for (let i = 0; i < distance; i++) {
        const nextVal = spread + stepDir * (i + 1);
        const leafIdx = stepDir > 0 ? nextVal - 1 : nextVal;
        const tid = window.setTimeout(() => {
          setTurningLeaf(leafIdx);
          setSpread(nextVal);
          setMobilePage('info');
        }, i * 75);
        timersRef.current.push(tid);
      }
      const endTid = window.setTimeout(() => setTurningLeaf(null), distance * 75 + 720);
      timersRef.current.push(endTid);
    },
    [clearTimers, markTurning, prefersReducedMotion, spread]
  );

  const handlePrev = useCallback(() => goToSpread(spread - 1), [goToSpread, spread]);
  const handleNext = useCallback(() => goToSpread(spread + 1), [goToSpread, spread]);
  const jumpToProject = useCallback((projectIdx: number) => goToSpread(projectIdx + 2), [goToSpread]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA')) return;
      const el = sectionRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      if (!(rect.top < window.innerHeight * 0.7 && rect.bottom > window.innerHeight * 0.25)) return;

      if (e.key === 'ArrowRight') handleNext();
      else if (e.key === 'ArrowLeft') handlePrev();
      else if (e.key === 'Home') goToSpread(0);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [goToSpread, handleNext, handlePrev]);

  const activeProject: FolioProject | null =
    spread >= 2 && spread <= TOTAL_PROJECTS + 1 ? FOLIO_PROJECTS[spread - 2] : null;

  const isOpen = spread > 0;
  const leftStackWidth = Math.round(5 + (Math.max(0, spread - 1) / MAX_SPREAD) * 11);
  const rightStackWidth = Math.round(5 + (Math.max(0, MAX_SPREAD - spread) / MAX_SPREAD) * 11);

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
      ref={sectionRef}
      id="folio"
      aria-labelledby="folio-heading"
      className="dk-folio-shell relative overflow-x-clip bg-[#090807] px-[4%] pt-[88px] pb-14 md:flex md:min-h-[100svh] md:flex-col md:justify-center text-[#E9E0D0]"
      style={{
        borderTop: '1px solid rgba(185, 154, 100, 0.14)',
        borderBottom: '1px solid rgba(185, 154, 100, 0.14)',
      }}
    >
      {/* Subtle architectural dark studio table & warm directional spotlight pool */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(ellipse 62% 50% at 50% 52%, rgba(196, 156, 94, 0.085) 0%, rgba(28, 22, 16, 0.34) 48%, rgba(9, 8, 7, 0.96) 80%)',
        }}
      />

      <div className="relative z-10 mx-auto w-full max-w-[1200px]">
        {/* Compact Restrained Editorial Heading */}
        <header className="mx-auto mb-3 sm:mb-4 max-w-[600px] text-center">
          <div
            className="text-[10px] uppercase tracking-[0.28em] text-[#B99A64]"
            style={{ fontFamily: "'IBM Plex Mono', monospace" }}
          >
            Selected Work · Volume I
          </div>
          <h2
            id="folio-heading"
            className="mt-1 text-[26px] sm:text-[32px] lg:text-[38px] font-normal leading-[1.08] text-[#F1E9DA]"
            style={{ fontFamily: "'Cormorant Garamond', Georgia, serif" }}
          >
            Engineering <em className="text-[#B99A64]">Folio</em>
          </h2>
        </header>

        {/* ── DESKTOP & TABLET: TRUE CSS 3D PHYSICAL HARDCOVER BOOK (≥ 768px) ── */}
        <div className="hidden md:block dk-book-stage py-2">
          <div className={`dk-book-rig ${isOpen ? 'is-open' : 'is-closed'}`}>
            {/* Grounded studio table contact & soft ambient shadows */}
            <div className="dk-book-contact-shadow" aria-hidden="true" />
            <div className="dk-book-drop-shadow" aria-hidden="true" />

            {/* Recessed overhanging hardcover back boards */}
            <div className="dk-board dk-board-back-left" aria-hidden="true" />
            <div className="dk-board dk-board-back-right" aria-hidden="true" />

            {/* Closed-book true 3D ivory paper block */}
            <div className="dk-closed-block" aria-hidden="true">
              <div className="dk-closed-fore-edge" />
              <div className="dk-closed-bottom-edge" />
            </div>

            {/* Open-book spine channel, woven bands & stepped fore-edge paper layers */}
            <div className="dk-spine" aria-hidden="true" />
            <div className="dk-headband" aria-hidden="true" />
            <div className="dk-tailband" aria-hidden="true" />
            <div className="dk-open-bottom-edge" aria-hidden="true" />

            <div
              className="dk-open-stack dk-open-stack-left"
              style={{ width: `${leftStackWidth}px`, opacity: spread > 1 ? 1 : 0 }}
              aria-hidden="true"
            />
            <div
              className="dk-open-stack dk-open-stack-right"
              style={{ width: `${rightStackWidth}px`, opacity: spread < MAX_SPREAD ? 1 : 0 }}
              aria-hidden="true"
            />

            {/* Static Inside Back Hardcover Endpaper */}
            <div className="absolute inset-y-0 right-0 z-[5] w-1/2 overflow-hidden">
              <InsideBackEndpaper />
            </div>

            {/* Physical Rotating Leaves (0..11) */}
            {Array.from({ length: TOTAL_LEAVES }).map((_, leafIdx) => {
              const isTurned = leafIdx < spread;
              const isCover = leafIdx === 0;
              const zIndex = getLeafZIndex(leafIdx);

              let frontContent: ReactNode = null;
              let backContent: ReactNode = null;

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
                  />
                );
                backContent = (
                  <ProjectLeftPage
                    project={FOLIO_PROJECTS[leafIdx - 1]}
                    index={leafIdx - 1}
                  />
                );
              } else {
                frontContent = (
                  <ProjectRightPage
                    project={FOLIO_PROJECTS[TOTAL_PROJECTS - 1]}
                    index={TOTAL_PROJECTS - 1}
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
          <div className="mx-auto max-w-[440px] overflow-hidden border border-[#92774D]/35 border-l-[6px] border-l-[#2B2118] shadow-[0_20px_48px_-18px_rgba(0,0,0,0.9)]">
            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                key={`${spread}-${mobilePage}`}
                initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, x: 16 }}
                animate={{ opacity: 1, x: 0 }}
                exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, x: -16 }}
                transition={{ duration: prefersReducedMotion ? 0 : 0.22 }}
                className="h-[520px]"
              >
                {spread === 0 ? (
                  <HardcoverFrontFace onOpen={() => goToSpread(1)} />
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
                    <ProjectRightPage project={activeProject} index={spread - 2} />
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
            <div
              className="mt-4 flex items-center justify-center gap-6 text-[11px] uppercase tracking-[0.2em]"
              style={{ fontFamily: "'IBM Plex Mono', monospace" }}
            >
              <button
                type="button"
                onClick={() => setMobilePage('info')}
                className={`border-b pb-1 cursor-pointer ${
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
                className={`border-b pb-1 cursor-pointer ${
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

        {/* Minimal Plain Typographic Navigation Bar */}
        <nav
          aria-label="Engineering Folio navigation"
          className="mt-4 flex items-center justify-center gap-6 sm:gap-10 border-t border-[#B99A64]/16 pt-3 text-[10.5px] uppercase tracking-[0.22em]"
          style={{ fontFamily: "'IBM Plex Mono', monospace" }}
        >
          <button
            type="button"
            onClick={handlePrev}
            disabled={spread === 0}
            className="text-[#E9E0D0] transition-colors hover:text-[#B99A64] disabled:cursor-not-allowed disabled:opacity-25 cursor-pointer"
          >
            ← Previous
          </button>

          <div className="flex items-center gap-3.5 text-[#A49B8C]">
            <button
              type="button"
              onClick={() => goToSpread(spread === 1 ? 0 : 1)}
              className="transition-colors hover:text-[#F1E9DA] cursor-pointer"
            >
              {spread === 1 ? 'Close Cover' : 'Contents'}
            </button>
            <span aria-hidden="true" className="text-[#92774D]/50">
              |
            </span>
            <span className="min-w-[106px] text-center text-[#B99A64]">{currentLabel}</span>
          </div>

          <button
            type="button"
            onClick={handleNext}
            disabled={spread === MAX_SPREAD}
            className="text-[#E9E0D0] transition-colors hover:text-[#B99A64] disabled:cursor-not-allowed disabled:opacity-25 cursor-pointer"
          >
            {spread === 0 ? 'Open Book →' : 'Next →'}
          </button>
        </nav>

        <p
          className="mt-1.5 text-center text-[9.5px] uppercase tracking-[0.22em] text-[#8E8271]"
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
    </section>
  );
}
