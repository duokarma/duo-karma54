import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { useReducedMotion } from 'framer-motion';
import {
  FOLIO_PROJECTS,
  type FolioProject,
} from '@/components/landing/magazine/folio-projects';
import { ArchivalPlate } from './ArchivalPlate';
import { StampedMonogram } from './StampedMonogram';
import { MobileFolio, type MobileSpreadTab } from './MobileFolio';
import { playPageTurnSound } from './pageTurnSound';
import './folio.css';

const TOTAL_PROJECTS = FOLIO_PROJECTS.length; // 10
const TOTAL_LEAVES = TOTAL_PROJECTS + 2; // 12 physical leaves
const MAX_SPREAD = TOTAL_LEAVES; // 12 = Closing colophon spread

/* ── Three-Part Editorial Typography:
 * Serif  — Cormorant Garamond (display headings, titles, captions)
 * Sans   — Inter (descriptions, prose, capabilities, industry labels)
 * Mono   — IBM Plex Mono (strictly plate/page numbers, year, short codes)
 * ── */

function LeftFrontispiece() {
  return (
    <div className="dk-paper dk-paper-left dk-page-scale dk-page-corner-hint flex h-full w-full flex-col justify-between p-[clamp(22px,5cqh,46px)] select-text">
      {/* Top Publication Masthead */}
      <div className="flex items-baseline justify-between border-b border-[#2A2118]/20 pb-[clamp(6px,1.2cqh,10px)]">
        <span
          className="text-[clamp(10px,1.7cqh,12px)] text-[#6C5435]"
          style={{ fontFamily: "'IBM Plex Mono', monospace", letterSpacing: '0.14em' }}
        >
          Volume I
        </span>
        <span
          className="text-[clamp(10.5px,1.75cqh,12.5px)] text-[#5C4A36]"
          style={{ fontFamily: "'Inter', sans-serif" }}
        >
          Gandhinagar, India
        </span>
      </div>

      {/* Main Title Page Centerpiece — Deliberate vertical proportion */}
      <div className="flex flex-1 flex-col items-center justify-center py-[clamp(10px,2.5cqh,24px)] text-center">
        <div className="mb-[clamp(12px,3.2cqh,26px)] border border-[#92774D]/45 bg-[#F6EFE2]/65 px-[clamp(14px,2.8cqw,22px)] py-[clamp(12px,2.6cqh,18px)]">
          <StampedMonogram
            variant="ink"
            className="h-[clamp(38px,9.2cqh,66px)] w-auto"
          />
        </div>

        <div
          className="text-[clamp(10.5px,1.8cqh,12.5px)] font-medium uppercase tracking-[0.2em] text-[#7D6239]"
          style={{ fontFamily: "'Inter', sans-serif" }}
        >
          DuoKarma Studio
        </div>

        <h3
          className="mt-[clamp(6px,1.4cqh,12px)] text-[clamp(30px,6.8cqh,52px)] font-medium leading-[1.03] tracking-[0.005em] text-[#1E1610]"
          style={{ fontFamily: "'Cormorant Garamond', Georgia, serif" }}
        >
          Engineering
          <br />
          <em className="font-normal text-[#7B5E32]">Folio</em>
        </h3>

        <div className="my-[clamp(10px,2.8cqh,22px)] h-px w-[clamp(56px,14cqw,96px)] bg-[#92774D]/60" />

        <p
          className="max-w-[350px] text-[clamp(11.5px,2.25cqh,15px)] leading-[1.64] text-[#352A1F]"
          style={{ fontFamily: "'Inter', sans-serif" }}
        >
          A selected archival record of custom software, operational platforms, web applications, and business automation engineered for real organizations.
        </p>

        {/* Grounded Attribution & Edition Block */}
        <div className="mt-[clamp(14px,3.8cqh,32px)] w-full max-w-[310px] border-t border-[#2A2118]/14 pt-[clamp(10px,2.2cqh,18px)] space-y-1.5">
          <div
            className="text-[clamp(11px,2.1cqh,13.5px)] text-[#3F3124]"
            style={{ fontFamily: "'Inter', sans-serif" }}
          >
            <span
              className="italic text-[#7D6239]"
              style={{ fontFamily: "'Cormorant Garamond', Georgia, serif", fontSize: '1.12em' }}
            >
              Co-Founders —{' '}
            </span>
            Moiz Dheela &amp; Hatim Suttar
          </div>
          <div
            className="text-[clamp(10px,1.7cqh,11.5px)] text-[#6C5840]"
            style={{ fontFamily: "'IBM Plex Mono', monospace", letterSpacing: '0.12em' }}
          >
            First Edition · 2026
          </div>
        </div>
      </div>

      {/* Bottom Folio Footer */}
      <div className="flex items-center justify-between border-t border-[#2A2118]/15 pt-[clamp(6px,1.2cqh,10px)]">
        <span
          className="text-[clamp(9.5px,1.55cqh,11px)] text-[#7A6240]"
          style={{ fontFamily: "'Inter', sans-serif" }}
        >
          Software Engineering &amp; Systems
        </span>
        <span
          className="text-[clamp(10px,1.7cqh,11.5px)] text-[#6A5740]"
          style={{ fontFamily: "'IBM Plex Mono', monospace" }}
        >
          i
        </span>
      </div>
    </div>
  );
}

