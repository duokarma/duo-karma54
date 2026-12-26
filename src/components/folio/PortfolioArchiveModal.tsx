import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, m as motion, useReducedMotion } from 'framer-motion';
import { ArrowLeft, ArrowRight, ArrowUpRight, CheckCircle2, X } from 'lucide-react';
import { FOLIO_PROJECTS, type FolioProject } from '@/components/landing/magazine/folio-projects';
import { DkMonogram } from '@/components/shared/DkMonogram';
import { trackSeoEvent } from '@/lib/analytics';

interface PortfolioArchiveModalProps {
  open: boolean;
  activeIndex: number;
  onSelectIndex: (index: number) => void;
  onClose: () => void;
}

const FALLBACK_SCREENSHOTS: Record<string, string[]> = {
  'duokarma-gymos': ['/folio/gymos-1.jpg'],
};

function getProjectScreenshots(project: FolioProject): string[] {
  if (project.screenshots.length > 0) return project.screenshots;
  return FALLBACK_SCREENSHOTS[project.id] ?? [];
}

/**
 * Interactive 10-project archive drawer opened when clicking Selected Work or any
 * fanned project card, preserving full project inspection and contact/demo actions.
 */
export const PortfolioArchiveModal: React.FC<PortfolioArchiveModalProps> = ({
  open,
  activeIndex,
  onSelectIndex,
  onClose,
}) => {
  const prefersReducedMotion = useReducedMotion();
  const [shotIdx, setShotIdx] = useState(0);
  const project = FOLIO_PROJECTS[activeIndex] ?? FOLIO_PROJECTS[0];
  const screenshots = getProjectScreenshots(project);

  useEffect(() => {
    setShotIdx(0);
  }, [activeIndex, open]);

  useEffect(() => {
    if (!open) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      } else if (e.key === 'ArrowRight') {
        onSelectIndex((activeIndex + 1) % FOLIO_PROJECTS.length);
      } else if (e.key === 'ArrowLeft') {
        onSelectIndex((activeIndex - 1 + FOLIO_PROJECTS.length) % FOLIO_PROJECTS.length);
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [open, activeIndex, onClose, onSelectIndex]);

  const activeScreenshot = screenshots[shotIdx] ?? screenshots[0];

  const handleInquiry = () => {
    trackSeoEvent('contact_click', {
      method: 'cta',
      location: 'portfolio_archive_modal',
      project_id: project.id,
    });
    onClose();
    setTimeout(() => {
      document.getElementById('footer')?.scrollIntoView({ behavior: 'smooth' });
    }, 120);
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-labelledby="portfolio-archive-title"
          initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0 }}
          transition={{ duration: prefersReducedMotion ? 0.01 : 0.22 }}
          onClick={(e) => {
            if (e.target === e.currentTarget) onClose();
          }}
          className="fixed inset-0 z-[210] flex items-center justify-center p-3 sm:p-6 pt-[max(0.75rem,env(safe-area-inset-top))] pb-[max(0.75rem,env(safe-area-inset-bottom))]"
          style={{
            backgroundColor: 'rgba(6, 6, 9, 0.72)',
            backdropFilter: 'blur(20px) saturate(135%)',
            WebkitBackdropFilter: 'blur(20px) saturate(135%)',
          }}
        >
          <motion.div
            initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 16, scale: 0.985 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 10, scale: 0.985 }}
            transition={{ duration: prefersReducedMotion ? 0.01 : 0.26, ease: [0.22, 1, 0.36, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-[1060px] max-h-[90dvh] flex flex-col rounded-[20px] border border-[#C6AD7A]/28 shadow-[inset_0_1px_0_rgba(255,255,255,0.14),0_32px_96px_rgba(0,0,0,0.8)] overflow-hidden"
            style={{
              background:
                'linear-gradient(155deg, rgba(22, 20, 26, 0.92) 0%, rgba(11, 10, 14, 0.94) 100%)',
            }}
          >
            {/* Header Bar */}
            <div className="shrink-0 px-5 sm:px-8 py-4 border-b border-white/[0.08] flex items-center justify-between gap-4 bg-white/[0.02]">
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-9 h-9 rounded-[10px] border border-[#C6AD7A]/30 bg-white/[0.04] flex items-center justify-center shrink-0">
                  <DkMonogram className="w-5 h-5" fill="#DFC08E" />
                </div>
                <div className="min-w-0">
                  <div
                    className="text-[10px] uppercase tracking-[0.2em] text-[#C6AD7A]"
                    style={{ fontFamily: "'IBM Plex Mono', monospace" }}
                  >
                    SELECTED WORK &middot; ARCHIVE {project.number} OF 10
                  </div>
                  <h2
                    id="portfolio-archive-title"
                    className="mt-0.5 text-[18px] sm:text-[21px] font-normal text-[#F5F2EB] truncate"
                    style={{ fontFamily: "'Fraunces', serif" }}
                  >
                    {project.name} &mdash; {project.category}
                  </h2>
                </div>
              </div>

              <button
                type="button"
                onClick={onClose}
                aria-label="Close project archive"
                className="w-9 h-9 rounded-full border border-white/[0.14] bg-white/[0.04] flex items-center justify-center text-[#A4A1A0] hover:text-[#F3F0E9] hover:border-[#C6AD7A]/50 transition-colors cursor-pointer shrink-0"
              >
                <X size={16} />
              </button>
            </div>

            {/* 10-Project Switcher Strip */}
            <div className="shrink-0 px-5 sm:px-8 py-2.5 border-b border-white/[0.07] bg-white/[0.015] flex items-center gap-2 overflow-x-auto">
              {FOLIO_PROJECTS.map((item, idx) => {
                const isActive = idx === activeIndex;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => onSelectIndex(idx)}
                    className={`shrink-0 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[11.5px] transition-all cursor-pointer ${
                      isActive
                        ? 'bg-[#C6AD7A]/18 border border-[#C6AD7A]/65 text-[#F5F2EB] font-medium'
                        : 'bg-white/[0.03] border border-white/[0.09] text-[#A4A1A0] hover:text-[#F3F0E9] hover:border-white/[0.22]'
                    }`}
                  >
                    <span
                      className="text-[10px] text-[#C6AD7A]"
                      style={{ fontFamily: "'IBM Plex Mono', monospace" }}
                    >
                      {item.number}
                    </span>
                    <span>{item.name}</span>
                  </button>
                );
              })}
            </div>

            {/* Main Scrollable Content */}
            <div className="flex-1 min-h-0 overflow-y-auto px-5 sm:px-8 py-6 sm:py-7">
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 items-start">
                {/* Left Details Column */}
                <div className="lg:col-span-6 space-y-5">
                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      className="px-2.5 py-1 rounded-full border border-[#C6AD7A]/35 bg-[#C6AD7A]/10 text-[10.5px] uppercase tracking-[0.14em] text-[#E6CB9A]"
                      style={{ fontFamily: "'IBM Plex Mono', monospace" }}
                    >
                      {project.status}
                    </span>
                    <span className="text-[12px] text-[#A4A1A0]">
                      {project.sector} &middot; {project.platform}
                    </span>
                  </div>

                  <p className="text-[14.5px] sm:text-[15.5px] leading-[1.68] text-[#E6E1D8]">
                    {project.overview}
                  </p>

                  <div className="space-y-2.5 border-l border-[#C6AD7A]/50 pl-4 text-[13.5px] leading-[1.6] text-[#B8B4AE]">
                    <p>
                      <span className="font-medium text-[#E0CCA0]">Challenge: </span>
                      {project.challenge}
                    </p>
                    <p>
                      <span className="font-medium text-[#E0CCA0]">Engineered: </span>
                      {project.engineered}
                    </p>
                  </div>

                  <div>
                    <div
                      className="text-[10.5px] uppercase tracking-[0.16em] text-[#C6AD7A] mb-2.5"
                      style={{ fontFamily: "'IBM Plex Mono', monospace" }}
                    >
                      Key Capabilities
                    </div>
                    <ul className="space-y-2">
                      {project.features.map((feat) => (
                        <li
                          key={feat}
                          className="flex items-start gap-2.5 text-[13.5px] text-[#D8D3CA]"
                        >
                          <CheckCircle2 size={14} className="text-[#C6AD7A] shrink-0 mt-1" />
                          <span>{feat}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="flex flex-wrap gap-1.5 pt-1">
                    {project.stack.map((tech) => (
                      <span
                        key={tech}
                        className="px-2.5 py-1 rounded-full border border-white/[0.1] bg-white/[0.04] text-[11px] text-[#CFC9BE]"
                        style={{ fontFamily: "'IBM Plex Mono', monospace" }}
                      >
                        {tech}
                      </span>
                    ))}
                  </div>
                </div>

                {/* Right Visual / Actual Project Screenshot Column */}
                <div className="lg:col-span-6 space-y-3">
                  {activeScreenshot ? (
                    <div className="space-y-2.5">
                      <div className="rounded-[14px] border border-[#C6AD7A]/30 bg-[#0B0A0D] overflow-hidden shadow-[0_20px_48px_rgba(0,0,0,0.65)]">
                        <img
                          src={activeScreenshot}
                          alt={`${project.name} — ${project.category}`}
                          className="w-full h-auto max-h-[340px] object-cover object-top"
                        />
                      </div>
                      {screenshots.length > 1 && (
                        <div className="flex items-center gap-2">
                          {screenshots.map((shot, sIdx) => (
                            <button
                              key={shot}
                              type="button"
                              onClick={() => setShotIdx(sIdx)}
                              className={`px-3 py-1 rounded-full text-[11px] border cursor-pointer transition-colors ${
                                sIdx === shotIdx
                                  ? 'border-[#C6AD7A] bg-[#C6AD7A]/15 text-[#F5F2EB]'
                                  : 'border-white/[0.12] text-[#A4A1A0] hover:text-white'
                              }`}
                              style={{ fontFamily: "'IBM Plex Mono', monospace" }}
                            >
                              Plate 0{sIdx + 1}
                            </button>
                          ))}
                        </div>
                      )}
                    </div>
                  ) : (
                    <div
                      className="rounded-[14px] border border-[#C6AD7A]/30 p-6 sm:p-7 flex flex-col justify-between min-h-[260px] shadow-[0_20px_48px_rgba(0,0,0,0.65)]"
                      style={{
                        background:
                          'linear-gradient(145deg, rgba(24, 21, 18, 0.96) 0%, rgba(12, 11, 14, 0.98) 100%)',
                      }}
                    >
                      <div className="flex items-center justify-between border-b border-white/[0.08] pb-3.5">
                        <span
                          className="text-[10.5px] uppercase tracking-[0.18em] text-[#C6AD7A]"
                          style={{ fontFamily: "'IBM Plex Mono', monospace" }}
                        >
                          PLATE {project.number} &middot; ARCHITECTURE SPEC
                        </span>
                        <span
                          className="text-[10px] uppercase tracking-[0.14em] text-[#9E99A2]"
                          style={{ fontFamily: "'IBM Plex Mono', monospace" }}
                        >
                          {project.platform}
                        </span>
                      </div>

                      <div className="py-5">
                        <div
                          className="text-[24px] sm:text-[28px] text-[#F5F2EB] leading-tight"
                          style={{ fontFamily: "'Fraunces', serif" }}
                        >
                          {project.name}
                        </div>
                        <p className="mt-2 text-[13px] text-[#B8B4AE] leading-relaxed">
                          {project.category} engineered for private production deployment with strict tenant security and operational audit logging.
                        </p>
                      </div>

                      <div className="flex items-center justify-between border-t border-white/[0.08] pt-3.5 text-[11px] text-[#A4A1A0]">
                        <span>{project.sector}</span>
                        <DkMonogram className="w-5 h-5" fill="#C6AD7A" />
                      </div>
                    </div>
                  )}

                  <div className="flex flex-wrap items-center gap-3 pt-2">
                    <button
                      type="button"
                      onClick={handleInquiry}
                      className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-[13px] font-medium text-[#0B0B0D] transition-all hover:brightness-105 cursor-pointer"
                      style={{
                        background:
                          'linear-gradient(135deg, #E6D2AF 0%, #C6AD7A 60%, #B49661 100%)',
                      }}
                    >
                      <span>Discuss a Similar System</span>
                      <ArrowUpRight size={14} />
                    </button>

                    {project.liveUrl && (
                      <a
                        href={project.liveUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={() =>
                          trackSeoEvent('project_click', {
                            project_id: project.id,
                            project_name: project.name,
                            source: 'archive_modal_live_url',
                          })
                        }
                        className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full border border-[#C6AD7A]/45 text-[13px] text-[#E6D2AF] hover:bg-[#C6AD7A]/12 transition-colors"
                      >
                        <span>Visit Live System</span>
                        <ArrowUpRight size={13} />
                      </a>
                    )}

                    {project.demoUrl && (
                      <Link
                        to={project.demoUrl}
                        onClick={() =>
                          trackSeoEvent('project_click', {
                            project_id: project.id,
                            project_name: project.name,
                            source: 'archive_modal_live_demo',
                          })
                        }
                        className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full border border-[#C6AD7A]/45 text-[13px] text-[#E6D2AF] hover:bg-[#C6AD7A]/12 transition-colors"
                      >
                        <span>Try Live Demo</span>
                        <ArrowRight size={13} />
                      </Link>
                    )}
                  </div>
                </div>
              </div>
            </div>

            {/* Footer Prev/Next Controls */}
            <div className="shrink-0 px-5 sm:px-8 py-3.5 border-t border-white/[0.08] flex items-center justify-between gap-3 bg-white/[0.02]">
              <button
                type="button"
                onClick={() =>
                  onSelectIndex((activeIndex - 1 + FOLIO_PROJECTS.length) % FOLIO_PROJECTS.length)
                }
                className="inline-flex items-center gap-2 px-4 py-2 rounded-full border border-white/[0.14] bg-white/[0.04] text-[12.5px] text-[#F3F0E9] hover:border-[#C6AD7A]/45 transition-colors cursor-pointer"
              >
                <ArrowLeft size={14} />
                <span>Previous Project</span>
              </button>

              <span
                className="text-[11px] text-[#A4A1A0] hidden sm:inline"
                style={{ fontFamily: "'IBM Plex Mono', monospace" }}
              >
                {project.number} / {String(FOLIO_PROJECTS.length).padStart(2, '0')} &middot;{' '}
                {project.name}
              </span>

              <button
                type="button"
                onClick={() => onSelectIndex((activeIndex + 1) % FOLIO_PROJECTS.length)}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-full border border-white/[0.14] bg-white/[0.04] text-[12.5px] text-[#F3F0E9] hover:border-[#C6AD7A]/45 transition-colors cursor-pointer"
              >
                <span>Next Project</span>
                <ArrowRight size={14} />
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
