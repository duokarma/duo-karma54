import { useState, useEffect, useLayoutEffect, useRef, useCallback } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { m as motion, AnimatePresence } from 'framer-motion';
import { ArrowUpRight, Menu, X } from 'lucide-react';
import { DuoKarmaWordmark } from '@/components/shared/DuoKarmaWordmark';

type NavLinkId =
  | 'home'
  | 'portfolio'
  | 'work'
  | 'process'
  | 'about'
  | 'founders'
  | 'careers'
  | 'contact';

interface NavLinkItem {
  id: NavLinkId;
  label: string;
  targetId: string | null;
  route?: string;
}

// Exact top-to-bottom section order from src/pages/landing.tsx
const NAV_LINKS: NavLinkItem[] = [
  { id: 'home', label: 'Home', targetId: null },
  { id: 'portfolio', label: 'Portfolio', targetId: 'folio' },
  { id: 'work', label: 'Products', targetId: 'work' },
  { id: 'process', label: 'Process', targetId: 'process' },
  { id: 'about', label: 'About', targetId: 'about' },
  { id: 'founders', label: 'Founders', targetId: 'founders' },
  { id: 'careers', label: 'Careers', targetId: 'collaborate' },
  { id: 'contact', label: 'Contact', targetId: 'footer' },
];

// Reverse DOM order derived automatically from NAV_LINKS
const SECTION_ORDER: { id: NavLinkId; elId: string }[] = [...NAV_LINKS]
  .reverse()
  .filter((item): item is NavLinkItem & { targetId: string } => item.targetId !== null)
  .map((item) => ({ id: item.id, elId: item.targetId }));

interface NavProps {
  introActive?: boolean;
}

