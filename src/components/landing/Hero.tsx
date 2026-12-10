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
      className="relative w-full min-h-[100dvh] overflow-hidden bg-[#111318] flex items-center"
      style={{ fontFamily: "'Inter', sans-serif" }}
    >
      {/* Layer 1: Preserved Homepage Background Video */}
      <div className="absolute inset-0 z-0 bg-[#111318]">
        <video
          ref={videoRef}
          src="/homepage.mp4"
          preload="metadata"
          autoPlay
          loop
          muted
          playsInline
          disablePictureInPicture
          className="absolute inset-0 w-full h-full object-cover object-center opacity-60 pointer-events-none"
          style={{ filter: 'contrast(1.03) brightness(0.92)' }}
        />

        {/* Balanced left-side contrast gradient keeping video clear on the right */}
        <div
          className="absolute inset-0 pointer-events-none hidden md:block"
          style={{
            background:
              'linear-gradient(96deg, rgba(17,19,24,0.88) 0%, rgba(17,19,24,0.64) 38%, rgba(17,19,24,0.20) 70%, rgba(17,19,24,0.32) 100%)',
          }}
        />
        <div
          className="absolute inset-0 pointer-events-none md:hidden"
          style={{
            background:
              'linear-gradient(180deg, rgba(17,19,24,0.62) 0%, rgba(17,19,24,0.78) 54%, rgba(17,19,24,0.94) 100%)',
          }}
        />

        {/* Subtle bottom transition into #111318 landing sections */}
        <div className="absolute inset-x-0 bottom-0 h-32 bg-gradient-to-t from-[#111318] via-[#111318]/60 to-transparent pointer-events-none" />
      </div>

      {/* Layer 2: Restrained Left-Aligned Editorial Composition */}
      <div className="relative z-10 w-full max-w-[1320px] mx-auto px-6 sm:px-10 md:px-14 pt-32 pb-24 sm:pt-36 sm:pb-24">
        <div className="max-w-[610px]">
          {/* Editorial Eyebrow with Hairline Rule */}
          <div className="flex items-center gap-3 mb-6">
            <span className="hidden sm:inline-block w-7 h-px bg-[#B9A078]/75 shrink-0" aria-hidden="true" />
            <p
              className="text-[10.5px] sm:text-[11px] tracking-[0.24em] uppercase text-[#B9A078] font-medium"
              style={{ fontFamily: "'IBM Plex Mono', monospace" }}
            >
              DUOKARMA · SOFTWARE PRODUCT COMPANY
            </p>
          </div>

          {/* Editorial Mixed Serif Headline */}
          <h1
            style={{
              fontFamily: "'Fraunces', serif",
              fontSize: 'clamp(2.35rem, 4.35vw, 3.95rem)',
              lineHeight: 1.07,
              letterSpacing: '-0.024em',
            }}
            className="text-[#F1F1EF] font-normal"
          >
            We build products.{' '}
            <span className="block italic font-light text-[#B9A078] mt-1">
              We engineer possibilities.
            </span>
          </h1>

          {/* Supporting Copy */}
          <p className="mt-6 sm:mt-7 text-[15.5px] sm:text-[16.5px] text-[#AAB4C2] leading-[1.7] font-normal max-w-[520px]">
            From SaaS platforms to intelligent digital ecosystems, we design, develop and scale software products engineered for performance, evolution and limitless potential.
          </p>

          {/* Refined Editorial CTAs */}
          <div className="mt-9 sm:mt-11 flex flex-wrap items-center gap-5 sm:gap-8">
            <button
              type="button"
              onClick={() => scrollToSection('work')}
              className="group inline-flex items-center justify-center gap-3 h-11 px-7 rounded-full bg-[#B9A078] hover:bg-[#CBB591] text-[#111318] text-[13.5px] font-semibold tracking-[0.01em] transition-all duration-300 active:scale-[0.98] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B9A078]"
            >
              <span>Explore Our Work</span>
              <ArrowRight
                size={15}
                strokeWidth={1.75}
                className="transition-transform duration-300 group-hover:translate-x-1"
              />
            </button>

            <button
              type="button"
              onClick={() => scrollToSection('contact')}
              className="group inline-flex items-center gap-2 py-2.5 text-[13.5px] font-medium tracking-[0.015em] text-[#F1F1EF] hover:text-[#F1F1EF] border-b border-[#292D35] hover:border-[#B9A078] transition-all duration-300 active:translate-y-px cursor-pointer focus-visible:outline-none focus-visible:border-[#B9A078]"
            >
              <span>Start a Conversation</span>
              <ArrowRight
                size={14}
                strokeWidth={1.65}
                className="text-[#B9A078] opacity-85 group-hover:opacity-100 group-hover:translate-x-1 transition-all duration-300"
              />
            </button>
          </div>

          {/* Brand Tagline */}
          <p
            className="mt-8 pt-5 border-t border-[#292D35] max-w-[260px] text-[10px] sm:text-[10.5px] tracking-[0.28em] uppercase text-[#AAB4C2]"
            style={{ fontFamily: "'IBM Plex Mono', monospace" }}
          >
            YOUR VISION, ENGINEERED.
          </p>
        </div>
      </div>
    </section>
  );
});