function RightTableOfContents({ onSelectProject }: { onSelectProject: (projectIdx: number) => void }) {
  return (
    <div className="dk-paper dk-paper-right dk-page-scale dk-page-corner-hint flex h-full w-full flex-col justify-between p-[clamp(22px,5cqh,46px)] select-text">
      <div className="flex min-h-0 flex-1 flex-col">
        <div className="flex items-baseline justify-between border-b border-[#2A2118]/20 pb-[clamp(6px,1.2cqh,10px)]">
          <span
            className="text-[clamp(10px,1.7cqh,12px)] uppercase text-[#6C5435]"
            style={{ fontFamily: "'Inter', sans-serif", letterSpacing: '0.14em' }}
          >
            Index of Works
          </span>
          <span
            className="text-[clamp(10px,1.7cqh,12px)] text-[#6C5435]"
            style={{ fontFamily: "'IBM Plex Mono', monospace" }}
          >
            2026
          </span>
        </div>

        <h3
          className="mt-[clamp(10px,2.4cqh,20px)] mb-[clamp(8px,2cqh,16px)] text-[clamp(24px,4.9cqh,38px)] font-medium leading-none tracking-[0.005em] text-[#1E1610]"
          style={{ fontFamily: "'Cormorant Garamond', Georgia, serif" }}
        >
          Contents
        </h3>

        {/* Evenly paced 10-project vertical editorial index utilizing full page height */}
        <ol className="flex flex-1 flex-col justify-between py-[clamp(2px,0.8cqh,6px)]">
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
                  className="group flex w-full items-baseline gap-2.5 py-[clamp(2px,0.45cqh,4px)] text-left transition-colors hover:text-[#7B5E32] cursor-pointer"
                >
                  <span
                    className="w-5 shrink-0 text-[clamp(9.5px,1.7cqh,11.5px)] tabular-nums text-[#8A7047]"
                    style={{ fontFamily: "'IBM Plex Mono', monospace" }}
                  >
                    {project.number}
                  </span>

                  <div className="flex min-w-0 flex-1 items-baseline gap-2">
                    <span
                      className="shrink-0 text-[clamp(14px,2.75cqh,20px)] font-medium leading-tight text-[#1E1610] group-hover:text-[#7B5E32]"
                      style={{ fontFamily: "'Cormorant Garamond', Georgia, serif" }}
                    >
                      {project.name}
                    </span>
                    <span
                      className="hidden lg:inline shrink truncate text-[clamp(9.5px,1.65cqh,12px)] text-[#6C5B47]"
                      style={{ fontFamily: "'Inter', sans-serif" }}
                    >
                      {project.sector}
                    </span>
                    <span
                      aria-hidden="true"
                      className="mx-1 flex-1 -translate-y-[3px] border-b border-dotted border-[#2A2118]/28"
                    />
                  </div>

                  <span
                    className="shrink-0 text-[clamp(10px,1.75cqh,12px)] tabular-nums text-[#5C4B38] group-hover:text-[#1E1610]"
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

      <div className="flex items-center justify-between border-t border-[#2A2118]/15 pt-[clamp(6px,1.2cqh,10px)]">
        <span
          className="text-[clamp(9.5px,1.55cqh,11px)] text-[#7A6240]"
          style={{ fontFamily: "'Inter', sans-serif" }}
        >
          DuoKarma Engineering Archive
        </span>
        <span
          className="text-[clamp(10px,1.7cqh,11.5px)] text-[#6A5740]"
          style={{ fontFamily: "'IBM Plex Mono', monospace" }}
        >
          ii
        </span>
      </div>
    </div>
  );
}