export function Nav({ introActive: _introActive = false }: NavProps) {
  const headerRef = useRef<HTMLElement>(null);
  const navRef = useRef<HTMLElement>(null);
  const itemRefs = useRef<Partial<Record<NavLinkId, HTMLButtonElement | null>>>({});
  const manualScrollLockRef = useRef(false);
  const scrollLockTimerRef = useRef<number | null>(null);

  const location = useLocation();
  const navigate = useNavigate();
  const [activeId, setActiveId] = useState<NavLinkId>('home');
  const [isOnLight, setIsOnLight] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [spotlight, setSpotlight] = useState<{ left: number; width: number; ready: boolean }>({
    left: 0,
    width: 0,
    ready: false,
  });

  // Lock background scroll while mobile navigation drawer is open
  useEffect(() => {
    if (!mobileOpen) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prev;
    };
  }, [mobileOpen]);

  const releaseScrollLock = useCallback(() => {
    manualScrollLockRef.current = false;
    if (scrollLockTimerRef.current !== null) {
      window.clearTimeout(scrollLockTimerRef.current);
      scrollLockTimerRef.current = null;
    }
  }, []);

  const engageScrollLock = useCallback(() => {
    manualScrollLockRef.current = true;
    if (scrollLockTimerRef.current !== null) {
      window.clearTimeout(scrollLockTimerRef.current);
    }
    scrollLockTimerRef.current = window.setTimeout(() => {
      manualScrollLockRef.current = false;
      scrollLockTimerRef.current = null;
    }, 1000);
  }, []);

  const detectLightBackground = useCallback(() => {
    const headerEl = headerRef.current;
    if (!headerEl || typeof document.elementsFromPoint !== 'function') return;

    const headerHeight = headerEl.getBoundingClientRect().height || 76;
    const sampleY = Math.max(4, Math.min(headerHeight * 0.5, window.innerHeight - 4));
    const sampleX = window.innerWidth * 0.5;
    const stack = document.elementsFromPoint(sampleX, sampleY);

    let light = false;
    for (const node of stack) {
      if (!(node instanceof HTMLElement)) continue;
      if (headerEl.contains(node)) continue;
      const bg = window.getComputedStyle(node).backgroundColor;
      const match = bg.match(/rgba?\((\d+),\s*(\d+),\s*(\d+)(?:,\s*([\d.]+))?\)/);
      if (!match) continue;
      const alpha = match[4] !== undefined ? parseFloat(match[4]) : 1;
      if (alpha < 0.35) continue;
      const r = Number(match[1]);
      const g = Number(match[2]);
      const b = Number(match[3]);
      const luminance = 0.2126 * r + 0.7152 * g + 0.0722 * b;
      light = luminance > 160;
      break;
    }

    setIsOnLight((prev) => (prev === light ? prev : light));
  }, []);

  const resolveActiveSection = useCallback(() => {
    const y = window.scrollY;
    detectLightBackground();

    if (location.pathname !== '/') {
      if (location.pathname.startsWith('/founders')) {
        setActiveId('founders');
      } else if (location.pathname.startsWith('/contact')) {
        setActiveId('contact');
      }
      return;
    }

    if (manualScrollLockRef.current) return;

    if (y < 80) {
      setActiveId('home');
      return;
    }

    const docHeight = document.documentElement.scrollHeight;
    if (window.innerHeight + y >= docHeight - 32) {
      setActiveId('contact');
      return;
    }

    const headerHeight = headerRef.current?.getBoundingClientRect().height ?? 84;
    const threshold = headerHeight + window.innerHeight * 0.28;

    let matched: NavLinkId = 'home';
    for (const sec of SECTION_ORDER) {
      const el = document.getElementById(sec.elId);
      if (el && el.getBoundingClientRect().top <= threshold) {
        matched = sec.id;
        break;
      }
    }
    setActiveId(matched);
  }, [location.pathname, detectLightBackground]);

  useEffect(() => {
    let rafId: number | null = null;
    const scheduleResolve = () => {
      if (rafId !== null) return;
      rafId = window.requestAnimationFrame(() => {
        rafId = null;
        resolveActiveSection();
      });
    };

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setMobileOpen(false);
      }
      if (
        manualScrollLockRef.current &&
        (e.key === 'ArrowDown' ||
          e.key === 'ArrowUp' ||
          e.key === 'PageDown' ||
          e.key === 'PageUp' ||
          e.key === 'Home' ||
          e.key === 'End' ||
          e.key === ' ')
      ) {
        releaseScrollLock();
      }
    };

    const onScrollEnd = () => {
      if (manualScrollLockRef.current) {
        releaseScrollLock();
        scheduleResolve();
      }
    };

    const onUserInterrupt = () => {
      if (manualScrollLockRef.current) {
        releaseScrollLock();
      }
    };

    resolveActiveSection();
    window.addEventListener('scroll', scheduleResolve, { passive: true });
    window.addEventListener('scrollend', onScrollEnd, { passive: true });
    window.addEventListener('wheel', onUserInterrupt, { passive: true });
    window.addEventListener('touchstart', onUserInterrupt, { passive: true });
    window.addEventListener('keydown', onKeyDown);

    let intersectionObserver: IntersectionObserver | null = null;
    let mutationObserver: MutationObserver | null = null;

    if (location.pathname === '/' && typeof IntersectionObserver !== 'undefined') {
      const observed = new Set<Element>();
      intersectionObserver = new IntersectionObserver(
        () => {
          scheduleResolve();
        },
        {
          rootMargin: '-15% 0px -45% 0px',
          threshold: [0, 0.1, 0.35],
        }
      );

      const observeSections = () => {
        for (const sec of SECTION_ORDER) {
          const el = document.getElementById(sec.elId);
          if (el && !observed.has(el)) {
            observed.add(el);
            intersectionObserver?.observe(el);
          }
        }
      };

      observeSections();

      // Re-scan when lazy-loaded homepage sections mount
      mutationObserver = new MutationObserver(observeSections);
      mutationObserver.observe(document.body, { childList: true, subtree: true });
    }

    return () => {
      if (rafId !== null) window.cancelAnimationFrame(rafId);
      releaseScrollLock();
      window.removeEventListener('scroll', scheduleResolve);
      window.removeEventListener('scrollend', onScrollEnd);
      window.removeEventListener('wheel', onUserInterrupt);
      window.removeEventListener('touchstart', onUserInterrupt);
      window.removeEventListener('keydown', onKeyDown);
      intersectionObserver?.disconnect();
      mutationObserver?.disconnect();
    };
  }, [location.pathname, resolveActiveSection, releaseScrollLock]);

  // Measure active nav item position for the gliding top spotlight
  const updateSpotlight = useCallback(() => {
    const navEl = navRef.current;
    const activeEl = itemRefs.current[activeId];
    if (!navEl || !activeEl) return;

    const left = activeEl.offsetLeft;
    const width = activeEl.offsetWidth;
    if (width > 0) {
      setSpotlight((prev) =>
        prev.left === left && prev.width === width && prev.ready
          ? prev
          : { left, width, ready: true }
      );
    }
  }, [activeId]);

  useLayoutEffect(() => {
    updateSpotlight();
  }, [updateSpotlight]);

  useEffect(() => {
    const navEl = navRef.current;
    if (!navEl) return;

    let resizeObserver: ResizeObserver | null = null;
    if (typeof ResizeObserver !== 'undefined') {
      resizeObserver = new ResizeObserver(() => updateSpotlight());
      resizeObserver.observe(navEl);
    }
    window.addEventListener('resize', updateSpotlight, { passive: true });
    document.fonts?.ready?.then(() => updateSpotlight()).catch(() => {});

    return () => {
      resizeObserver?.disconnect();
      window.removeEventListener('resize', updateSpotlight);
    };
  }, [updateSpotlight]);

  const scrollToTarget = (targetId: string | null) => {
    if (!targetId) {
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }

    const attemptScroll = (retries = 10) => {
      const el = document.getElementById(targetId);
      if (el) {
        const navHeight = headerRef.current?.getBoundingClientRect().height ?? 84;
        const targetY = Math.max(
          0,
          el.getBoundingClientRect().top + window.scrollY - (navHeight + 12)
        );
        window.scrollTo({ top: targetY, behavior: 'smooth' });
      } else if (retries > 0) {
        window.setTimeout(() => attemptScroll(retries - 1), 80);
      }
    };

    attemptScroll();
  };

  const navigateTo = (item: NavLinkItem) => {
    setActiveId(item.id);
    const wasOpen = mobileOpen;
    if (wasOpen) setMobileOpen(false);

    if (item.route) {
      navigate(item.route);
      return;
    }

    engageScrollLock();

    if (location.pathname !== '/') {
      navigate('/');
      window.setTimeout(() => scrollToTarget(item.targetId), 120);
      return;
    }

    if (wasOpen) {
      window.setTimeout(() => scrollToTarget(item.targetId), 60);
    } else {
      window.requestAnimationFrame(() => scrollToTarget(item.targetId));
    }
  };

  const scrollToFooter = () => {
    setActiveId('contact');
    setMobileOpen(false);
    engageScrollLock();

    if (location.pathname !== '/') {
      navigate('/');
      window.setTimeout(() => scrollToTarget('footer'), 120);
      return;
    }
    window.setTimeout(() => scrollToTarget('footer'), 40);
  };

  return (
    <header
      ref={headerRef}
      className="fixed top-0 left-0 right-0 z-[100] transition-all duration-300 bg-transparent border-b border-transparent shadow-none"
      style={{
        fontFamily: "'Inter', sans-serif",
        backgroundColor: 'transparent',
      }}
    >
      <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 xl:px-12 h-[64px] sm:h-[76px] lg:h-[84px] flex items-center justify-between gap-3 lg:gap-4">
        {/* Left: Standalone Champagne-Gold DK Monogram & DuoKarma Wordmark */}
        <a
          href="/"
          onClick={(e) => {
            if (location.pathname === '/') {
              e.preventDefault();
              navigateTo(NAV_LINKS[0]);
            }
          }}
          aria-label="DuoKarma Home"
          className="relative z-10 flex items-center gap-2.5 lg:gap-3 select-none group focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#B9A078] rounded-sm py-1 shrink-0 transition-opacity duration-300"
          style={{ touchAction: 'manipulation' }}
        >
          <svg
            viewBox="90 116 367 312"
            aria-hidden="true"
            className="w-7 h-6 sm:w-8 sm:h-7 lg:w-9 lg:h-[30px] shrink-0 transition-transform duration-300 group-hover:scale-[1.03]"
          >
            <defs>
              <linearGradient id="dk-nav-gold" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#E6D2AF" />
                <stop offset="48%" stopColor="#C8A572" />
                <stop offset="100%" stopColor="#9B7A4D" />
              </linearGradient>
            </defs>
            <g fill="url(#dk-nav-gold)">
              <path d="M 94 120 L 210 120 A 152 152 0 0 1 355.74 228.83 L 322 271.02 A 112 112 0 0 0 210 160 L 134 160 L 134 172 L 168 172 L 220 234 L 192 258 L 134 189 L 134 349 L 266 193 L 294 217 L 164 372 L 134 372 L 134 384 L 210 384 A 112 112 0 0 0 283.48 356.53 L 313.66 383.17 A 152 152 0 0 1 210 424 L 94 424 Z" />
              <path d="M 453 120 L 396 120 A 152 152 0 0 0 307.73 148.25 L 334.18 178.6 A 112 112 0 0 1 396 160 L 414 160 L 414 166 Q 402 188 382 212 L 301 320 L 328 347 L 408 254 Q 453 200 453 152 Z" />
              <path d="M 258 280 L 230 304 C 275 378 332 422 398 424 L 453 424 L 453 392 Q 446 324 398 280 L 372 304 Q 404 346 414 384 L 394 384 C 344 382 298 342 258 280 Z" />
            </g>
          </svg>
          <DuoKarmaWordmark
            style={{ fontFamily: "'Fraunces', serif" }}
            className={`text-[1.2rem] sm:text-[1.4rem] lg:text-[1.5rem] xl:text-[1.65rem] font-normal tracking-[-0.02em] leading-none transition-colors duration-300 whitespace-nowrap ${
              isOnLight && !mobileOpen ? 'text-[#191815]' : 'text-[#F6F2E9]'
            }`}
          />
        </a>

        {/* Centre (Desktop & Laptop >= 1024px): Minimal Floating Editorial Links with Gliding Gold Dot */}
        <nav
          ref={navRef}
          aria-label="Primary Navigation"
          className="relative hidden lg:flex items-center justify-center gap-1 xl:gap-2 px-1 py-1.5 min-w-0 shrink"
        >
          {/* Gliding Champagne-Gold Active Dot */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute bottom-0 left-0 flex justify-center will-change-transform"
            style={{
              width: spotlight.width,
              transform: `translate3d(${spotlight.left}px, 0, 0)`,
              opacity: spotlight.ready ? 1 : 0,
              transition:
                'transform 380ms cubic-bezier(0.22, 1, 0.36, 1), width 380ms cubic-bezier(0.22, 1, 0.36, 1), opacity 220ms ease',
            }}
          >
            <span
              className={`block w-1 h-1 rounded-full transition-colors duration-300 ${
                isOnLight ? 'bg-[#9B7A4D]' : 'bg-[#D4AF6A]'
              }`}
              style={{
                boxShadow: isOnLight
                  ? '0 0 6px rgba(155, 122, 77, 0.45)'
                  : '0 0 8px rgba(212, 175, 106, 0.55)',
              }}
            />
          </div>

          {NAV_LINKS.map((item) => {
            const isActive = activeId === item.id;
            return (
              <button
                key={item.id}
                ref={(el) => {
                  itemRefs.current[item.id] = el;
                }}
                type="button"
                onClick={() => navigateTo(item)}
                aria-current={isActive ? 'page' : undefined}
                className={`relative z-10 inline-flex items-center justify-center px-2.5 xl:px-3.5 py-2 text-[12px] xl:text-[12.5px] tracking-[0.02em] leading-none whitespace-nowrap transition-colors duration-250 ease-out cursor-pointer focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#D4AF6A]/60 rounded-sm ${
                  isOnLight
                    ? isActive
                      ? 'text-[#191815] font-medium'
                      : 'text-[#191815]/70 hover:text-[#191815] font-normal'
                    : isActive
                      ? 'text-[#F5F0E6] font-medium'
                      : 'text-[#D4D0C8]/80 hover:text-[#F5F0E6] font-normal'
                }`}
              >
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        {/* Right: Desktop Let's Talk CTA + Mobile/Tablet Hamburger Icon */}
        <div className="relative z-10 flex items-center shrink-0">
          <button
            type="button"
            onClick={scrollToFooter}
            style={{ touchAction: 'manipulation' }}
            className={`hidden lg:inline-flex group items-center gap-2 pl-3.5 pr-3 py-1.5 xl:py-2 rounded-full text-[12px] xl:text-[12.5px] font-medium tracking-[0.015em] whitespace-nowrap transition-all duration-300 active:scale-[0.98] cursor-pointer focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#D4AF6A] ${
              isOnLight
                ? 'bg-[#191815]/[0.05] hover:bg-[#191815] text-[#191815] hover:text-[#F6F2E9] border border-[#9B7A4D]/55 hover:border-[#191815]'
                : 'bg-white/[0.04] backdrop-blur-[6px] hover:bg-[#F5F0E6] text-[#F5F0E6] hover:text-[#09090B] border border-[#D4AF6A]/45 hover:border-[#F5F0E6]'
            }`}
          >
            <span
              className={`w-1.5 h-1.5 rounded-full transition-colors duration-300 ${
                isOnLight
                  ? 'bg-[#9B7A4D] group-hover:bg-[#F6F2E9]'
                  : 'bg-[#DFC8A2] group-hover:bg-[#111520]'
              }`}
            />
            <span>Let&apos;s Talk</span>
            <ArrowUpRight
              size={13}
              strokeWidth={1.75}
              className={`group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all duration-300 ${
                isOnLight
                  ? 'text-[#9B7A4D] group-hover:text-[#F6F2E9]'
                  : 'text-[#DFC8A2] group-hover:text-[#111520]'
              }`}
            />
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileOpen}
            aria-controls="mobile-nav-drawer"
            style={{ touchAction: 'manipulation' }}
            className={`lg:hidden inline-flex items-center justify-center w-10 h-10 rounded-full border backdrop-blur-[6px] transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#B9A078] ${
              isOnLight && !mobileOpen
                ? 'border-[#191815]/20 bg-[#F6F2E9]/70 text-[#191815] hover:border-[#191815]/40'
                : 'border-white/[0.16] bg-[#0B0D11]/80 text-[#F6F2E9] hover:border-white/35'
            }`}
          >
            {mobileOpen ? <X size={18} /> : <Menu size={18} />}
          </button>
        </div>
      </div>

      {/* Responsive Mobile & Tablet Drawer (< 1024px) */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            id="mobile-nav-drawer"
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
            className="lg:hidden overflow-hidden border-t border-white/[0.08] bg-[#0B0D11]/95 backdrop-blur-xl"
          >
            <nav
              aria-label="Mobile Navigation"
              className="px-5 py-4 flex flex-col gap-1.5 max-h-[calc(100dvh-76px)] overflow-y-auto"
            >
              {NAV_LINKS.map((item) => {
                const isActive = activeId === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => navigateTo(item)}
                    aria-current={isActive ? 'page' : undefined}
                    style={{ touchAction: 'manipulation' }}
                    className={`relative w-full min-h-[44px] flex items-center text-left px-4 py-2.5 rounded-full text-[14px] transition-all duration-300 cursor-pointer overflow-hidden ${
                      isActive
                        ? 'text-white font-medium bg-white/[0.08] border border-white/[0.14] shadow-[inset_0_1px_0_rgba(255,255,255,0.14)]'
                        : 'text-[#8B929E] hover:text-[#E2E6EE] font-normal border border-transparent'
                    }`}
                  >
                    {isActive && (
                      <span
                        aria-hidden="true"
                        className="pointer-events-none absolute top-0 left-6 w-8 h-[2px] rounded-b-full bg-white shadow-[0_1px_8px_1px_rgba(255,255,255,0.55)]"
                      />
                    )}
                    {item.label}
                  </button>
                );
              })}

              <button
                type="button"
                onClick={scrollToFooter}
                style={{ touchAction: 'manipulation' }}
                className="mt-2 inline-flex items-center justify-center gap-2 py-2.5 px-6 rounded-full bg-[#B9A078] hover:bg-[#CBB591] text-[#111318] text-[13.5px] font-semibold transition-colors active:scale-[0.98] cursor-pointer"
              >
                <span>Let&apos;s Talk</span>
                <ArrowUpRight size={14} strokeWidth={1.75} />
              </button>
            </nav>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
