import React, { useEffect, useRef, useState } from 'react';
import { ArrowRight } from 'lucide-react';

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

  // Desktop-only video playback — mobile renders a fast, deliberate static showcase (zero slideshow, zero 10 MB video download)
  useEffect(() => {
    if (isMobile) return;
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
  }, [isMobile, prefersReducedMotion, videoFailed]);

  const scrollToSection = (id: string) => {
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <section
      ref={sectionRef}
      className="relative w-full h-[100dvh] min-h-[600px] max-h-[980px] md:h-auto md:max-h-none md:min-h-[100dvh] overflow-hidden flex items-stretch md:items-center bg-[#0B0D12] border-b border-white/[0.08]"
      style={{ fontFamily: "'Inter', sans-serif" }}
    >
      {/* ── DESKTOP BACKGROUND MEDIA (>= 768px) — Preserved unchanged ── */}
      <div
        aria-hidden="true"
        className="hidden md:block pointer-events-none absolute inset-0 z-0 overflow-hidden bg-[#090E1A]"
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

        {!isMobile && !prefersReducedMotion && !videoFailed && (
          <video
            ref={videoRef}
            poster="/homepage-poster.webp"
            preload="auto"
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
            <source src="/homepage.mp4" type="video/mp4" />
          </video>
        )}

        <div
          className="absolute inset-0"
          style={{
            background:
              'linear-gradient(96deg, rgba(8, 13, 24, 0.78) 0%, rgba(10, 17, 32, 0.48) 40%, rgba(10, 17, 32, 0.10) 74%, rgba(8, 13, 24, 0.22) 100%)',
          }}
        />
        <div
          className="absolute inset-0"
          style={{
            background:
              'linear-gradient(180deg, rgba(8, 13, 24, 0.34) 0%, rgba(8, 13, 24, 0) 22%, rgba(8, 13, 24, 0) 80%, rgba(8, 13, 24, 0.45) 100%)',
          }}
        />
      </div>

      {/* ── MOBILE SUBTLE ARCHITECTURAL SURFACE (< 768px) — Zero video, zero slideshow ── */}
      <div
        aria-hidden="true"
        className="md:hidden pointer-events-none absolute inset-0 z-0"
        style={{
          background:
            'linear-gradient(180deg, #13110E 0%, #0C0E13 42%, #090B0F 100%)',
        }}
      />

      {/* ── MOBILE EDITORIAL HERO (< 768px) — Unified 100dvh composition with integrated TEN11 stage ── */}
      <div className="md:hidden relative z-10 w-full h-full flex flex-col justify-between pt-[74px] pb-[max(12px,env(safe-area-inset-bottom))]">
        <div className="px-5 shrink-0">
          <div className="flex items-center gap-2">
            <span className="inline-block w-4 h-px bg-[#C8A572]/80 shrink-0" aria-hidden="true" />
            <p
              className="m-0 text-[9.5px] min-[390px]:text-[10px] font-medium tracking-[0.15em] uppercase text-[#D7BD83]"
              style={{ fontFamily: "'IBM Plex Mono', monospace" }}
            >
              DuoKarma — Software Engineering &amp; AI
            </p>
          </div>

          <h1
            style={{
              fontFamily: "'Fraunces', serif",
              fontSize: 'clamp(1.68rem, 7.2vw, 2.3rem)',
              lineHeight: 1.07,
              letterSpacing: '-0.025em',
            }}
            className="mt-3 text-[#FAF8F2] font-normal"
          >
            <span className="block">We build products.</span>
            <span className="block italic font-light text-[#DFC8A2] mt-0.5">
              We engineer possibilities.
            </span>
          </h1>

          <p className="mt-2.5 text-[13.5px] min-[390px]:text-[14.25px] leading-[1.52] text-[#CFD5DF] max-w-[44ch]">
            We design, engineer, and scale custom digital products and complete business management systems built around real operations.
          </p>

          {/* Compact Side-by-Side CTAs */}
          <div className="mt-4 flex flex-wrap items-center gap-x-3.5 min-[390px]:gap-x-5 gap-y-2">
            <button
              type="button"
              onClick={() => scrollToSection('folio')}
              style={{ touchAction: 'manipulation' }}
              className="group inline-flex items-center justify-center gap-2 min-h-[42px] px-4 min-[390px]:px-5 rounded-full bg-[#FAF8F2] active:bg-[#EFE9DC] text-[#111520] text-[12.5px] min-[390px]:text-[13px] font-semibold tracking-[0.01em] transition-colors cursor-pointer"
            >
              <span>Explore Our Work</span>
              <ArrowRight size={14} strokeWidth={1.75} className="text-[#7A5E39]" />
            </button>

            <button
              type="button"
              onClick={() => scrollToSection('footer')}
              style={{ touchAction: 'manipulation' }}
              className="inline-flex items-center gap-1.5 min-h-[42px] py-1.5 text-[12.5px] min-[390px]:text-[13px] font-medium text-[#FAF8F2] border-b border-white/30 active:border-[#DFC8A2] transition-colors cursor-pointer"
            >
              <span>Start a Conversation</span>
              <ArrowRight size={13} strokeWidth={1.65} className="text-[#DFC8A2]" />
            </button>
          </div>
        </div>

        {/* Lower Integrated TEN11 Hero Composition — Seamlessly melts into the obsidian canvas */}
        <div className="relative flex-1 min-h-[180px] mt-4 mx-3.5 overflow-hidden rounded-t-xl border-t border-x border-[#C8A572]/25 bg-[#12110F] shadow-[0_-18px_48px_-14px_rgba(0,0,0,0.85)]">
          <img
            src="/folio/ten11-1.webp"
            alt="TEN11 — Luxury Salon Operating System built by DuoKarma"
            width={1280}
            height={860}
            decoding="async"
            fetchPriority="high"
            draggable={false}
            className="block w-full h-full object-cover object-top"
          />

          {/* Top & bottom dark atmospheric gradient blending screenshot naturally into hero */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0"
            style={{
              background:
                'linear-gradient(180deg, rgba(11,13,18,0.68) 0%, rgba(11,13,18,0.12) 24%, rgba(11,13,18,0.08) 62%, rgba(9,11,15,0.92) 100%)',
            }}
          />

          {/* Integrated bottom-left hero visual signature & project credit (safely clear of right Nexus dock) */}
          <div className="pointer-events-none absolute inset-x-0 bottom-0 px-3.5 pb-3 pr-16 flex flex-col gap-0.5">
            <div className="flex items-center gap-2">
              <span
                className="text-[9.5px] uppercase tracking-[0.18em] text-[#DFC8A2]"
                style={{ fontFamily: "'IBM Plex Mono', monospace" }}
              >
                Your Vision, Engineered.
              </span>
            </div>
            <div
              className="text-[11.5px] italic text-[#EAE3D5]/90 truncate"
              style={{ fontFamily: "'Cormorant Garamond', Georgia, serif" }}
            >
              TEN11 — Luxury Salon Operating System
            </div>
          </div>
        </div>
      </div>

      {/* ── DESKTOP FOREGROUND EDITORIAL CONTENT (>= 768px) — Preserved unchanged ── */}
      <div className="hidden md:block relative z-10 w-full max-w-[1320px] mx-auto px-10 lg:px-14 pt-36 pb-24">
        <div className="max-w-[660px]">
          <h1
            style={{
              fontFamily: "'Fraunces', serif",
              fontSize: 'clamp(2.25rem, 5vw, 4.5rem)',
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

          <p className="mt-7 text-[17.5px] text-[#D7DCE4] leading-[1.72] font-normal max-w-[540px]">
            As a software engineering and AI agency, we design, develop and scale digital products alongside complete business management systems built around real operations.
          </p>

          <div className="mt-11 flex flex-wrap items-center gap-8">
            <button
              type="button"
              onClick={() => scrollToSection('folio')}
              className="group inline-flex items-center justify-center gap-3 h-11 px-7 rounded-full bg-[#FAF8F2] hover:bg-[#EFE9DC] text-[#111520] text-[13.5px] font-semibold tracking-[0.01em] transition-all duration-300 active:scale-[0.98] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4BE98]"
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
              onClick={() => scrollToSection('footer')}
              className="group inline-flex items-center gap-2 py-2.5 text-[13.5px] font-medium tracking-[0.015em] text-[#FAF8F2] hover:text-[#DFC8A2] border-b border-white/30 hover:border-[#DFC8A2] transition-all duration-300 active:translate-y-px cursor-pointer focus-visible:outline-none focus-visible:border-[#DFC8A2]"
            >
              <span>Start a Conversation</span>
              <ArrowRight
                size={14}
                strokeWidth={1.65}
                className="text-[#DFC8A2] group-hover:translate-x-1 transition-transform duration-300"
              />
            </button>
          </div>

          <div className="mt-10 flex items-center gap-3">
            <span
              className="inline-block w-6 h-px bg-[#DFC8A2]/80 shrink-0"
              aria-hidden="true"
            />
            <p
              className="text-[13px] font-medium tracking-[0.26em] uppercase text-[#DFC8A2]"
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
