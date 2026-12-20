import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { useReducedMotion } from 'framer-motion';
import {
  FOLIO_PROJECTS,
  type FolioProject,
} from '@/components/landing/magazine/folio-projects';
import { ArchivalPlate } from './ArchivalPlate';
import { StampedMonogram } from './StampedMonogram';
import { MobileFolio, type MobileSpreadTab } from './MobileFolio';
import {
  playPageTurnSound,
  isPageTurnMuted,
  togglePageTurnMute,
} from './pageTurnSound';
import './folio.css';

const TOTAL_PROJECTS = FOLIO_PROJECTS.length; // 10
const TOTAL_LEAVES = TOTAL_PROJECTS + 2; // 12 physical leaves
const MAX_SPREAD = TOTAL_LEAVES; // 12 = Closing colophon spread
const PAPER_TURN_DURATION = 620;
const COVER_TURN_DURATION = 680;

function getCurlSegmentCount(): number {
  if (typeof navigator === 'undefined') return 4;
  const cores = navigator.hardwareConcurrency || 8;
  const mem = (navigator as unknown as { deviceMemory?: number }).deviceMemory || 8;
  if (cores <= 4 || mem <= 4) return 3;
  return 4;
}

interface ActiveTurnMeta {
  leafIdx: number;
  direction: 'next' | 'prev';
  targetSpread: number;
  initialProgress: number;
}

interface CurlDomRefs {
  segs: Array<HTMLDivElement | null>;
  frontShades: Array<HTMLDivElement | null>;
  backShades: Array<HTMLDivElement | null>;
  frontHighlights: Array<HTMLDivElement | null>;
  backHighlights: Array<HTMLDivElement | null>;
}

