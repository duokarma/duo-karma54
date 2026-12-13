import React, { Suspense, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { Reveal } from './ui/Reveal';
import { FOLIO_PROJECTS } from './magazine/folio-projects';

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
      className="relative px-[5%] py-20 sm:py-28 lg:py-32"
      style={{
        background: 'linear-gradient(180deg, #212328 0%, #24262B 52%, #1E2025 100%)',
        borderTop: '1px solid rgba(255, 255, 255, 0.08)',
        borderBottom: '1px solid rgba(255, 255, 255, 0.08)',
        overflowX: 'clip',
      }}
    >
      {/* Subtle ambient studio lighting & depth behind the 3D book */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
        <div
          className="absolute left-1/2 top-[56%] -translate-x-1/2 -translate-y-1/2 w-[920px] max-w-[95vw] h-[560px] rounded-full"
          style={{
            background:
              'radial-gradient(ellipse at center, rgba(212, 190, 152, 0.13) 0%, rgba(255, 255, 255, 0.04) 42%, transparent 74%)',
          }}
        />
      </div>

      <div className="relative z-10 max-w-[1200px] mx-auto w-full">
        {/* Refined Editorial Header */}
        <Reveal>
          <div className="max-w-[560px] mx-auto text-center mb-8 sm:mb-10">
            <div
              className="inline-flex items-center justify-center gap-2.5 text-[10.5px] sm:text-[11px] uppercase tracking-[0.2em] text-[#CBB591] font-medium"
              style={{ fontFamily: "'IBM Plex Mono', monospace" }}
            >
              <span className="w-5 h-px bg-[#CBB591]/55" aria-hidden="true" />
              <span>Selected Work / Digital Engineering</span>
              <span className="w-5 h-px bg-[#CBB591]/55" aria-hidden="true" />
            </div>

            <h2
              className="mt-4 text-[#F5F1E8] font-normal tracking-[-0.02em]"
              style={{
                fontFamily: "'Fraunces', serif",
                fontSize: 'clamp(26px, 2.7vw, 38px)',
                lineHeight: 1.18,
              }}
            >
              Built for real-world business.
            </h2>

            <p
              className="mt-3.5 text-[14px] sm:text-[14.5px] leading-[1.65] text-[#B8BCC4] max-w-[440px] mx-auto"
              style={{ fontFamily: "'Inter', sans-serif" }}
            >
              A selection of digital platforms, business systems and software experiences engineered by DuoKarma.
            </p>
          </div>
        </Reveal>

        {/* Centered Interactive 3D Hardcover Folio Book */}
        <div className="w-full relative">
          {/* Soft ambient ground shadow beneath the book */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute left-1/2 bottom-10 -translate-x-1/2 w-[78%] max-w-[740px] h-24 rounded-full"
            style={{
              background:
                'radial-gradient(ellipse at center, rgba(0, 0, 0, 0.56) 0%, rgba(0, 0, 0, 0.24) 55%, transparent 80%)',
              filter: 'blur(12px)',
            }}
          />
          {shouldMountBook ? (
            <Suspense fallback={<div className="h-[320px] sm:h-[360px] md:h-[400px]" aria-hidden="true" />}>
              <FolioBook3D />
            </Suspense>
          ) : (
            <div className="h-[320px] sm:h-[360px] md:h-[400px]" aria-hidden="true" />
          )}

          {/* Crawlable & screen-reader accessible HTML links to full case studies */}
          <div className="mt-6 flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-[12px] text-[#CBB591]" style={{ fontFamily: "'IBM Plex Mono', monospace" }}>
            <Link to="/work" className="underline underline-offset-4 hover:text-[#FAF8F2] transition-colors">
              View All Case Studies →
            </Link>
            {FOLIO_PROJECTS.map((p) => (
              <Link
                key={p.id}
                to={`/work/${p.id}`}
                className="text-[#A2AAB7] hover:text-[#FAF8F2] transition-colors"
              >
                {p.name}
              </Link>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
