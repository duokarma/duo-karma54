import React, { Suspense, useEffect, useRef, useState } from 'react';

const CardShuffleShowcase = React.lazy(() => import('../folio/CardShuffleShowcase'));

function FolioPlaceholder() {
  return (
    <section
      id="folio"
      className="relative bg-[#090E1A] text-[#FAF8F2] min-h-[90svh] flex flex-col items-center justify-center"
      style={{
        borderTop: '1px solid rgba(197, 168, 128, 0.15)',
        borderBottom: '1px solid rgba(197, 168, 128, 0.15)',
      }}
      aria-label="Loading DuoKarma Selected Work"
    >
      <div
        className="text-[11px] uppercase tracking-[0.26em] text-[#C5A880]/75"
        style={{ fontFamily: "'IBM Plex Mono', monospace" }}
      >
        Loading Selected Work…
      </div>
    </section>
  );
}

export function MagazineSection() {
  const hostRef = useRef<HTMLDivElement>(null);
  const [shouldMount, setShouldMount] = useState(false);

  useEffect(() => {
    const el = hostRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') {
      setShouldMount(true);
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          setShouldMount(true);
          observer.disconnect();
        }
      },
      { rootMargin: '500px 0px' }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <div ref={hostRef}>
      {shouldMount ? (
        <Suspense fallback={<FolioPlaceholder />}>
          <CardShuffleShowcase />
        </Suspense>
      ) : (
        <FolioPlaceholder />
      )}
    </div>
  );
}
