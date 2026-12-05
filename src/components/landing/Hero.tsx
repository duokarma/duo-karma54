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
      className="relative w-full min-h-[100dvh] overflow-hidden bg-[#070A10] flex items-center"
      style={{ fontFamily: "'Inter', sans-serif" }}
    >
      {/* Layer 1: Preserved Background Video */}
      <div className="absolute inset-0 z-0 bg-[#070A10]">
        <video
          ref={videoRef}
          src="/homepage.mp4"
          autoPlay
          loop
          muted
          playsInline
          disablePictureInPicture
          className="absolute inset-0 w-full h-full object-cover object-center opacity-55 pointer-events-none"
          style={{ filter: 'contrast(1.04) brightness(0.9)' }}
        />

        {/* Balanced left-side editorial contrast scrim leaving right video area open on desktop */}
        <div
          className="absolute inset-0 pointer-events-none hidden md:block"
          style={{
            background:
              'linear-gradient(90deg, rgba(7,10,16,0.90) 0%, rgba(7,10,16,0.74) 44%, rgba(7,10,16,0.26) 78%, rgba(7,10,16,0.38) 100%)',
          }}
        />
        <div
          className="absolute inset-0 pointer-events-none md:hidden"
          style={{
            background:
              'linear-gradient(180deg, rgba(7,10,16,0.68) 0%, rgba(7,10,16,0.82) 55%, rgba(7,10,16,0.92) 100%)',
          }}
        />

        {/* Soft bottom seam into #0A0A09 landing surface */}
        <div className="absolute inset-x-0 bottom-0 h-36 bg-gradient-to-t from-[#0A0A09] via-[#0A0A09]/65 to-transparent pointer-events-none" />
      </div>

      {/* Layer 2: Balanced Left-Aligned Editorial Composition */}
      <div className="relative z-10 w-full max-w-[1280px] mx-auto px-5 sm:px-8 md:px-12 pt-24 pb-28 sm:pt-32 sm:pb-24">
        <div className="max-w-[640px]">
          {/* Eyebrow */}
          <p
            className="text-[11px] sm:text-[11.5px] tracking-[0.2em] uppercase text-[#C5A46D] font-medium mb-5 sm:mb-6"
            style={{ fontFamily: "'IBM Plex Mono', monospace" }}
          >
            SOFTWARE ENGINEERING / SAAS / DIGITAL PRODUCTS
          </p>

          {/* Headline */}
          <h1
            style={{
              fontFamily: "'Fraunces', serif",
              fontSize: 'clamp(2.25rem, 4.5vw, 4.1rem)',
              lineHeight: 1.08,
              letterSpacing: '-0.02em',
            }}
            className="text-[#F5F2EB] font-normal"
          >
            We build software{' '}
            <span className="italic text-[#C5A46D]">
              that moves businesses forward.
            </span>
          </h1>

          {/* Supporting Copy */}
          <p className="mt-6 text-[15.5px] sm:text-[17px] text-[#C8C3B8] leading-[1.65] font-normal max-w-[540px]">
            From business operations to customer experiences, we design and engineer scalable software products that solve real problems and create lasting business value.
          </p>

          {/* CTAs */}
          <div className="mt-8 sm:mt-10 flex flex-col sm:flex-row sm:items-center gap-3.5 sm:gap-4">
            <button
              type="button"
              onClick={() => scrollToSection('work')}
              className="inline-flex items-center justify-center gap-2 bg-[#C5A46D] hover:bg-[#D5B57E] text-[#080B12] text-[14px] font-medium px-6 py-3 rounded-[4px] transition-colors duration-200 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C5A46D]"
            >
              <span>Explore Our Work</span>
              <ArrowRight size={15} strokeWidth={1.75} />
            </button>

            <button
              type="button"
              onClick={() => scrollToSection('contact')}
              className="inline-flex items-center justify-center bg-[#080B12]/45 hover:bg-white/[0.06] text-[#F4F1EA] border border-white/25 hover:border-[#C5A46D]/70 text-[14px] font-medium px-6 py-3 rounded-[4px] transition-colors duration-200 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C5A46D]"
            >
              <span>Start a Conversation</span>
            </button>
          </div>
        </div>
      </div>
    </section>
  );
});
