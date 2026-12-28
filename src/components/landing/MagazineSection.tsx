import React, { Suspense, useEffect, useRef, useState } from 'react';

const SelectedWorkShowcase = React.lazy(() => import('../folio/SelectedWorkShowcase'));

function FolioPlaceholder() {
  return (
    <section
      id="folio"
      tabIndex={-1}
      className="relative z-[2] bg-[#0A0B0E] text-[#F2EFE8] min-h-[720px] flex flex-col items-center justify-center px-[5%]"
      aria-label="Loading selected work"
    >
      <div
        className="text-[14px] text-[#A6A198]"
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
      { rootMargin: '2600px 0px' }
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
