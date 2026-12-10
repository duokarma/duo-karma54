import React, { useEffect, useRef } from 'react';
import { ArrowRight } from 'lucide-react';

export const Hero = React.memo(function Hero() {
  const videoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    if (videoRef.current) {
      videoRef.current.defaultMuted = true;
      videoRef.current.muted = true;
      videoRef.current.play().catch(() => {});
    }
  }, []);

  const scrollToSection = (id: string) => {
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <section
      className="relative w-full min-h-[100dvh] overflow-hidden flex items-center border-b border-[#E3DCCD]"
      style={{
        fontFamily: "'Inter', sans-serif",
        background:
          'radial-gradient(ellipse 85% 70% at 82% 28%, #EFE9DB 0%, #F6F2E9 62%, #F3EFE5 100%)',
      }}
    >
      {/* Subtle architectural hairline grid accent */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 right-[8%] w-px bg-[#E3DCCD]/80 hidden lg:block"
      />

      <div className="relative z-10 w-full max-w-[1320px] mx-auto px-6 sm:px-10 md:px-14 pt-28 pb-20 sm:pt-32 sm:pb-24">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-10 items-center">
          {/* Left Column: Editorial Identity */}
          <div className="lg:col-span-7 max-w-[640px]">
            <div className="flex items-center gap-3 mb-6">
              <span className="hidden sm:inline-block w-7 h-px bg-[#8C6F47] shrink-0" aria-hidden="true" />
              <p
                className="text-[10.5px] sm:text-[11px] tracking-[0.24em] uppercase text-[#8C6F47] font-medium"
                style={{ fontFamily: "'IBM Plex Mono', monospace" }}
              >
                DUOKARMA · SOFTWARE ENGINEERING STUDIO
              </p>
            </div>

            <h1
              style={{
                fontFamily: "'Fraunces', serif",
                fontSize: 'clamp(2.55rem, 4.7vw, 4.35rem)',
                lineHeight: 1.06,
                letterSpacing: '-0.025em',
              }}
              className="text-[#181714] font-normal"
            >
              We build products.{' '}
              <span className="block italic font-light text-[#8C6F47] mt-1">
                We engineer possibilities.
              </span>
            </h1>

            <p className="mt-6 sm:mt-7 text-[15.5px] sm:text-[17px] text-[#4C4840] leading-[1.72] font-normal max-w-[540px]">
              As a software engineering studio, we design, develop and scale digital products alongside complete business management systems built around real operations.
            </p>

            {/* Editorial CTAs */}
            <div className="mt-9 sm:mt-11 flex flex-wrap items-center gap-5 sm:gap-8">
              <button
                type="button"
                onClick={() => scrollToSection('folio')}
                className="group inline-flex items-center justify-center gap-3 h-11 px-7 rounded-full bg-[#181714] hover:bg-[#2C2A25] text-[#F6F2E9] text-[13.5px] font-semibold tracking-[0.01em] transition-all duration-300 active:scale-[0.98] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8C6F47]"
              >
                <span>Explore Our Work</span>
                <ArrowRight
                  size={15}
                  strokeWidth={1.75}
                  className="text-[#D4BE98] transition-transform duration-300 group-hover:translate-x-1"
                />
              </button>

              <button
                type="button"
                onClick={() => scrollToSection('footer')}
                className="group inline-flex items-center gap-2 py-2.5 text-[13.5px] font-medium tracking-[0.015em] text-[#181714] hover:text-[#8C6F47] border-b border-[#CFC6B4] hover:border-[#8C6F47] transition-all duration-300 active:translate-y-px cursor-pointer focus-visible:outline-none focus-visible:border-[#8C6F47]"
              >
                <span>Start a Conversation</span>
                <ArrowRight
                  size={14}
                  strokeWidth={1.65}
                  className="text-[#8C6F47] group-hover:translate-x-1 transition-transform duration-300"
                />
              </button>
            </div>

            <p
              className="mt-9 pt-5 border-t border-[#DED6C6] max-w-[260px] text-[10px] sm:text-[10.5px] tracking-[0.26em] uppercase text-[#6E675B]"
              style={{ fontFamily: "'IBM Plex Mono', monospace" }}
            >
              YOUR VISION, ENGINEERED.
            </p>
          </div>

          {/* Right Column: Curated Architectural Showreel Frame */}
          <div className="lg:col-span-5">
            <div className="rounded-2xl border border-[#DDD4C3] bg-[#EDE6D7] p-1.5 sm:p-2 shadow-[0_24px_54px_-24px_rgba(32,27,18,0.20)]">
              <div className="relative aspect-[4/3] sm:aspect-[16/11] lg:aspect-[6/5] rounded-xl overflow-hidden bg-[#181714]">
                <video
                  ref={videoRef}
                  src="/homepage.mp4"
                  preload="metadata"
                  autoPlay
                  loop
                  muted
                  playsInline
                  disablePictureInPicture
                  className="w-full h-full object-cover object-center lg:object-[50%_52%] scale-[1.16] sm:scale-[1.18] lg:scale-[1.2] origin-center opacity-95 pointer-events-none"
                />
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0"
                  style={{
                    background:
                      'linear-gradient(180deg, rgba(24,23,20,0.04) 55%, rgba(24,23,20,0.42) 100%)',
                  }}
                />
              </div>
              <div
                className="pt-2 sm:pt-2.5 pb-0.5 px-1.5 flex items-center justify-between text-[10.5px] uppercase tracking-[0.16em] text-[#5F584D]"
                style={{ fontFamily: "'IBM Plex Mono', monospace" }}
              >
                <span className="flex items-center gap-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#8C6F47]" />
                  DIGITAL PLATFORMS &amp; SYSTEMS
                </span>
                <span>STUDIO // DK</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
});
