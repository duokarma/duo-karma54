import { Eyebrow } from './ui/Eyebrow';
import { Reveal } from './ui/Reveal';
import { COLORS } from './ui/theme';
import { FolioBook3D } from './magazine/FolioBook3D';

export function MagazineSection() {
  return (
    <section
      id="folio"
      style={{
        background: COLORS.bg,
        padding: '96px 5%',
        position: 'relative',
        overflow: 'hidden',
      }}
    >
      <div className="max-w-[1240px] mx-auto w-full">
        {/* Section Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8 sm:mb-10">
          <Reveal>
            <div>
              <Eyebrow>Interactive 3D Portfolio</Eyebrow>
              <h2
                style={{
                  fontFamily: "'Fraunces', serif",
                  fontWeight: 400,
                  fontSize: 'clamp(32px, 4vw, 54px)',
                  color: COLORS.text,
                  lineHeight: 1.15,
                  marginTop: 14,
                  maxWidth: 680,
                }}
              >
                The DuoKarma Folio.
              </h2>
              <p
                style={{
                  fontFamily: "'Inter', sans-serif",
                  fontSize: 15,
                  color: COLORS.secondary,
                  lineHeight: 1.65,
                  marginTop: 14,
                  maxWidth: 580,
                }}
              >
                Open our interactive hardcover folio to explore production systems, architectures, and live interfaces engineered by DuoKarma.
              </p>
            </div>
          </Reveal>
        </div>

        {/* Interactive 3D Hardcover Folio Book */}
        <div className="w-full relative rounded-2xl bg-[#070B13] border border-[#292720] overflow-hidden shadow-2xl">
          <FolioBook3D />
        </div>
      </div>
    </section>
  );
}
