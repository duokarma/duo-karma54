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
      className="relative px-[5%] py-20 sm:py-28 lg:py-32"
      style={{
        background: 'linear-gradient(180deg, #0A0E19 0%, #111622 50%, #0B0F1A 100%)',
        borderTop: '1px solid rgba(255, 255, 255, 0.08)',
        borderBottom: '1px solid rgba(255, 255, 255, 0.08)',
        overflowX: 'clip',
      }}
    >
      {/* Subtle Ambient Studio Lighting: Navy Depth & Muted Gold */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
        <div
          className="absolute left-1/2 top-[56%] -translate-x-1/2 -translate-y-1/2 w-[960px] max-w-[95vw] h-[560px] rounded-full"
          style={{
            background:
              'radial-gradient(ellipse at center, rgba(212, 190, 152, 0.14) 0%, rgba(59, 130, 246, 0.06) 44%, transparent 74%)',
          }}
        />
      </div>

      <div className="relative z-10 max-w-[1200px] mx-auto w-full">
        {/* Refined Editorial Header */}
        <Reveal>
          <div className="max-w-[600px] mx-auto text-center mb-8 sm:mb-10">
            <div
              className="inline-flex items-center justify-center gap-2.5 text-[10.5px] sm:text-[11px] uppercase tracking-[0.2em] text-[#D4BE98] font-medium"
              style={{ fontFamily: "'IBM Plex Mono', monospace" }}
            >
              <span className="w-5 h-px bg-[#D4BE98]/60" aria-hidden="true" />
              <span>Selected Work / Digital Engineering</span>
              <span className="w-5 h-px bg-[#D4BE98]/60" aria-hidden="true" />
            </div>

            <h2
              id="folio-heading"
              className="mt-4 text-[#F8FAFC] font-normal tracking-[-0.025em]"
              style={{
                fontFamily: "'Fraunces', serif",
                fontSize: 'clamp(28px, 3.4vw, 42px)',
                lineHeight: 1.15,
              }}
            >
              Built for{' '}
              <span className="italic text-[#DFC8A2]">real-world business.</span>
            </h2>

            <p
              className="mt-3.5 text-[14px] sm:text-[14.5px] leading-[1.65] text-[#B8BCC4] max-w-[460px] mx-auto"
              style={{ fontFamily: "'Inter', sans-serif" }}
            >
              A selection of digital platforms, business systems and software experiences engineered by DuoKarma.
            </p>
          </div>
        </Reveal>

        {/* Centered Interactive 3D DuoKarma Engineering Book */}
        <div className="w-full relative">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute left-1/2 bottom-10 -translate-x-1/2 w-[78%] max-w-[740px] h-24 rounded-full"
            style={{
              background:
                'radial-gradient(ellipse at center, rgba(0, 0, 0, 0.62) 0%, rgba(0, 0, 0, 0.28) 55%, transparent 80%)',
              filter: 'blur(14px)',
            }}
          />
          {shouldMountBook ? (
            <Suspense fallback={<div className="h-[320px] sm:h-[360px] md:h-[400px]" aria-hidden="true" />}>
              <FolioBook3D />
            </Suspense>
          ) : (
            <div className="h-[320px] sm:h-[360px] md:h-[400px]" aria-hidden="true" />
          )}
        </div>
      </div>
    </section>
  );
}
