import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowUpRight,
  ChevronLeft,
  ChevronRight,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { createFolio, type FolioController } from './folioEngine';
import { FOLIO_PROJECTS, folioLabels } from './folioData';
import type { LeatherVariant } from './folioTextures';

const labels = folioLabels(FOLIO_PROJECTS);

const VARIANTS: { id: LeatherVariant; label: string; swatch: string }[] = [
  { id: 'black', label: 'Obsidian Leather', swatch: '#1E1915' },
  { id: 'burgundy', label: 'Oxblood Leather', swatch: '#4E1720' },
  { id: 'forest', label: 'British Forest', swatch: '#163829' },
];

export default function FolioSection() {
  const host = useRef<HTMLDivElement>(null);
  const ctl = useRef<FolioController | null>(null);
  const [idx, setIdx] = useState(0);
  const [sound, setSound] = useState(false);
  const [variant, setVariant] = useState<LeatherVariant>('black');
  const [webglFailed, setWebglFailed] = useState(false);

  useEffect(() => {
    if (!host.current) return;
    try {
      const c = createFolio(host.current, {
        projects: FOLIO_PROJECTS,
        variant: 'black',
        sound: false,
        onChange: (i) => setIdx(i),
      });
      ctl.current = c;
      return () => {
        c.dispose();
        ctl.current = null;
      };
    } catch {
      setWebglFailed(true);
    }
  }, []);

  const handleVariant = (next: LeatherVariant) => {
    setVariant(next);
    ctl.current?.setVariant(next);
  };

  const toggleSound = () => {
    setSound((prev) => {
      const next = !prev;
      ctl.current?.setSound(next);
      return next;
    });
  };

  const activeProject =
    idx >= 1 && idx <= FOLIO_PROJECTS.length ? FOLIO_PROJECTS[idx - 1] : null;

  const btn =
    'grid h-10 w-10 place-items-center rounded-full border border-[#c9a45c]/35 bg-black/45 text-[#d8b872] transition hover:border-[#c9a45c]/70 hover:bg-[#c9a45c]/15 disabled:opacity-25 disabled:hover:bg-black/45 cursor-pointer';

  return (
    <section
      id="folio"
      className="relative overflow-hidden bg-[#0a0806] pb-14 text-[#e9e2d3]"
      style={{
        borderTop: '1px solid rgba(201, 164, 92, 0.14)',
        borderBottom: '1px solid rgba(201, 164, 92, 0.14)',
      }}
    >
      {/* Warm ambient studio pool behind leather folio */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(ellipse 68% 54% at 50% 56%, rgba(201,164,92,0.09) 0%, rgba(120,88,46,0.03) 45%, transparent 76%)',
        }}
      />

      <header className="relative z-10 px-5 pt-16 sm:pt-20 text-center">
        <span
          className="inline-flex items-center gap-3.5 text-[11px] uppercase tracking-[0.28em] text-[#c9a45c]"
          style={{ fontFamily: "'IBM Plex Mono', monospace" }}
        >
          <i className="h-px w-8 bg-[#c9a45c]/55" />
          Selected Work / {String(FOLIO_PROJECTS.length).padStart(2, '0')} Engineered Systems
          <i className="h-px w-8 bg-[#c9a45c]/55" />
        </span>

        <h2
          className="mt-4 text-4xl leading-[1.12] font-normal text-[#f5f0e5] md:text-5xl lg:text-6xl"
          style={{ fontFamily: "'Cormorant Garamond', 'Fraunces', Georgia, serif" }}
        >
          Built for <em className="text-[#f3dca0]">real-world business.</em>
        </h2>

        <p className="mx-auto mt-3.5 max-w-xl text-[14.5px] leading-relaxed text-[#a89f8f]">
          Explore every website, desktop OS, POS terminal, CRM suite, and production platform built by DuoKarma.
        </p>

        {/* Subtle leather cover finish selector */}
        <div
          className="mt-5 inline-flex items-center gap-2 rounded-full border border-white/10 bg-black/35 px-3 py-1.5 backdrop-blur-sm"
          role="group"
          aria-label="Leather binding finish"
        >
          {VARIANTS.map((v) => (
            <button
              key={v.id}
              type="button"
              onClick={() => handleVariant(v.id)}
              title={v.label}
              aria-label={v.label}
              aria-pressed={variant === v.id}
              className={`h-4 w-4 rounded-full border transition cursor-pointer ${
                variant === v.id
                  ? 'scale-110 border-[#e9c87c] ring-2 ring-[#c9a45c]/40'
                  : 'border-white/25 hover:scale-105'
              }`}
              style={{ backgroundColor: v.swatch }}
            />
          ))}
        </div>
      </header>

      {/* 3D Canvas Host or Clean Fallback */}
      {webglFailed ? (
        <div className="relative z-10 mx-auto max-w-5xl px-5 py-12 grid grid-cols-1 md:grid-cols-2 gap-6">
          {FOLIO_PROJECTS.map((project) => (
            <Link
              key={project.id}
              to={`/work/${project.id}`}
              className="rounded-xl border border-[#c9a45c]/25 bg-[#15110c] p-6 hover:border-[#c9a45c]/60 transition-colors"
            >
              <div
                className="text-[11px] uppercase tracking-[0.18em] text-[#c9a45c]"
                style={{ fontFamily: "'IBM Plex Mono', monospace" }}
              >
                {project.number} · {project.category}
              </div>
              <h3
                className="mt-2 text-2xl text-[#f5f0e5]"
                style={{ fontFamily: "'Cormorant Garamond', Georgia, serif" }}
              >
                {project.name}
              </h3>
              <p className="mt-2 text-sm text-[#a89f8f]">{project.overview}</p>
            </Link>
          ))}
        </div>
      ) : (
        <div
          ref={host}
          className="relative z-10 mx-auto -mt-2 h-[56vh] min-h-[420px] w-full max-w-[1440px] cursor-pointer md:h-[74vh] md:max-h-[820px]"
          aria-label="Interactive 3D leather project folio — click right to turn forward, left to turn back"
          role="img"
        />
      )}

      {/* Navigation & Action Controls */}
      <div className="relative z-10 mt-2 flex flex-wrap items-center justify-center gap-3 px-4">
        <button
          type="button"
          className={btn}
          aria-label="Previous page"
          disabled={idx === 0}
          onClick={() => ctl.current?.prev()}
        >
          <ChevronLeft size={18} />
        </button>

        <div
          className="min-w-[220px] text-center text-[11.5px] uppercase tracking-[0.2em] text-[#cfc4ae]"
          style={{ fontFamily: "'IBM Plex Mono', monospace" }}
        >
          {labels[idx]}
        </div>

        <button
          type="button"
          className={btn}
          aria-label="Next page"
          disabled={idx === labels.length - 1}
          onClick={() => ctl.current?.next()}
        >
          <ChevronRight size={18} />
        </button>

        <button
          type="button"
          className={btn}
          aria-label={sound ? 'Mute page-turn sound' : 'Enable page-turn sound'}
          onClick={toggleSound}
          title={sound ? 'Mute sound' : 'Enable page-turn sound'}
        >
          {sound ? <Volume2 size={16} /> : <VolumeX size={16} />}
        </button>

        {activeProject && (
          <Link
            to={activeProject.demoUrl ?? `/work/${activeProject.id}`}
            className="inline-flex h-10 items-center gap-1.5 rounded-full border border-[#c9a45c]/50 bg-[#c9a45c]/12 px-4 text-[11px] font-medium uppercase tracking-[0.16em] text-[#f3dca0] transition hover:bg-[#c9a45c]/25"
            style={{ fontFamily: "'IBM Plex Mono', monospace" }}
          >
            <span>{activeProject.demoUrl ? 'Try Live Demo' : 'Case Study'}</span>
            <ArrowUpRight size={14} />
          </Link>
        )}
      </div>

      {/* Pagination Dots */}
      <div className="relative z-10 mt-5 flex flex-wrap justify-center gap-2 px-4">
        {labels.map((l, k) => (
          <button
            key={l}
            type="button"
            title={l}
            aria-label={`Jump to ${l}`}
            onClick={() => ctl.current?.goTo(k)}
            className={`h-1.5 rounded-full transition-all cursor-pointer ${
              k === idx
                ? 'w-7 bg-[#c9a45c]'
                : 'w-1.5 bg-[#463d30] hover:bg-[#8a7550]'
            }`}
          />
        ))}
      </div>

      {idx === 0 && (
        <p
          className="relative z-10 mt-4 text-center text-[10.5px] uppercase tracking-[0.26em] text-[#8f8572]"
          style={{ fontFamily: "'IBM Plex Mono', monospace" }}
        >
          Click the book or use arrow keys to open
        </p>
      )}

      {/* Semantic HTML archive summary for screen readers & SEO crawlability */}
      <div className="sr-only">
        <h3>DuoKarma Engineering Portfolio Archive</h3>
        <ul>
          {FOLIO_PROJECTS.map((p) => (
            <li key={p.id}>
              <Link to={`/work/${p.id}`}>
                {p.number} — {p.name}: {p.category}. {p.overview}
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
