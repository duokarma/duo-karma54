import { Reveal } from './ui/Reveal';
import { FolioBook3D } from './magazine/FolioBook3D';

export function MagazineSection() {
  return (
    <section
      id="folio"
      className="relative px-[5%] py-20 sm:py-28 lg:py-32"
      style={{
        background: '#F5F1E8',
        borderTop: '1px solid #DFD6C6',
        borderBottom: '1px solid #DFD6C6',
        overflowX: 'clip',
      }}
    >
      <div className="max-w-[1200px] mx-auto w-full">
        {/* Refined Editorial Header */}
        <Reveal>
          <div className="max-w-[540px] mx-auto text-center mb-8 sm:mb-10">
            <div
              className="inline-flex items-center justify-center gap-2.5 text-[10.5px] sm:text-[11px] uppercase tracking-[0.2em] text-[#8C7250] font-medium"
              style={{ fontFamily: "'IBM Plex Mono', monospace" }}
            >
              <span className="w-5 h-px bg-[#8C7250]/60" aria-hidden="true" />
              <span>Selected Work / Digital Engineering</span>
              <span className="w-5 h-px bg-[#8C7250]/60" aria-hidden="true" />
            </div>

            <h2
              className="mt-4 text-[#1E1D1B] font-normal tracking-[-0.02em]"
              style={{
                fontFamily: "'Fraunces', serif",
                fontSize: 'clamp(26px, 2.7vw, 38px)',
                lineHeight: 1.18,
              }}
            >
              Built for real-world business.
            </h2>

            <p
              className="mt-3.5 text-[14px] sm:text-[14.5px] leading-[1.65] text-[#5A564E] max-w-[440px] mx-auto"
              style={{ fontFamily: "'Inter', sans-serif" }}
            >
              A selection of digital platforms, business systems and software experiences engineered by DuoKarma.
            </p>
          </div>
        </Reveal>

        {/* Centered Interactive 3D Hardcover Folio Book */}
        <div className="w-full relative">
          <FolioBook3D />
        </div>
      </div>
    </section>
  );
}
