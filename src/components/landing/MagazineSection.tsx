import React, { Suspense, useEffect, useRef, useState } from 'react';

const FolioSection = React.lazy(() => import('../folio/FolioSection'));

function FolioPlaceholder() {
  return (
    <section
      id="folio"
      className="relative bg-[#0a0806] text-[#e9e2d3] min-h-[72vh] flex flex-col items-center justify-center"
      style={{
        borderTop: '1px solid rgba(201, 164, 92, 0.14)',
        borderBottom: '1px solid rgba(201, 164, 92, 0.14)',
      }}
      aria-label="Loading DuoKarma Engineering Folio"
    >
      <div
        className="text-[11px] uppercase tracking-[0.26em] text-[#c9a45c]/70"
        style={{ fontFamily: "'IBM Plex Mono', monospace" }}
      >
        Preparing Engineering Folio…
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
          <FolioSection />
        </Suspense>
      ) : (
        <FolioPlaceholder />
      )}
    </div>
  );
}