function ProjectLeftPage({ project, index }: { project: FolioProject; index: number }) {
  const pageNum = String(index * 2 + 1).padStart(2, '0');
  const romans = ['i', 'ii', 'iii', 'iv'];

  return (
    <div className="dk-paper dk-paper-left dk-page-scale dk-page-corner-hint flex h-full w-full flex-col justify-between p-[clamp(20px,4.5cqh,42px)] select-text">
      <div className="flex min-h-0 flex-1 flex-col overflow-hidden">
        {/* Running Head */}
        <div className="flex items-baseline justify-between gap-2 border-b border-[#2A2118]/20 pb-[clamp(4px,1cqh,8px)]">
          <span
            className="text-[clamp(9.5px,1.6cqh,11px)] uppercase tracking-[0.12em] text-[#6C5435]"
            style={{ fontFamily: "'IBM Plex Mono', monospace" }}
          >
            Project {project.number}
          </span>
          <span
            className="truncate text-[clamp(9.5px,1.6cqh,11.5px)] text-[#5F4F3D]"
            style={{ fontFamily: "'Inter', sans-serif" }}
          >
            {project.status}
          </span>
        </div>

        {/* Evenly distributed vertical editorial column — zero bottom void */}
        <div className="flex flex-1 flex-col justify-between py-[clamp(8px,2.2cqh,20px)]">
          <div>
            {/* Category & Display Serif Title */}
            <div
              className="text-[clamp(10px,1.7cqh,12px)] font-medium text-[#7B5E32]"
              style={{ fontFamily: "'Inter', sans-serif" }}
            >
              {project.category}
            </div>
            <h3
              className="mt-[clamp(2px,0.5cqh,5px)] text-[clamp(24px,5.2cqh,42px)] font-semibold leading-[1.03] tracking-[-0.015em] text-[#1A130D]"
              style={{ fontFamily: "'Cormorant Garamond', Georgia, serif" }}
            >
              {project.name}
            </h3>

            <div className="mt-[clamp(6px,1.3cqh,11px)] h-px w-12 bg-[#92774D]" />

            {/* Overview — Crisp readable sans-serif */}
            <p
              className="mt-[clamp(7px,1.8cqh,15px)] text-[clamp(10.5px,2.15cqh,14.5px)] leading-[1.52] text-[#241C14]"
              style={{ fontFamily: "'Inter', sans-serif" }}
            >
              {project.overview}
            </p>
          </div>

          {/* Requirement & Approach */}
          <div className="space-y-[clamp(5px,1.2cqh,11px)] border-l border-[#92774D]/65 pl-3.5">
            <p
              className="text-[clamp(10px,2cqh,13.5px)] leading-[1.48] text-[#2D2319]"
              style={{ fontFamily: "'Inter', sans-serif" }}
            >
              <span
                className="italic font-medium text-[#765A30]"
                style={{ fontFamily: "'Cormorant Garamond', Georgia, serif", fontSize: '1.14em' }}
              >
                Requirement:{' '}
              </span>
              {project.challenge}
            </p>
            <p
              className="text-[clamp(10px,2cqh,13.5px)] leading-[1.48] text-[#2D2319]"
              style={{ fontFamily: "'Inter', sans-serif" }}
            >
              <span
                className="italic font-medium text-[#765A30]"
                style={{ fontFamily: "'Cormorant Garamond', Georgia, serif", fontSize: '1.14em' }}
              >
                Approach:{' '}
              </span>
              {project.engineered}
            </p>
          </div>

          {/* Key Capabilities */}
          <div>
            <div
              className="mb-[clamp(3px,0.85cqh,7px)] text-[clamp(9.5px,1.55cqh,11px)] font-medium uppercase tracking-[0.14em] text-[#6C5435]"
              style={{ fontFamily: "'Inter', sans-serif" }}
            >
              Key Capabilities
            </div>
            <ul className="space-y-[clamp(2.5px,0.75cqh,6px)]">
              {project.features.slice(0, 4).map((feat, idx) => (
                <li
                  key={feat}
                  className="flex items-start gap-2 text-[clamp(10px,1.95cqh,13.5px)] leading-[1.4] text-[#221A12]"
                  style={{ fontFamily: "'Inter', sans-serif" }}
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

          {/* Verified Technology Metadata */}
          <div className="border-t border-[#2A2118]/15 pt-[clamp(5px,1.1cqh,9px)] text-[clamp(9.5px,1.65cqh,11.5px)] leading-[1.42] text-[#4C3E2F]">
            <span
              className="mr-2 text-[clamp(9px,1.5cqh,10.5px)] font-medium uppercase tracking-[0.12em] text-[#7D6239]"
              style={{ fontFamily: "'Inter', sans-serif" }}
            >
              Technology
            </span>
            <span style={{ fontFamily: "'IBM Plex Mono', monospace" }}>
              {project.stack.join(' · ')}
            </span>
          </div>
        </div>
      </div>

      {/* Bottom Printed Folio */}
      <div className="mt-[clamp(4px,0.9cqh,8px)] flex items-center justify-between border-t border-[#2A2118]/15 pt-[clamp(4px,0.9cqh,8px)]">
        <span
          className="text-[clamp(9.5px,1.65cqh,11px)] tabular-nums text-[#6A5740]"
          style={{ fontFamily: "'IBM Plex Mono', monospace" }}
        >
          {pageNum}
        </span>
        <span
          className="ml-2 truncate text-[clamp(9.5px,1.6cqh,11.5px)] text-[#6C5B47]"
          style={{ fontFamily: "'Inter', sans-serif" }}
        >
          {project.sector}
        </span>
      </div>
    </div>
  );
}

function ProjectRightPage({ project, index }: { project: FolioProject; index: number }) {
  const pageNum = String(index * 2 + 2).padStart(2, '0');
  const hasMultiple = project.screenshots.length >= 2;

  return (
    <div className="dk-paper dk-paper-right dk-page-scale dk-page-corner-hint flex h-full w-full flex-col justify-between p-[clamp(18px,4.4cqh,42px)] select-text">
      <div className="flex min-h-0 flex-1 flex-col">
        {/* Running Head */}
        <div className="flex items-baseline justify-between gap-2 border-b border-[#2A2118]/20 pb-[clamp(4px,1cqh,8px)]">
          <span
            className="text-[clamp(9.5px,1.6cqh,11px)] uppercase tracking-[0.12em] text-[#6C5435]"
            style={{ fontFamily: "'IBM Plex Mono', monospace" }}
          >
            Plate {project.number}
          </span>
          <span
            className="truncate text-[clamp(9.5px,1.6cqh,11.5px)] text-[#5F4F3D]"
            style={{ fontFamily: "'Inter', sans-serif" }}
          >
            {project.name}
          </span>
        </div>

        {/* Printed Photographic Plate Composition (Non-zooming, strict aspect ratio) */}
        <div className="my-auto py-[clamp(6px,1.8cqh,16px)]">
          {project.screenshots.length === 0 ? (
            <>
              <ArchivalPlate project={project} />
              <p
                className="mt-[clamp(6px,1.4cqh,11px)] text-[clamp(10.5px,1.9cqh,12.5px)] italic text-[#46392B]"
                style={{ fontFamily: "'Cormorant Garamond', Georgia, serif" }}
              >
                Fig. {project.number} — System plate summarizing {project.name} ({project.platform}).
              </p>
            </>
          ) : hasMultiple ? (
            <div className="space-y-[clamp(8px,2cqh,16px)]">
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
                      className="block h-auto w-auto max-w-full max-h-[clamp(112px,28.5cqh,212px)]"
                    />
                  </div>
                  <figcaption
                    className="mt-[clamp(3px,0.75cqh,6px)] text-[clamp(10px,1.75cqh,12px)] italic text-[#4C3E2F]"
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
                  className="block h-auto w-auto max-w-full max-h-[clamp(215px,56cqh,440px)]"
                />
              </div>
              <figcaption className="mt-[clamp(7px,1.8cqh,13px)] flex items-baseline justify-between gap-3">
                <span
                  className="text-[clamp(10.5px,1.95cqh,13px)] italic text-[#423527]"
                  style={{ fontFamily: "'Cormorant Garamond', Georgia, serif" }}
                >
                  Fig. {project.number} — {project.name}, {project.category}.
                </span>
                <span
                  className="shrink-0 text-[clamp(9.5px,1.55cqh,11px)] text-[#765D3B]"
                  style={{ fontFamily: "'Inter', sans-serif" }}
                >
                  {project.status}
                </span>
              </figcaption>
            </figure>
          )}

          {/* Optional authentic external/showcase link where publicly hosted */}
          {(project.liveUrl || project.demoUrl) && (
            <div className="mt-[clamp(6px,1.3cqh,12px)] flex justify-end">
              {project.liveUrl ? (
                <a
                  href={project.liveUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={(e) => e.stopPropagation()}
                  className="border-b border-[#92774D]/55 pb-0.5 text-[clamp(9.5px,1.6cqh,11.5px)] font-medium text-[#6A502C] hover:text-[#1E1610] transition-colors"
                  style={{ fontFamily: "'Inter', sans-serif" }}
                >
                  Visit Live Website ↗
                </a>
              ) : (
                <Link
                  to={project.demoUrl!}
                  onClick={(e) => e.stopPropagation()}
                  className="border-b border-[#92774D]/55 pb-0.5 text-[clamp(9.5px,1.6cqh,11.5px)] font-medium text-[#6A502C] hover:text-[#1E1610] transition-colors"
                  style={{ fontFamily: "'Inter', sans-serif" }}
                >
                  Open Interactive Showcase ↗
                </Link>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Bottom Printed Folio */}
      <div className="mt-[clamp(4px,0.9cqh,8px)] flex items-center justify-between border-t border-[#2A2118]/15 pt-[clamp(4px,0.9cqh,8px)]">
        <span
          className="mr-2 truncate text-[clamp(9.5px,1.6cqh,11.5px)] text-[#6C5B47]"
          style={{ fontFamily: "'Inter', sans-serif" }}
        >
          {project.platform}
        </span>
        <span
          className="text-[clamp(9.5px,1.65cqh,11px)] tabular-nums text-[#6A5740]"
          style={{ fontFamily: "'IBM Plex Mono', monospace" }}
        >
          {pageNum}
        </span>
      </div>
    </div>
  );
}

function ClosingColophonLeft() {
  return (
    <div className="dk-paper dk-paper-left dk-page-scale dk-page-corner-hint flex h-full w-full flex-col justify-between p-[clamp(22px,5cqh,46px)] select-text">
      <div className="flex items-baseline justify-between border-b border-[#2A2118]/20 pb-[clamp(6px,1.2cqh,10px)]">
        <span
          className="text-[clamp(10px,1.7cqh,12px)] uppercase tracking-[0.14em] text-[#6C5435]"
          style={{ fontFamily: "'Inter', sans-serif" }}
        >
          Colophon
        </span>
        <span
          className="text-[clamp(10px,1.7cqh,12px)] text-[#6C5435]"
          style={{ fontFamily: "'IBM Plex Mono', monospace" }}
        >
          Vol. I
        </span>
      </div>

      <div className="my-auto text-center">
        <div
          className="text-[clamp(10px,1.7cqh,11.5px)] uppercase tracking-[0.2em] text-[#8A7047]"
          style={{ fontFamily: "'Inter', sans-serif" }}
        >
          End of Volume I
        </div>
        <h3
          className="mt-[clamp(8px,2cqh,16px)] text-[clamp(26px,5.4cqh,42px)] font-medium leading-[1.12] text-[#1E1610]"
          style={{ fontFamily: "'Cormorant Garamond', Georgia, serif" }}
        >
          The next chapter is
          <br />
          <em className="text-[#7B5E32]">being engineered.</em>
        </h3>
        <div className="mx-auto my-[clamp(12px,2.8cqh,22px)] h-px w-16 bg-[#92774D]/70" />
        <p
          className="mx-auto max-w-[330px] text-[clamp(11.5px,2.2cqh,14.5px)] leading-[1.68] text-[#352A1F]"
          style={{ fontFamily: "'Inter', sans-serif" }}
        >
          Every system presented in this volume was engineered directly by co-founders Moiz Dheela and Hatim Suttar for real operating businesses.
        </p>
      </div>

      <div className="flex items-center justify-between border-t border-[#2A2118]/15 pt-[clamp(6px,1.2cqh,10px)]">
        <span
          className="text-[clamp(9.5px,1.55cqh,11px)] text-[#7A6240]"
          style={{ fontFamily: "'Inter', sans-serif" }}
        >
          DuoKarma Studio
        </span>
        <span
          className="text-[clamp(10px,1.7cqh,11.5px)] tabular-nums text-[#6A5740]"
          style={{ fontFamily: "'IBM Plex Mono', monospace" }}
        >
          {String(TOTAL_PROJECTS * 2 + 1).padStart(2, '0')}
        </span>
      </div>
    </div>
  );
}

function InsideBackEndpaper() {
  return (
    <div className="dk-endpaper dk-page-scale flex h-full w-full flex-col items-center justify-center p-[clamp(22px,5cqh,40px)] text-center">
      <div className="max-w-[360px] border border-[#B99A5B]/30 px-[clamp(22px,5cqh,38px)] py-[clamp(24px,6cqh,48px)]">
        <div
          className="text-[clamp(10px,1.7cqh,12px)] uppercase tracking-[0.26em] text-[#D7BD83]"
          style={{ fontFamily: "'Inter', sans-serif" }}
        >
          DuoKarma
        </div>
        <div
          className="mt-[clamp(8px,2cqh,14px)] text-[clamp(22px,4.4cqh,32px)] italic text-[#F0E8DA]"
          style={{ fontFamily: "'Cormorant Garamond', Georgia, serif" }}
        >
          Your Vision, Engineered.
        </div>
        <div className="mx-auto my-[clamp(12px,2.8cqh,22px)] h-px w-14 bg-[#92774D]/60" />
        <div
          className="space-y-1.5 text-[clamp(10.5px,1.8cqh,12.5px)] text-[#B8AE9E]"
          style={{ fontFamily: "'Inter', sans-serif" }}
        >
          <div>Gandhinagar, Gujarat, India</div>
          <div>Moiz Dheela · Hatim Suttar</div>
          <div
            className="pt-1 text-[clamp(9.5px,1.6cqh,11px)] text-[#D7BD83]/85"
            style={{ fontFamily: "'IBM Plex Mono', monospace" }}
          >
            First Edition · 2026
          </div>
        </div>
      </div>
    </div>
  );
}

function HardcoverFrontFace({ onOpen }: { onOpen: () => void }) {
  return (
    <div
      className="dk-leather-cover dk-page-scale flex h-full w-full flex-col items-center justify-between p-[clamp(24px,6cqh,56px)] text-center cursor-pointer"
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
      <div className="dk-cover-deboss-frame" aria-hidden="true" />

      {/* Top Edition Stamping */}
      <div
        className="relative z-10 pl-[5%] text-[clamp(9px,1.6cqh,11px)] uppercase tracking-[0.26em] text-[#D7BE88]/90"
        style={{ fontFamily: "'IBM Plex Mono', monospace" }}
      >
        Volume I · 2026
      </div>

      {/* Center Debossed Plaque, Foil-Pressed Brand Title & Subtitle */}
      <div className="relative z-10 flex flex-col items-center pl-[5%]">
        <div className="dk-cover-emblem-well mb-[clamp(16px,4cqh,30px)]">
          <StampedMonogram
            variant="foil"
            className="h-[clamp(42px,10.5cqh,70px)] w-auto"
          />
        </div>

        <h3
          className="dk-foil-text text-[clamp(28px,6.4cqh,48px)] font-semibold leading-none tracking-[0.16em]"
          style={{ fontFamily: "'Cormorant Garamond', Georgia, serif" }}
        >
          DUOKARMA
        </h3>

        <div
          className="my-[clamp(10px,2.4cqh,18px)] h-px w-[clamp(74px,18cqw,130px)]"
          style={{
            background:
              'linear-gradient(90deg, transparent, #B99A5B, #E7D2A3, #B99A5B, transparent)',
          }}
        />

        <div
          className="dk-foil-text text-[clamp(12px,2.3cqh,17px)] font-medium uppercase tracking-[0.26em]"
          style={{ fontFamily: "'Cormorant Garamond', Georgia, serif" }}
        >
          Engineering Folio
        </div>
      </div>

      {/* Subtle Bottom Foil Colophon */}
      <div
        className="relative z-10 pl-[5%] text-[clamp(8.5px,1.45cqh,10.5px)] uppercase tracking-[0.24em] text-[#C8AE76]/65"
        style={{ fontFamily: "'Inter', sans-serif" }}
      >
        Software &amp; Systems Archive
      </div>
    </div>
  );
}

/* ── Main Physical Book Component ── */

export default function FolioSection() {
  const [spread, setSpread] = useState(0); // 0 = Closed cover, 1 = TOC, 2..11 = Projects 01..10, 12 = Colophon
  const [turningLeaf, setTurningLeaf] = useState<number | null>(null);
  const [mobileTab, setMobileTab] = useState<MobileSpreadTab>('contents');
  const [folioInView, setFolioInView] = useState(false);
  const sectionRef = useRef<HTMLElement>(null);
  const leafRefs = useRef<(HTMLDivElement | null)[]>([]);
  const leftCastRef = useRef<HTMLDivElement | null>(null);
  const rightCastRef = useRef<HTMLDivElement | null>(null);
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
  } | null>(null);
  const suppressClickRef = useRef(false);
  const rigRef = useRef<HTMLDivElement | null>(null);
  const timersRef = useRef<number[]>([]);
  const prefersReducedMotion = useReducedMotion();

  const clearTimers = useCallback(() => {
    timersRef.current.forEach((id) => window.clearTimeout(id));
    timersRef.current = [];
  }, []);

  useEffect(() => clearTimers, [clearTimers]);

  // Keep Nexus greeting collapsed whenever #folio is in viewport or opened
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
    }, 700);
    timersRef.current.push(tid);
  }, []);

  const goToSpread = useCallback(
    (target: number) => {
      const clamped = Math.max(0, Math.min(MAX_SPREAD, target));
      if (clamped === spread) return;
      clearTimers();

      const distance = Math.abs(clamped - spread);
      const direction: 'next' | 'prev' = clamped > spread ? 'next' : 'prev';
      const isMobileViewport = typeof window !== 'undefined' && window.innerWidth < 768;

      if (prefersReducedMotion || isMobileViewport || distance === 1) {
        const leafIdx = direction === 'next' ? spread : clamped;
        markTurning(leafIdx);
        playPageTurnSound({ isCover: leafIdx === 0, direction });
        setSpread(clamped);
        return;
      }

      // Physical ripple flip when jumping across spreads on desktop (e.g. from Table of Contents)
      const stepDir = direction === 'next' ? 1 : -1;
      for (let i = 0; i < distance; i++) {
        const nextVal = spread + stepDir * (i + 1);
        const leafIdx = stepDir > 0 ? nextVal - 1 : nextVal;
        const tid = window.setTimeout(() => {
          setTurningLeaf(leafIdx);
          playPageTurnSound({
            isCover: leafIdx === 0,
            direction,
            volume: i === 0 ? 0.9 : 0.45,
          });
          setSpread(nextVal);
        }, i * 70);
        timersRef.current.push(tid);
      }
      const endTid = window.setTimeout(() => setTurningLeaf(null), distance * 70 + 680);
      timersRef.current.push(endTid);
    },
    [clearTimers, markTurning, prefersReducedMotion, spread]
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

  const clearDragStyles = useCallback((leafIdx: number) => {
    const leafEl = leafRefs.current[leafIdx];
    if (leafEl) {
      leafEl.classList.remove('is-dragging');
      leafEl.style.transform = '';
      leafEl.style.zIndex = '';
      leafEl.style.removeProperty('--turn-arc');
    }
    if (rigRef.current) {
      rigRef.current.style.transition = '';
      rigRef.current.style.transform = '';
    }
    if (leftCastRef.current) {
      leftCastRef.current.style.opacity = '0';
      leftCastRef.current.style.transition = '';
    }
    if (rightCastRef.current) {
      rightCastRef.current.style.opacity = '0';
      rightCastRef.current.style.transition = '';
    }
  }, []);

  const handleFacePointerDown = useCallback(
    (
      e: React.PointerEvent<HTMLDivElement>,
      leafIdx: number,
      side: 'front' | 'back'
    ) => {
      if (e.button !== 0 || prefersReducedMotion) return;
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
      };
      e.currentTarget.setPointerCapture(e.pointerId);
    },
    [prefersReducedMotion, spread]
  );

  // Zero-rerender pointer move: updates only active leaf, rig & cast shadows via refs
  const handleFacePointerMove = useCallback((e: React.PointerEvent<HTMLDivElement>) => {
    const drag = dragRef.current;
    if (!drag || drag.pointerId !== e.pointerId) return;

    const dx = e.clientX - drag.startX;
    if (!drag.moved && Math.abs(dx) < 8) return;
    if (!drag.moved) {
      playPageTurnSound({
        isCover: drag.leafIdx === 0,
        direction: drag.direction,
        volume: 0.28,
      });
    }
    drag.moved = true;

    const now = performance.now();
    const dt = Math.max(1, now - drag.lastTime);
    drag.velocity = (e.clientX - drag.lastX) / dt;
    drag.lastX = e.clientX;
    drag.lastTime = now;

    const raw = drag.direction === 'next' ? -dx / drag.width : dx / drag.width;
    const progress = Math.max(0, Math.min(1, raw));
    const openP = drag.direction === 'next' ? progress : 1 - progress;
    const dragAngle = -openP * 180;
    const leafArc = Math.sin(openP * Math.PI);
    const liftZ = leafArc * 28;

    const leafEl = leafRefs.current[drag.leafIdx];
    if (leafEl) {
      leafEl.classList.add('is-dragging');
      leafEl.style.zIndex = '65';
      leafEl.style.transform = `translateZ(${liftZ.toFixed(1)}px) rotateY(${dragAngle.toFixed(2)}deg)`;
      leafEl.style.setProperty('--turn-arc', leafArc.toFixed(3));
    }

    const rightCast = Math.max(0, Math.min(1, leafArc * (1 - Math.max(0, (openP - 0.5) * 2))));
    const leftCast = Math.max(0, Math.min(1, leafArc * Math.min(1, Math.max(0, (openP - 0.35) * 2.2))));
    if (rightCastRef.current) {
      rightCastRef.current.style.transition = 'none';
      rightCastRef.current.style.opacity = rightCast.toFixed(3);
    }
    if (leftCastRef.current) {
      leftCastRef.current.style.transition = 'none';
      leftCastRef.current.style.opacity = leftCast.toFixed(3);
    }

    if (drag.leafIdx === 0 && rigRef.current) {
      rigRef.current.style.transition = 'none';
      rigRef.current.style.transform = `translateX(${(-25 * (1 - openP)).toFixed(2)}%) translateY(${(10 * (1 - openP)).toFixed(2)}px) rotateX(${(3.8 - 1.3 * openP).toFixed(2)}deg) rotateY(${(-9 * (1 - openP)).toFixed(2)}deg) scale(${(0.89 + 0.11 * openP).toFixed(4)})`;
    }
  }, []);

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
      const fastFlick =
        drag.direction === 'next' ? drag.velocity < -0.45 : drag.velocity > 0.45;
      const shouldCommit = !cancelled && drag.moved && (progress >= 0.22 || fastFlick);

      if (drag.moved) {
        suppressClickRef.current = true;
        window.setTimeout(() => {
          suppressClickRef.current = false;
        }, 60);
      }

      const leafIdx = drag.leafIdx;
      const direction = drag.direction;
      dragRef.current = null;
      clearDragStyles(leafIdx);

      if (shouldCommit) {
        if (direction === 'next') {
          goToSpread(spread + 1);
        } else {
          goToSpread(spread - 1);
        }
      }
    },
    [clearDragStyles, goToSpread, spread]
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

  const isOpen = spread > 0;
  const leftStackWidth = Math.round(5 + (Math.max(0, spread - 1) / MAX_SPREAD) * 11);
  const rightStackWidth = Math.round(5 + (Math.max(0, MAX_SPREAD - spread) / MAX_SPREAD) * 11);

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
      className="dk-folio-shell relative overflow-x-clip px-[3.5%] sm:px-[4%] pt-[74px] pb-6 sm:pt-[90px] lg:pt-[102px] md:pb-6 flex min-h-[100dvh] md:min-h-[100svh] flex-col justify-between md:justify-center text-[#E9E0D0]"
      style={{
        borderTop: '1px solid rgba(185, 154, 91, 0.16)',
        borderBottom: '1px solid rgba(185, 154, 91, 0.16)',
      }}
    >
      {/* Photorealistic Dark Walnut Panelled Studio Photograph + Spatial Light & Falloff */}
      <div className="dk-env-backdrop" aria-hidden="true" />
      <div className="dk-env-lighting" aria-hidden="true" />
      <div className="dk-env-vignette" aria-hidden="true" />

      <div className="relative z-10 mx-auto w-full max-w-[1400px]">
        {/* Compact Single-Baseline Editorial Heading — Clear below sticky 84px header */}
        <header className="mx-auto mb-2.5 md:mb-4 flex flex-wrap items-baseline justify-center gap-x-3 gap-y-0.5 text-center">
          <h2
            id="folio-heading"
            className="text-[24px] sm:text-[28px] lg:text-[32px] font-normal leading-none text-[#F4ECE0]"
            style={{ fontFamily: "'Cormorant Garamond', Georgia, serif" }}
          >
            Engineering <em className="text-[#D7BD83]">Folio</em>
          </h2>
          <span
            className="text-[10.5px] sm:text-[11px] uppercase tracking-[0.2em] text-[#C8AE76]/85"
            style={{ fontFamily: "'IBM Plex Mono', monospace" }}
          >
            Volume I · 2026
          </span>
        </header>

        {/* ── DESKTOP & TABLET: TRUE CSS 3D PHYSICAL HARDCOVER BOOK (≥ 768px) ── */}
        <div className="hidden md:block dk-book-stage py-1.5">
          <div
            ref={rigRef}
            className={`dk-book-rig ${isOpen ? 'is-open' : 'is-closed'}`}
          >
            {/* Grounded multi-layered contact AO & directional shadows on satin walnut tabletop */}
            <div className="dk-book-rim-ao" aria-hidden="true" />
            <div className="dk-book-contact-shadow" aria-hidden="true" />
            <div className="dk-book-drop-shadow" aria-hidden="true" />

            {/* Recessed overhanging handcrafted leather back boards */}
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
            <div
              className="dk-open-bottom-left"
              style={{ opacity: spread > 1 ? 1 : 0 }}
              aria-hidden="true"
            />
            <div
              className="dk-open-bottom-right"
              style={{ opacity: spread > 0 && spread < MAX_SPREAD ? 1 : 0 }}
              aria-hidden="true"
            />

            <div
              className="dk-open-stack dk-open-stack-left"
              style={{ width: `${leftStackWidth}px`, opacity: spread > 1 ? 1 : 0 }}
              aria-hidden="true"
            />
            <div
              className="dk-open-stack dk-open-stack-right"
              style={{ width: `${rightStackWidth}px`, opacity: spread > 0 && spread < MAX_SPREAD ? 1 : 0 }}
              aria-hidden="true"
            />

            {/* Static Inside Back Hardcover Endpaper */}
            <div className="absolute inset-y-0 right-0 z-[5] w-1/2 overflow-hidden">
              <InsideBackEndpaper />
            </div>

            {/* Persistent soft cast-shadow overlays updated directly via refs during drag (zero React re-renders) */}
            <div
              ref={leftCastRef}
              aria-hidden="true"
              className="dk-cast-shadow dk-cast-shadow-left"
              style={{ opacity: 0 }}
            />
            <div
              ref={rightCastRef}
              aria-hidden="true"
              className="dk-cast-shadow dk-cast-shadow-right"
              style={{ opacity: 0 }}
            />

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

              const isFrontDraggable = leafIdx === spread && spread < MAX_SPREAD;
              const isBackDraggable = leafIdx === spread - 1 && spread > 0;
              const isTurning = turningLeaf === leafIdx;

              return (
                <div
                  key={leafIdx}
                  ref={(el) => {
                    leafRefs.current[leafIdx] = el;
                  }}
                  className={`dk-leaf ${isCover ? 'is-cover' : ''} ${isTurned ? 'is-turned' : ''} ${isTurning ? 'is-turning' : ''}`}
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
                      if (window.getSelection()?.toString().trim()) return;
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
                      if (window.getSelection()?.toString().trim()) return;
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

        {/* Restrained Desktop Editorial Archive Control Ledger (Hidden on mobile) */}
        <nav
          aria-label="Engineering Folio navigation"
          className="hidden md:flex mx-auto mt-5 max-w-[760px] items-center justify-between gap-3 border-t border-b border-[#B99A5B]/26 bg-[#0E0B08]/76 px-6 py-2 text-[10.5px] uppercase tracking-[0.18em]"
          style={{ fontFamily: "'Inter', sans-serif" }}
        >
          <button
            type="button"
            onClick={handlePrev}
            disabled={spread === 0}
            className="shrink-0 whitespace-nowrap font-medium text-[#EDE4D5] transition-colors hover:text-[#D7BD83] disabled:cursor-not-allowed disabled:opacity-30 cursor-pointer"
          >
            ← Previous
          </button>

          <div className="flex min-w-0 items-center gap-4 text-[#B8AE9E]">
            <button
              type="button"
              onClick={() => goToSpread(spread === 1 ? 0 : 1)}
              className="shrink-0 whitespace-nowrap transition-colors hover:text-[#F4ECE0] cursor-pointer"
            >
              {spread === 1 ? 'Close Cover' : 'Contents'}
            </button>
            {spread > 1 && (
              <>
                <span aria-hidden="true" className="text-[#7A5E35]">
                  ·
                </span>
                <button
                  type="button"
                  onClick={() => goToSpread(0)}
                  className="shrink-0 whitespace-nowrap transition-colors hover:text-[#F4ECE0] cursor-pointer"
                >
                  Close Cover
                </button>
              </>
            )}
            <span aria-hidden="true" className="text-[#7A5E35]">
              |
            </span>
            <span
              className="truncate text-center text-[#D7BD83] min-w-[120px]"
              style={{ fontFamily: "'IBM Plex Mono', monospace", letterSpacing: '0.1em' }}
            >
              {spread === 0
                ? 'Closed Volume'
                : spread === 1
                  ? 'Contents · i–ii'
                  : spread <= TOTAL_PROJECTS + 1
                    ? `${FOLIO_PROJECTS[spread - 2].number} · ${FOLIO_PROJECTS[spread - 2].name}`
                    : 'Colophon'}
            </span>
          </div>

          <button
            type="button"
            onClick={handleNext}
            disabled={spread === MAX_SPREAD}
            className="shrink-0 whitespace-nowrap font-medium text-[#EDE4D5] transition-colors hover:text-[#D7BD83] disabled:cursor-not-allowed disabled:opacity-30 cursor-pointer"
          >
            {spread === 0 ? 'Open Volume →' : 'Next →'}
          </button>
        </nav>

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