function easeInOutCubic(t: number): number {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

function applyCurlGeometry(
  refs: CurlDomRefs,
  segmentCount: number,
  openProgress: number
): void {
  const p = Math.max(0, Math.min(1, openProgress));
  const bell = Math.sin(p * Math.PI);
  const bias = Math.cos(p * Math.PI);

  // Spine stays anchored while outer edge peels up first on lift and drapes down last on settle
  const rootAngle = Math.max(-180, Math.min(0, -180 * p + bias * bell * 10));
  const liftZ = 2 + bell * 18;
  const curlScale = segmentCount === 3 ? 1.4 : 1.08;
  const mid = (segmentCount - 1) / 2;

  let cumulative = rootAngle;
  for (let i = 0; i < segmentCount; i++) {
    const seg = refs.segs[i];
    if (!seg) continue;

    if (i === 0) {
      seg.style.transform = `translateZ(${liftZ.toFixed(1)}px) rotateY(${rootAngle.toFixed(2)}deg)`;
    } else {
      const weight = 1 - Math.abs(i - mid) / Math.max(1, segmentCount);
      const rel =
        (-bias * bell * 12.5 - (1 - Math.abs(bias)) * bell * 2.4) *
        (0.75 + weight * 0.42) *
        curlScale;
      cumulative += rel;
      seg.style.transform = `rotateY(${rel.toFixed(2)}deg)`;
    }

    const worldRad = (cumulative * Math.PI) / 180;
    const isRoot = i === 0;
    const absSin = Math.abs(Math.sin(worldRad));
    const darkOp = Math.max(0, Math.min(0.95, absSin * 0.62 + (isRoot ? bell * 0.34 : 0)));
    const frontGlow = Math.max(0, Math.min(0.9, Math.sin(worldRad * 1.15 + 0.4) * -0.65 * bell));
    const backGlow = Math.max(0, Math.min(0.9, Math.sin(worldRad * 1.15 - 0.4) * 0.65 * bell));

    const fShade = refs.frontShades[i];
    const bShade = refs.backShades[i];
    const fHi = refs.frontHighlights[i];
    const bHi = refs.backHighlights[i];

    if (fShade) fShade.style.opacity = darkOp.toFixed(3);
    if (bShade) bShade.style.opacity = darkOp.toFixed(3);
    if (fHi) fHi.style.opacity = frontGlow.toFixed(3);
    if (bHi) bHi.style.opacity = backGlow.toFixed(3);
  }
}

/**
 * Zero-rerender articulated 3D curved paper leaf: React renders the static
 * strip DOM once at turn start; rAF mutates only GPU transform & opacity refs.
 */
function CurvedTurningLeaf({
  segmentCount,
  frontContent,
  backContent,
  domRefs,
  initialProgress,
}: {
  segmentCount: number;
  frontContent: ReactNode;
  backContent: ReactNode;
  domRefs: React.MutableRefObject<CurlDomRefs>;
  initialProgress: number;
}) {
  useEffect(() => {
    applyCurlGeometry(domRefs.current, segmentCount, initialProgress);
  }, [domRefs, segmentCount, initialProgress]);

  const renderSegment = (i: number): ReactNode => {
    const isRoot = i === 0;
    const isLast = i === segmentCount - 1;

    return (
      <div
        ref={(el) => {
          domRefs.current.segs[i] = el;
        }}
        className={`dk-curl-seg ${isRoot ? 'dk-curl-seg-root' : 'dk-curl-seg-child'}`}
      >
        <div className="dk-curl-slice dk-curl-slice-front">
          <div
            className="dk-curl-content"
            style={{
              width: `${segmentCount * 100}%`,
              left: `${-i * 100}%`,
            }}
          >
            {frontContent}
          </div>
          <div
            ref={(el) => {
              domRefs.current.frontShades[i] = el;
            }}
            className="dk-curl-shade dk-curl-shade-front"
          />
          <div
            ref={(el) => {
              domRefs.current.frontHighlights[i] = el;
            }}
            className="dk-curl-highlight"
          />
        </div>

        <div className="dk-curl-slice dk-curl-slice-back">
          <div
            className="dk-curl-content"
            style={{
              width: `${segmentCount * 100}%`,
              left: `${-(segmentCount - 1 - i) * 100}%`,
            }}
          >
            {backContent}
          </div>
          <div
            ref={(el) => {
              domRefs.current.backShades[i] = el;
            }}
            className="dk-curl-shade dk-curl-shade-back"
          />
          <div
            ref={(el) => {
              domRefs.current.backHighlights[i] = el;
            }}
            className="dk-curl-highlight"
          />
        </div>

        {isLast ? (
          <div className="dk-curl-outer-edge" aria-hidden="true" />
        ) : (
          renderSegment(i + 1)
        )}
      </div>
    );
  };

  return (
    <div
      className="dk-curl-leaf"
      style={{ '--curl-seg-w': `${(100 / segmentCount).toFixed(4)}%` } as React.CSSProperties}
      aria-hidden="true"
    >
      {renderSegment(0)}
    </div>
  );
}

/* ── Printed Page Sub-Components (Editorial Print Hierarchy) ── */

function LeftFrontispiece() {
  return (
    <div className="dk-paper dk-paper-left dk-page-scale dk-page-corner-hint flex h-full w-full flex-col justify-between p-[clamp(16px,4.5cqh,38px)] select-text">
      <div
        className="flex items-baseline justify-end border-b border-[#2A2118]/20 pb-[clamp(5px,1.1cqh,8px)] text-[clamp(8.5px,1.65cqh,10px)] uppercase tracking-[0.22em] text-[#7A6240]"
        style={{ fontFamily: "'IBM Plex Mono', monospace" }}
      >
        <span>Gandhinagar · India</span>
      </div>

      <div className="my-auto flex flex-col items-center py-2 text-center">
        <div className="mb-[clamp(10px,2.8cqh,20px)] border border-[#92774D]/45 px-3.5 py-3 bg-[#F6EFE2]/60">
          <StampedMonogram
            variant="ink"
            className="h-[clamp(30px,7.5cqh,46px)] w-auto"
          />
        </div>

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
          <span>Visuals {project.number}</span>
          <span className="truncate">{project.name}</span>
        </div>

        {/* Printed Photographic Plate Composition (Non-interactive printed images, zero zoom/lightbox) */}
        <div className="my-auto py-[clamp(4px,1.4cqh,12px)]">
          {project.screenshots.length === 0 ? (
            <ArchivalPlate project={project} />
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
            </figure>
          )}

          {/* Optional authentic project destination where publicly hosted */}
          {(project.liveUrl || project.demoUrl) && (
            <div className="mt-[clamp(4px,1cqh,8px)] flex justify-end">
              {project.liveUrl ? (
                <a
                  href={project.liveUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={(e) => e.stopPropagation()}
                  className="border-b border-[#92774D]/55 pb-0.5 text-[clamp(7.5px,1.5cqh,9.5px)] uppercase tracking-[0.16em] text-[#6A502C] hover:text-[#221912] transition-colors"
                  style={{ fontFamily: "'IBM Plex Mono', monospace" }}
                >
                  Visit Live Site ↗
                </a>
              ) : (
                <Link
                  to={project.demoUrl!}
                  onClick={(e) => e.stopPropagation()}
                  className="border-b border-[#92774D]/55 pb-0.5 text-[clamp(7.5px,1.5cqh,9.5px)] uppercase tracking-[0.16em] text-[#6A502C] hover:text-[#221912] transition-colors"
                  style={{ fontFamily: "'IBM Plex Mono', monospace" }}
                >
                  View Interactive Showcase ↗
                </Link>
              )}
            </div>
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
      <div className="my-auto text-center">
        <h3
          className="text-[clamp(22px,5cqh,36px)] font-medium leading-[1.15] text-[#221912]"
          style={{ fontFamily: "'Cormorant Garamond', Georgia, serif" }}
        >
          The next chapter is
          <br />
          <em className="text-[#7B5E32]">being engineered.</em>
        </h3>
        <div className="mx-auto my-[clamp(10px,2.5cqh,20px)] h-px w-14 bg-[#92774D]/70" />
        <p className="mx-auto max-w-[290px] text-[clamp(10.5px,2.1cqh,13px)] leading-[1.68] text-[#3F3327]">
          Every project inside this folio was built directly by founders Moiz Dheela and Hatim Suttar for real operating businesses.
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
      <div className="max-w-[330px] border border-[#B99A5B]/30 px-[clamp(18px,5cqh,32px)] py-[clamp(20px,6cqh,44px)]">
        <div
          className="text-[clamp(8.5px,1.65cqh,10px)] uppercase tracking-[0.3em] text-[#D7BD83]"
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
        </div>
      </div>
    </div>
  );
}

function HardcoverFrontFace({ onOpen }: { onOpen: () => void }) {
  return (
    <div
      className="dk-leather-cover dk-page-scale flex h-full w-full flex-col items-center justify-between p-[clamp(22px,6cqh,54px)] text-center cursor-pointer"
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
      {/* Binding Spine Cord Hubs & Deep French Hinge Groove */}
      <div className="dk-cover-hinge" aria-hidden="true" />
      <span className="dk-spine-hub" style={{ top: '14%' }} aria-hidden="true" />
      <span className="dk-spine-hub" style={{ top: '32%' }} aria-hidden="true" />
      <span className="dk-spine-hub" style={{ top: '50%' }} aria-hidden="true" />
      <span className="dk-spine-hub" style={{ top: '68%' }} aria-hidden="true" />
      <span className="dk-spine-hub" style={{ top: '86%' }} aria-hidden="true" />

      {/* Blind-Debossed Recessed Panel & Double Gold Tooling */}
      <div className="dk-cover-deboss-frame" aria-hidden="true">
        <span className="dk-cover-corner left-2.5 top-2.5 border-l border-t" />
        <span className="dk-cover-corner right-2.5 top-2.5 border-r border-t" />
        <span className="dk-cover-corner bottom-2.5 left-2.5 border-b border-l" />
        <span className="dk-cover-corner bottom-2.5 right-2.5 border-b border-r" />
      </div>

      {/* Top spacer to keep center emblem balanced */}
      <div className="relative z-10 pl-[5%]" aria-hidden="true" />

      {/* Center Debossed Plaque, Brand Foil Title & Publication Subtitle */}
      <div className="relative z-10 flex flex-col items-center pl-[5%]">
        <div className="dk-cover-emblem-well mb-[clamp(14px,3.8cqh,28px)]">
          <StampedMonogram
            variant="foil"
            className="h-[clamp(36px,9.5cqh,62px)] w-auto"
          />
        </div>

        <h3
          className="dk-foil-text text-[clamp(24px,5.8cqh,42px)] font-semibold leading-none tracking-[0.18em]"
          style={{ fontFamily: "'Cormorant Garamond', Georgia, serif" }}
        >
          DUOKARMA
        </h3>

        <div
          className="my-[clamp(8px,2.2cqh,16px)] h-px w-[clamp(68px,18cqw,118px)]"
          style={{
            background:
              'linear-gradient(90deg, transparent, #B99A5B, #E7D2A3, #B99A5B, transparent)',
          }}
        />

        <div
          className="dk-foil-text text-[clamp(10px,2.1cqh,15px)] uppercase tracking-[0.3em]"
          style={{ fontFamily: "'Cormorant Garamond', Georgia, serif" }}
        >
          Engineering Folio
        </div>
      </div>

      {/* Year & Location Foil Colophon */}
      <div className="relative z-10 space-y-1 pl-[5%]">
        <div
          className="dk-foil-text text-[clamp(10px,1.95cqh,12px)] uppercase tracking-[0.36em]"
          style={{ fontFamily: "'IBM Plex Mono', monospace" }}
        >
          2026
        </div>
        <div
          className="text-[clamp(7.5px,1.4cqh,9px)] uppercase tracking-[0.26em] text-[#B99A5B]/55"
          style={{ fontFamily: "'IBM Plex Mono', monospace" }}
        >
          Software &amp; Systems
        </div>
      </div>
    </div>
  );
}

/* ── Main Physical Book Component ── */

export default function FolioSection() {
  const [spread, setSpread] = useState(0); // 0 = Closed cover, 1 = TOC, 2..11 = Projects 01..10, 12 = Colophon
  const [activeTurn, setActiveTurn] = useState<ActiveTurnMeta | null>(null);
  const [isMuted, setIsMuted] = useState(() => isPageTurnMuted());
  const [mobileTab, setMobileTab] = useState<MobileSpreadTab>('contents');
  const [folioInView, setFolioInView] = useState(false);
  const sectionRef = useRef<HTMLElement>(null);
  const dragRef = useRef<{
    pointerId: number;
    leafIdx: number;
    direction: 'next' | 'prev';
    startX: number;
    lastX: number;
    lastTime: number;
    velocity: number;
    width: number;
    moved: boolean;
    turnStarted: boolean;
  } | null>(null);
  const suppressClickRef = useRef(false);
  const isAnimatingRef = useRef(false);
  const rafRef = useRef<number | null>(null);
  const rigRef = useRef<HTMLDivElement | null>(null);
  const coverLeafRef = useRef<HTMLDivElement | null>(null);
  const leftShadowRef = useRef<HTMLDivElement | null>(null);
  const rightShadowRef = useRef<HTMLDivElement | null>(null);
  const curlDomRefs = useRef<CurlDomRefs>({
    segs: [],
    frontShades: [],
    backShades: [],
    frontHighlights: [],
    backHighlights: [],
  });
  const timersRef = useRef<number[]>([]);
  const prefersReducedMotion = useReducedMotion();
  const segmentCount = useMemo(() => getCurlSegmentCount(), []);

  const clearTimers = useCallback(() => {
    timersRef.current.forEach((id) => window.clearTimeout(id));
    timersRef.current = [];
    if (rafRef.current !== null) {
      window.cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    isAnimatingRef.current = false;
  }, []);

  useEffect(() => clearTimers, [clearTimers]);

  // Preload only adjacent (prev/next) spread screenshots so page turns never stall on decode
  useEffect(() => {
    if (typeof Image === 'undefined') return;
    const neighborIndices = [spread - 2, spread - 1, spread, spread + 1].filter(
      (idx) => idx >= 0 && idx < TOTAL_PROJECTS
    );
    for (const idx of neighborIndices) {
      for (const src of FOLIO_PROJECTS[idx].screenshots) {
        const img = new Image();
        img.decoding = 'async';
        img.src = src;
      }
    }
  }, [spread]);

  const handleToggleMute = useCallback(() => {
    setIsMuted(togglePageTurnMute());
  }, []);

  const applyTurnFrame = useCallback(
    (leafIdx: number, openProgress: number) => {
      const p = Math.max(0, Math.min(1, openProgress));
      const arc = Math.sin(p * Math.PI);

      // Update dynamic cast shadows via opacity only (GPU-composited)
      const rightOp = Math.max(0, Math.min(0.9, arc * (1 - Math.max(0, (p - 0.35) * 1.4))));
      const leftOp = Math.max(0, Math.min(0.9, arc * Math.min(1, Math.max(0, (p - 0.15) * 1.4))));
      if (rightShadowRef.current) rightShadowRef.current.style.opacity = rightOp.toFixed(3);
      if (leftShadowRef.current) leftShadowRef.current.style.opacity = leftOp.toFixed(3);

      if (leafIdx === 0) {
        const coverEl = coverLeafRef.current;
        if (coverEl) {
          const angle = -p * 180;
          const liftZ = arc * 20;
          coverEl.style.transform = `translateZ(${liftZ.toFixed(1)}px) rotateY(${angle.toFixed(2)}deg)`;
          coverEl.style.setProperty('--turn-arc', arc.toFixed(3));
        }
        const rigEl = rigRef.current;
        if (rigEl) {
          rigEl.style.transition = 'none';
          rigEl.style.transform = `translateX(${(-25 * (1 - p)).toFixed(2)}%) rotateX(${(6 - 2.5 * p).toFixed(2)}deg) rotateY(${(-13 * (1 - p)).toFixed(2)}deg)`;
        }
      } else {
        applyCurlGeometry(curlDomRefs.current, segmentCount, p);
      }
    },
    [segmentCount]
  );

  const resetTurnStyles = useCallback(() => {
    if (rightShadowRef.current) rightShadowRef.current.style.opacity = '0';
    if (leftShadowRef.current) leftShadowRef.current.style.opacity = '0';
    if (coverLeafRef.current) {
      coverLeafRef.current.style.transform = '';
      coverLeafRef.current.style.removeProperty('--turn-arc');
    }
    if (rigRef.current) {
      rigRef.current.style.transition = '';
      rigRef.current.style.transform = '';
    }
  }, []);

  // Keep Nexus chatbot greeting collapsed whenever #folio is in viewport or opened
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

  const animateTurn = useCallback(
    (
      leafIdx: number,
      fromOpenProgress: number,
      toOpenProgress: number,
      targetSpread: number,
      direction: 'next' | 'prev',
      skipSound = false
    ) => {
      clearTimers();
      isAnimatingRef.current = true;

      if (!skipSound) {
        playPageTurnSound({ isCover: leafIdx === 0, direction });
      }

      const fullDuration = leafIdx === 0 ? COVER_TURN_DURATION : PAPER_TURN_DURATION;
      const distance = Math.abs(toOpenProgress - fromOpenProgress);
      const duration = Math.max(160, Math.round(fullDuration * distance));
      const startTime = performance.now();

      // Single React render to mount the active turning leaf (zero setState inside rAF!)
      setActiveTurn({
        leafIdx,
        direction,
        targetSpread,
        initialProgress: fromOpenProgress,
      });

      const step = (now: number) => {
        const rawT = Math.min(1, (now - startTime) / duration);
        const eased = easeInOutCubic(rawT);
        const currentProgress =
          fromOpenProgress + (toOpenProgress - fromOpenProgress) * eased;

        applyTurnFrame(leafIdx, currentProgress);

        if (rawT < 1) {
          rafRef.current = window.requestAnimationFrame(step);
        } else {
          rafRef.current = null;
          isAnimatingRef.current = false;
          resetTurnStyles();
          setSpread(targetSpread);
          setActiveTurn(null);
        }
      };

      rafRef.current = window.requestAnimationFrame(step);
    },
    [applyTurnFrame, clearTimers, resetTurnStyles]
  );

  const goToSpread = useCallback(
    (target: number) => {
      const clamped = Math.max(0, Math.min(MAX_SPREAD, target));
      if (clamped === spread || isAnimatingRef.current) return;

      const direction: 'next' | 'prev' = clamped > spread ? 'next' : 'prev';
      const isMobileViewport = typeof window !== 'undefined' && window.innerWidth < 768;

      if (prefersReducedMotion || isMobileViewport) {
        playPageTurnSound({ isCover: spread === 0 || clamped === 0, direction });
        setSpread(clamped);
        return;
      }

      const leafIdx = direction === 'next' ? spread : spread - 1;
      const fromP = direction === 'next' ? 0 : 1;
      const toP = direction === 'next' ? 1 : 0;

      animateTurn(leafIdx, fromP, toP, clamped, direction);
    },
    [animateTurn, prefersReducedMotion, spread]
  );

  const handlePrev = useCallback(() => goToSpread(spread - 1), [goToSpread, spread]);
  const handleNext = useCallback(() => goToSpread(spread + 1), [goToSpread, spread]);
  const jumpToProject = useCallback((projectIdx: number) => goToSpread(projectIdx + 2), [goToSpread]);

  const scrollToTopOfFolio = useCallback(() => {
    const el = sectionRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    if (rect.top < 0) {
      const targetY = Math.max(0, el.getBoundingClientRect().top + window.scrollY - 68);
      window.scrollTo({ top: targetY, behavior: 'smooth' });
    }
  }, []);

  const handleFacePointerDown = useCallback(
    (
      e: React.PointerEvent<HTMLDivElement>,
      leafIdx: number,
      side: 'front' | 'back'
    ) => {
      if (e.button !== 0 || prefersReducedMotion || isAnimatingRef.current) return;
      const target = e.target as HTMLElement | null;
      if (target?.closest('button, a, input, textarea, [data-no-drag]')) return;

      const isDraggable =
        (side === 'front' && leafIdx === spread && spread < MAX_SPREAD) ||
        (side === 'back' && leafIdx === spread - 1 && spread > 0);
      if (!isDraggable) return;

      const rigWidth = rigRef.current?.getBoundingClientRect().width || 900;
      const direction: 'next' | 'prev' = side === 'front' ? 'next' : 'prev';

      dragRef.current = {
        pointerId: e.pointerId,
        leafIdx,
        direction,
        startX: e.clientX,
        lastX: e.clientX,
        lastTime: performance.now(),
        velocity: 0,
        width: Math.max(240, rigWidth * 0.45),
        moved: false,
        turnStarted: false,
      };
      e.currentTarget.setPointerCapture(e.pointerId);
    },
    [prefersReducedMotion, spread]
  );

  const handleFacePointerMove = useCallback(
    (e: React.PointerEvent<HTMLDivElement>) => {
      const drag = dragRef.current;
      if (!drag || drag.pointerId !== e.pointerId) return;

      const dx = e.clientX - drag.startX;
      if (!drag.moved && Math.abs(dx) < 8) return;

      const raw = drag.direction === 'next' ? -dx / drag.width : dx / drag.width;
      const progress = Math.max(0, Math.min(1, raw));
      const openProgress = drag.direction === 'next' ? progress : 1 - progress;
      const targetSpread = drag.direction === 'next' ? spread + 1 : spread - 1;

      if (!drag.turnStarted) {
        drag.turnStarted = true;
        drag.moved = true;
        playPageTurnSound({
          isCover: drag.leafIdx === 0,
          direction: drag.direction,
          volume: 0.75,
        });
        // Mount turning leaf ONCE when drag threshold is crossed
        setActiveTurn({
          leafIdx: drag.leafIdx,
          direction: drag.direction,
          targetSpread,
          initialProgress: openProgress,
        });
      }

      const now = performance.now();
      const dt = Math.max(1, now - drag.lastTime);
      drag.velocity = (e.clientX - drag.lastX) / dt;
      drag.lastX = e.clientX;
      drag.lastTime = now;

      // Mutate DOM refs directly — zero React re-renders during pointer drag!
      applyTurnFrame(drag.leafIdx, openProgress);
    },
    [applyTurnFrame, spread]
  );

  const finishDrag = useCallback(
    (e: React.PointerEvent<HTMLDivElement>, cancelled = false) => {
      const drag = dragRef.current;
      if (!drag || drag.pointerId !== e.pointerId) return;

      try {
        if (e.currentTarget.hasPointerCapture(e.pointerId)) {
          e.currentTarget.releasePointerCapture(e.pointerId);
        }
      } catch {
        // Ignore capture release errors
      }

      const dx = e.clientX - drag.startX;
      const raw = drag.direction === 'next' ? -dx / drag.width : dx / drag.width;
      const progress = Math.max(0, Math.min(1, raw));
      const openProgress = drag.direction === 'next' ? progress : 1 - progress;
      const fastFlick =
        drag.direction === 'next' ? drag.velocity < -0.45 : drag.velocity > 0.45;
      const shouldCommit = !cancelled && drag.moved && (progress >= 0.22 || fastFlick);

      const moved = drag.moved;
      const leafIdx = drag.leafIdx;
      const direction = drag.direction;
      dragRef.current = null;

      if (moved) {
        suppressClickRef.current = true;
        window.setTimeout(() => {
          suppressClickRef.current = false;
        }, 60);

        if (shouldCommit) {
          const targetSpread = direction === 'next' ? spread + 1 : spread - 1;
          const endOpenP = direction === 'next' ? 1 : 0;
          animateTurn(leafIdx, openProgress, endOpenP, targetSpread, direction, true);
        } else {
          const restOpenP = direction === 'next' ? 0 : 1;
          animateTurn(leafIdx, openProgress, restOpenP, spread, direction, true);
        }
      }
    },
    [animateTurn, spread]
  );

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

  const isOpen = spread > 0 || activeTurn?.leafIdx === 0;
  const leftStackWidth = Math.round(5 + (Math.max(0, spread - 1) / MAX_SPREAD) * 11);
  const rightStackWidth = Math.round(5 + (Math.max(0, MAX_SPREAD - spread) / MAX_SPREAD) * 11);

  // Memoize all 12 leaves so stationary pages are never recreated during turns
  const leafContents = useMemo<Array<{ frontContent: ReactNode; backContent: ReactNode }>>(
    () =>
      Array.from({ length: TOTAL_LEAVES }, (_, leafIdx) => {
        if (leafIdx === 0) {
          return {
            frontContent: <HardcoverFrontFace onOpen={() => goToSpread(1)} />,
            backContent: <LeftFrontispiece />,
          };
        }
        if (leafIdx === 1) {
          return {
            frontContent: <RightTableOfContents onSelectProject={jumpToProject} />,
            backContent: <ProjectLeftPage project={FOLIO_PROJECTS[0]} index={0} />,
          };
        }
        if (leafIdx <= TOTAL_PROJECTS) {
          return {
            frontContent: (
              <ProjectRightPage
                project={FOLIO_PROJECTS[leafIdx - 2]}
                index={leafIdx - 2}
              />
            ),
            backContent: (
              <ProjectLeftPage
                project={FOLIO_PROJECTS[leafIdx - 1]}
                index={leafIdx - 1}
              />
            ),
          };
        }
        return {
          frontContent: (
            <ProjectRightPage
              project={FOLIO_PROJECTS[TOTAL_PROJECTS - 1]}
              index={TOTAL_PROJECTS - 1}
            />
          ),
          backContent: <ClosingColophonLeft />,
        };
      }),
    [goToSpread, jumpToProject]
  );

  const getLeafZIndex = (leafIdx: number) => {
    if (activeTurn?.leafIdx === leafIdx) return 65;
    if (leafIdx < spread) return 10 + leafIdx;
    return 10 + (TOTAL_LEAVES - leafIdx);
  };

  return (
    <section
      ref={sectionRef}
      id="folio"
      aria-labelledby="folio-heading"
      className="dk-folio-shell relative overflow-x-clip px-[4%] pt-[74px] pb-20 md:pt-[88px] md:pb-14 md:flex md:min-h-[100svh] md:flex-col md:justify-center text-[#E9E0D0]"
      style={{
        borderTop: '1px solid rgba(185, 154, 91, 0.16)',
        borderBottom: '1px solid rgba(185, 154, 91, 0.16)',
      }}
    >
      {/* Layered 5-Stage Architectural Environment: Panelling + Walnut Desk + Spotlight */}
      <div className="dk-env-wall" aria-hidden="true" />
      <div className="dk-env-walnut" aria-hidden="true" />
      <div className="dk-env-spotlight" aria-hidden="true" />

      <div className="relative z-10 mx-auto w-full max-w-[1200px]">
        {/* Restrained Architectural Publication Title & Sound Toggle */}
        <header className="relative mx-auto mb-3 sm:mb-4 max-w-[600px] text-center">
          <h2
            id="folio-heading"
            className="text-[26px] sm:text-[32px] lg:text-[38px] font-normal leading-[1.08] text-[#F1E9DA]"
            style={{ fontFamily: "'Cormorant Garamond', Georgia, serif" }}
          >
            Engineering <em className="text-[#D7BD83]">Folio</em>
          </h2>
          <button
            type="button"
            onClick={handleToggleMute}
            aria-label={isMuted ? 'Unmute page-turn sound' : 'Mute page-turn sound'}
            title={isMuted ? 'Unmute page-turn sound' : 'Mute page-turn sound'}
            className="mt-1.5 inline-flex items-center gap-1.5 text-[9.5px] uppercase tracking-[0.2em] text-[#A49B8C] hover:text-[#D7BD83] transition-colors cursor-pointer"
            style={{ fontFamily: "'IBM Plex Mono', monospace" }}
          >
            <svg
              className="h-3.5 w-3.5"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.6"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" />
              {isMuted ? (
                <>
                  <line x1="23" y1="9" x2="17" y2="15" />
                  <line x1="17" y1="9" x2="23" y2="15" />
                </>
              ) : (
                <>
                  <path d="M15.54 8.46a5 5 0 0 1 0 7.07" />
                  <path d="M19.07 4.93a10 10 0 0 1 0 14.14" />
                </>
              )}
            </svg>
            <span>{isMuted ? 'Sound Off' : 'Sound On'}</span>
          </button>
        </header>

        {/* ── DESKTOP & TABLET: TRUE CSS 3D PHYSICAL HARDCOVER BOOK (≥ 768px) ── */}
        <div className="hidden md:block dk-book-stage py-2">
          <div
            ref={rigRef}
            className={`dk-book-rig ${isOpen ? 'is-open' : 'is-closed'}`}
          >
            {/* Grounded display plinth on walnut desk & studio occlusion shadows */}
            <div className="dk-display-plinth" aria-hidden="true" />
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

            {/* Real-time soft cast shadows onto stationary pages beneath the turning leaf (opacity mutated via refs) */}
            <div
              ref={leftShadowRef}
              aria-hidden="true"
              className="dk-cast-shadow dk-cast-shadow-left"
              style={{ opacity: 0, transition: 'none' }}
            />
            <div
              ref={rightShadowRef}
              aria-hidden="true"
              className="dk-cast-shadow dk-cast-shadow-right"
              style={{ opacity: 0, transition: 'none' }}
            />

            {/* Physical Rotating Leaves (0..11) */}
            {Array.from({ length: TOTAL_LEAVES }).map((_, leafIdx) => {
              const isCover = leafIdx === 0;
              const isActiveTurn = activeTurn?.leafIdx === leafIdx;
              const isCurledPaper = isActiveTurn && !isCover;
              const isTurned = leafIdx < spread;
              const zIndex = getLeafZIndex(leafIdx);
              const { frontContent, backContent } = leafContents[leafIdx];

              const isFrontDraggable = leafIdx === spread && spread < MAX_SPREAD;
              const isBackDraggable = leafIdx === spread - 1 && spread > 0;

              return (
                <div
                  key={leafIdx}
                  ref={isCover ? coverLeafRef : undefined}
                  className={`dk-leaf ${isCover ? 'is-cover' : ''} ${isTurned ? 'is-turned' : ''} ${isActiveTurn ? 'is-active-turn' : ''} ${isActiveTurn && isCover ? 'is-dragging' : ''} ${isCurledPaper ? 'is-hidden-for-curl' : ''}`}
                  style={{ zIndex }}
                >
                  <div
                    className={`dk-face dk-face-front ${isFrontDraggable ? 'is-draggable' : ''}`}
                    onDragStart={(e) => e.preventDefault()}
                    onPointerDown={(e) => handleFacePointerDown(e, leafIdx, 'front')}
                    onPointerMove={handleFacePointerMove}
                    onPointerUp={(e) => finishDrag(e, false)}
                    onPointerCancel={(e) => finishDrag(e, true)}
                    onClick={() => {
                      if (suppressClickRef.current) return;
                      if (isCover) {
                        goToSpread(1);
                      } else {
                        handleNext();
                      }
                    }}
                  >
                    {frontContent}
                  </div>
                  <div
                    className={`dk-face dk-face-back ${isBackDraggable ? 'is-draggable' : ''}`}
                    onDragStart={(e) => e.preventDefault()}
                    onPointerDown={(e) => handleFacePointerDown(e, leafIdx, 'back')}
                    onPointerMove={handleFacePointerMove}
                    onPointerUp={(e) => finishDrag(e, false)}
                    onPointerCancel={(e) => finishDrag(e, true)}
                    onClick={() => {
                      if (suppressClickRef.current) return;
                      if (spread > 0) handlePrev();
                    }}
                  >
                    {backContent}
                  </div>
                </div>
              );
            })}

            {/* Genuine Multi-Strip Curved 3D Paper Leaf Overlay during Active Turn (zero React rerenders per frame) */}
            {activeTurn && activeTurn.leafIdx > 0 && (
              <CurvedTurningLeaf
                segmentCount={segmentCount}
                frontContent={leafContents[activeTurn.leafIdx].frontContent}
                backContent={leafContents[activeTurn.leafIdx].backContent}
                domRefs={curlDomRefs}
                initialProgress={activeTurn.initialProgress}
              />
            )}
          </div>
        </div>

        {/* ── MOBILE: DEDICATED PORTRAIT READING EXPERIENCE (< 768px) ── */}
        <MobileFolio
          spread={spread}
          maxSpread={MAX_SPREAD}
          tab={mobileTab}
          onChangeTab={setMobileTab}
          onGoToSpread={goToSpread}
          onPrev={handlePrev}
          onNext={handleNext}
          onOpenBook={() => {
            setMobileTab('contents');
            goToSpread(1);
          }}
          onSelectProject={jumpToProject}
          onScrollToTopOfFolio={scrollToTopOfFolio}
        />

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
