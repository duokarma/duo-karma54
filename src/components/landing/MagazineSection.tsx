import React, { Suspense, useEffect, useRef, useState } from 'react';

const SelectedWorkShowcase = React.lazy(() => import('../folio/SelectedWorkShowcase'));

function FolioPlaceholder() {
  return (
    <section
      id="folio"
      className="relative z-[2] bg-[#F5F6F7] text-[#0C1626] min-h-[70svh] flex flex-col items-center justify-center px-[5%]"
      aria-label="Loading selected work"
    >
      <div
        className="text-[16px] text-[#46505F]"
        style={{ fontFamily: "'Inter', sans-serif" }}
      >
        Loading selected work…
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
    <div ref={hostRef} id="folio-host">
      {shouldMount ? (
        <Suspense fallback={<FolioPlaceholder />}>
          <SelectedWorkShowcase />
        </Suspense>
      ) : (
        <FolioPlaceholder />
      )}
    </div>
  );
}
