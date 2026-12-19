import React, { Suspense, useEffect, useRef, useState } from 'react';
import { Reveal } from './ui/Reveal';

const FolioBook3D = React.lazy(() =>
  import('./magazine/FolioBook3D').then((m) => ({ default: m.FolioBook3D }))
);

export function MagazineSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const [shouldMountBook, setShouldMountBook] = useState(false);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') {
      setShouldMountBook(true);
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          setShouldMountBook(true);
          observer.disconnect();
        }
      },
      { rootMargin: '450px 0px' }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <section
      ref={sectionRef}
      id="folio"
      aria-labelledby="folio-heading"
      className="relative px-[5%] pt-20 pb-14 sm:pt-28 sm:pb-16 lg:pt-32 lg:pb-20"
      style={{
        background: 'linear-gradient(180deg, #0E1013 0%, #14161B 52%, #0E1013 100%)',
        borderTop: '1px solid rgba(255, 255, 255, 0.08)',
        borderBottom: '1px solid rgba(255, 255, 255, 0.08)',
        overflowX: 'clip',
      }}
    >
      {/* Subtle Fluted Dark Stone Architectural Pillars (Left & Right) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 left-0 w-[26vw] max-w-[340px] opacity-60"
        style={{
          backgroundImage:
            'repeating-linear-gradient(90deg, rgba(255,255,255,0.024) 0px, rgba(255,255,255,0.024) 2px, rgba(0,0,0,0.38) 2px, rgba(0,0,0,0.38) 18px)',
          maskImage: 'linear-gradient(to right, black 0%, transparent 100%)',
          WebkitMaskImage: 'linear-gradient(to right, black 0%, transparent 100%)',
        }}
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 right-0 w-[26vw] max-w-[340px] opacity-60"
        style={{
          backgroundImage:
            'repeating-linear-gradient(90deg, rgba(255,255,255,0.024) 0px, rgba(255,255,255,0.024) 2px, rgba(0,0,0,0.38) 2px, rgba(0,0,0,0.38) 18px)',
          maskImage: 'linear-gradient(to left, black 0%, transparent 100%)',
          WebkitMaskImage: 'linear-gradient(to left, black 0%, transparent 100%)',
        }}
      />

      {/* Museum-Grade Volumetric Spotlighting: Top-Left Beam & Grazing Backlight */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
        <div
          className="absolute -top-24 -left-16 w-[78vw] max-w-[880px] h-[680px] -rotate-12"
          style={{
            background:
              'radial-gradient(ellipse 65% 55% at 32% 28%, rgba(255, 235, 205, 0.08) 0%, rgba(255, 235, 205, 0.025) 48%, transparent 78%)',
          }}
        />
        <div
          className="absolute left-1/2 top-[60%] -translate-x-1/2 -translate-y-1/2 w-[780px] max-w-[92vw] h-[440px] rounded-full"
          style={{
            background:
              'radial-gradient(ellipse at center, rgba(212, 190, 152, 0.13) 0%, rgba(192, 166, 120, 0.04) 46%, transparent 74%)',
          }}
        />
      </div>

      {/* Ultra-Subtle 2% Matte Film Grain Overlay */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-[0.02]"
        style={{
          backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E")`,
        }}
      />

      <div className="relative z-10 max-w-[1200px] mx-auto w-full">
        {/* Refined Editorial Header */}
        <Reveal>
          <div className="max-w-[640px] mx-auto text-center mb-8 sm:mb-10">
            <div
              className="inline-flex items-center justify-center gap-2.5 text-[10.5px] sm:text-[11px] uppercase tracking-[0.22em] text-[#C0A678] font-medium"
              style={{ fontFamily: "'IBM Plex Mono', monospace" }}
            >
              <span className="w-5 h-px bg-[#C0A678]/60" aria-hidden="true" />
              <span>Selected Work / Digital Engineering</span>
              <span className="w-5 h-px bg-[#C0A678]/60" aria-hidden="true" />
            </div>

            <h2
              id="folio-heading"
              className="mt-4 text-[#FAF7F2] font-normal tracking-[-0.025em]"
              style={{
                fontFamily: "'Fraunces', serif",
                fontSize: 'clamp(28px, 3.4vw, 44px)',
                lineHeight: 1.15,
              }}
            >
              Built for{' '}
              <span className="italic text-[#FAF7F2]">real-world business.</span>
            </h2>

            <p
              className="mt-3.5 text-[14px] sm:text-[14.5px] leading-[1.65] text-[#B2B8BF] max-w-[480px] mx-auto"
              style={{ fontFamily: "'Inter', sans-serif" }}
            >
              A selection of digital platforms, business systems and software experiences engineered by DuoKarma.
            </p>
          </div>
        </Reveal>

        {/* Centered Interactive 3D DuoKarma Monograph on Honed Stone Ledge */}
        <div className="w-full relative pb-8">
          {/* Razor-sharp contact shadow on the stone pedestal */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute left-1/2 bottom-9 -translate-x-1/2 w-[260px] sm:w-[320px] h-4 rounded-full z-10"
            style={{
              background:
                'radial-gradient(ellipse at center, rgba(0, 0, 0, 0.88) 0%, rgba(0, 0, 0, 0.42) 55%, transparent 82%)',
              filter: 'blur(4px)',
            }}
          />

          <div className="relative z-20">
            {shouldMountBook ? (
              <Suspense fallback={<div className="h-[320px] sm:h-[360px] md:h-[400px]" aria-hidden="true" />}>
                <FolioBook3D />
              </Suspense>
            ) : (
              <div className="h-[320px] sm:h-[360px] md:h-[400px]" aria-hidden="true" />
            )}
          </div>

          {/* Dark Honed Architectural Basalt Ledge / Pedestal */}
          <div
            aria-hidden="true"
            className="pointer-events-none relative z-0 mx-auto max-w-[920px] h-10 -mt-10 rounded-t-sm"
            style={{
              background:
                'linear-gradient(180deg, #1E2026 0%, #121418 36%, #0B0C0F 100%)',
              borderTop: '1px solid rgba(255, 245, 228, 0.14)',
              boxShadow:
                '0 -12px 32px -12px rgba(255, 235, 205, 0.06), 0 18px 36px -12px rgba(0, 0, 0, 0.85)',
            }}
          />

          {/* Understated Bottom-Right Brand Mark Badge */}
          <div
            aria-hidden="true"
            className="hidden sm:flex items-center gap-2 absolute right-2 bottom-0 text-[10px] tracking-[0.2em] uppercase text-[#C0A678]/65"
            style={{ fontFamily: "'IBM Plex Mono', monospace" }}
          >
            <span className="w-1.5 h-1.5 rounded-full bg-[#C0A678]/60" />
            <span>DuoKarma Archive</span>
          </div>
        </div>
      </div>
    </section>
  );
}
