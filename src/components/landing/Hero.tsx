import React, { useEffect, useRef, useState } from 'react';
import { ArrowRight } from 'lucide-react';
import { trackSeoEvent } from '@/lib/analytics';

export const Hero = React.memo(function Hero() {
  const sectionRef = useRef<HTMLElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);

  const [isMobile, setIsMobile] = useState(() =>
    typeof window !== 'undefined' ? window.matchMedia('(max-width: 767px)').matches : false
  );
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(() =>
    typeof window !== 'undefined'
      ? window.matchMedia('(prefers-reduced-motion: reduce)').matches
      : false
  );
  const [videoReady, setVideoReady] = useState(false);
  const [videoFailed, setVideoFailed] = useState(false);

  useEffect(() => {
    const mobileMq = window.matchMedia('(max-width: 767px)');
    const motionMq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const onMobileChange = (e: MediaQueryListEvent) => setIsMobile(e.matches);
    const onMotionChange = (e: MediaQueryListEvent) => setPrefersReducedMotion(e.matches);

    mobileMq.addEventListener('change', onMobileChange);
    motionMq.addEventListener('change', onMotionChange);
    return () => {
      mobileMq.removeEventListener('change', onMobileChange);
      motionMq.removeEventListener('change', onMotionChange);
    };
  }, []);

  const videoSrc = isMobile ? '/homepage-mobile.mp4' : '/homepage.mp4';

  useEffect(() => {
    const video = videoRef.current;
    const section = sectionRef.current;
    if (!video || !section || prefersReducedMotion || videoFailed) return;

    video.defaultMuted = true;
    video.muted = true;
    video.setAttribute('muted', '');
    setVideoReady(false);

    let interactionBound = false;
    const removeInteractionRetry = () => {
      if (!interactionBound) return;
      interactionBound = false;
      window.removeEventListener('pointerdown', retryPlay);
      window.removeEventListener('scroll', retryPlay);
    };

    const retryPlay = () => {
      removeInteractionRetry();
      video.muted = true;
      video.play().catch(() => {});
    };

    const attemptPlay = () => {
      video.muted = true;
      const playPromise = video.play();
      if (playPromise && typeof playPromise.catch === 'function') {
        playPromise.catch(() => {
          if (!interactionBound) {
            interactionBound = true;
            window.addEventListener('pointerdown', retryPlay, { once: true, passive: true });
            window.addEventListener('scroll', retryPlay, { once: true, passive: true });
          }
        });
      }
    };

    attemptPlay();

    if (typeof IntersectionObserver === 'undefined') {
      return () => removeInteractionRetry();
    }

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (!entry) return;
        if (entry.isIntersecting) {
          attemptPlay();
        } else {
          video.pause();
        }
      },
      { threshold: 0.1 }
    );

    observer.observe(section);
    return () => {
      observer.disconnect();
      removeInteractionRetry();
    };
  }, [videoSrc, prefersReducedMotion, videoFailed]);

  const scrollToSection = (id: string) => {
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <section
      ref={sectionRef}
      className="relative w-full min-h-[clamp(520px,82svh,680px)] md:min-h-[100dvh] overflow-hidden flex items-center bg-[#0A0B0E]"
      style={{ fontFamily: "'Inter', sans-serif" }}
    >
      {/* Full-Bleed Background Media Layer (CSS + Poster Fallback + Video) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-0 overflow-hidden bg-[#0A0B0E]"
        style={{
          backgroundImage: "url('/homepage-poster.webp')",
          backgroundSize: 'cover',
          backgroundPosition: 'center',
          backgroundRepeat: 'no-repeat',
        }}
      >
        <img
          src="/homepage-poster.webp"
          alt=""
          width={1280}
          height={720}
          decoding="async"
          fetchPriority="high"
          draggable={false}
          className="absolute inset-0 w-full h-full object-cover object-center select-none"
        />

        {!prefersReducedMotion && !videoFailed && (
          <video
            ref={videoRef}
            key={videoSrc}
            poster="/homepage-poster.webp"
            preload="metadata"
            autoPlay
            loop
            muted
            playsInline
            disablePictureInPicture
            onCanPlay={() => setVideoReady(true)}
            onError={() => setVideoFailed(true)}
            style={{ transform: 'translateZ(0)' }}
            className={`absolute inset-0 w-full h-full object-cover object-center lg:object-[58%_50%] transition-opacity duration-500 ${
              videoReady ? 'opacity-100' : 'opacity-0'
            }`}
          >
            <source src={videoSrc} type="video/mp4" />
          </video>
        )}

        {/* Restrained mobile scrim for clear text legibility over portrait footage */}
        <div
          className="absolute inset-0 md:hidden"
          style={{
            background:
              'linear-gradient(180deg, rgba(8, 13, 24, 0.72) 0%, rgba(10, 17, 32, 0.56) 52%, rgba(8, 13, 24, 0.78) 100%)',
          }}
        />

        {/* Subtle dark-blue directional scrim: crisp headline contrast without muddying the footage */}
        <div
          className="hidden md:block absolute inset-0"
          style={{
            background:
              'linear-gradient(96deg, rgba(8, 13, 24, 0.78) 0%, rgba(10, 17, 32, 0.48) 40%, rgba(10, 17, 32, 0.10) 74%, rgba(8, 13, 24, 0.22) 100%)',
          }}
        />
        <div
          className="hidden md:block absolute inset-0"
          style={{
            background:
              'linear-gradient(180deg, rgba(8, 13, 24, 0.34) 0%, rgba(8, 13, 24, 0) 22%, rgba(8, 13, 24, 0) 76%, rgba(10, 11, 14, 0.65) 100%)',
          }}
        />
        {/* Subtle dark-to-#0A0B0E bottom edge shadow */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 h-[110px] sm:h-[140px] z-[2]"
          style={{
            background:
              'linear-gradient(180deg, rgba(10, 11, 14, 0) 0%, rgba(10, 11, 14, 0.55) 58%, #0A0B0E 100%)',
          }}
        />
      </div>

      {/* Foreground Editorial Content */}
      <div className="relative z-10 w-full max-w-[1320px] mx-auto px-5 sm:px-10 md:px-14 pt-24 pb-12 sm:pt-32 sm:pb-20 md:pt-36 md:pb-24">
        <div className="max-w-[660px]">
          <h1
            style={{
              fontFamily: "'Fraunces', serif",
              fontSize: 'clamp(1.88rem, 5vw, 4.5rem)',
              lineHeight: 1.07,
              letterSpacing: '-0.025em',
            }}
            className="text-[#FAF8F2] font-normal"
          >
            We build products.{' '}
            <span className="block italic font-light text-[#DFC8A2] mt-1">
              We engineer possibilities.
            </span>
          </h1>

          <p className="mt-4 sm:mt-6 md:mt-7 text-[14.5px] sm:text-[16.5px] md:text-[17.5px] text-[#D7DCE4] leading-[1.62] sm:leading-[1.72] font-normal max-w-[540px]">
            As a technology and software engineering company, we design, develop and scale software products, SaaS platforms, web applications, and custom business management systems built around real operations.
          </p>

          {/* Editorial CTAs */}
          <div className="mt-7 sm:mt-9 md:mt-11 flex flex-wrap items-center gap-4 sm:gap-8">
            <button
              type="button"
              onClick={() => {
                trackSeoEvent('project_click', { source: 'hero_explore_work' });
                scrollToSection('folio');
              }}
              style={{ touchAction: 'manipulation' }}
              className="group inline-flex items-center justify-center gap-2.5 sm:gap-3 h-10 sm:h-11 px-5 sm:px-7 rounded-full bg-[#FAF8F2] hover:bg-[#EFE9DC] text-[#111520] text-[13px] sm:text-[13.5px] font-semibold tracking-[0.01em] transition-all duration-300 active:scale-[0.98] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4BE98]"
            >
              <span>Explore Our Work</span>
              <ArrowRight
                size={15}
                strokeWidth={1.75}
                className="text-[#7A5E39] transition-transform duration-300 group-hover:translate-x-1"
              />
            </button>

            <button
              type="button"
              onClick={() => {
                trackSeoEvent('contact_click', { method: 'cta', location: 'hero_section' });
                scrollToSection('footer');
              }}
              style={{ touchAction: 'manipulation' }}
              className="group inline-flex items-center gap-2 py-2 sm:py-2.5 text-[13px] sm:text-[13.5px] font-medium tracking-[0.015em] text-[#FAF8F2] hover:text-[#DFC8A2] border-b border-white/30 hover:border-[#DFC8A2] transition-all duration-300 active:translate-y-px cursor-pointer focus-visible:outline-none focus-visible:border-[#DFC8A2]"
            >
              <span>Start a Conversation</span>
              <ArrowRight
                size={14}
                strokeWidth={1.65}
                className="text-[#DFC8A2] group-hover:translate-x-1 transition-transform duration-300"
              />
            </button>
          </div>

          <div className="mt-7 sm:mt-10 flex items-center gap-3">
            <span
              className="inline-block w-5 sm:w-6 h-px bg-[#DFC8A2]/80 shrink-0"
              aria-hidden="true"
            />
            <p
              className="text-[11px] sm:text-[13px] font-medium tracking-[0.2em] sm:tracking-[0.26em] uppercase text-[#DFC8A2]"
              style={{
                fontFamily: "'IBM Plex Mono', monospace",
                textShadow: '0 0 18px rgba(223, 200, 162, 0.25)',
              }}
            >
              YOUR VISION, ENGINEERED.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
});
