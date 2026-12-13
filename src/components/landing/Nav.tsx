import { useState, useEffect, useRef } from 'react';
import { m as motion, AnimatePresence } from 'framer-motion';
import { ArrowUpRight, Menu, X } from 'lucide-react';

interface NavLinkItem {
  id: 'home' | 'services' | 'work' | 'portfolio' | 'process';
  label: string;
  targetId: string | null;
}

const NAV_LINKS: NavLinkItem[] = [
  { id: 'home', label: 'Home', targetId: null },
  { id: 'services', label: 'Services', targetId: 'services' },
  { id: 'work', label: 'Systems', targetId: 'work' },
  { id: 'portfolio', label: 'Portfolio', targetId: 'folio' },
  { id: 'process', label: 'Process', targetId: 'process' },
];

const MOBILE_PILL_LINKS = NAV_LINKS.filter((item) => item.id !== 'process');

export function Nav() {
  const headerRef = useRef<HTMLElement>(null);
  const [scrolled, setScrolled] = useState(false);
  const [activeId, setActiveId] = useState<NavLinkItem['id']>('home');
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const updateNavState = () => {
      const y = window.scrollY;
      setScrolled(y > 28);

      const processEl = document.getElementById('process');
      const folioEl = document.getElementById('folio');
      const workEl = document.getElementById('work');
      const servicesEl = document.getElementById('services');
      const headerHeight = headerRef.current?.getBoundingClientRect().height ?? 84;
      const threshold = headerHeight + window.innerHeight * 0.28;

      if (processEl && processEl.getBoundingClientRect().top <= threshold) {
        setActiveId('process');
      } else if (folioEl && folioEl.getBoundingClientRect().top <= threshold) {
        setActiveId('portfolio');
      } else if (workEl && workEl.getBoundingClientRect().top <= threshold) {
        setActiveId('work');
      } else if (servicesEl && servicesEl.getBoundingClientRect().top <= threshold) {
        setActiveId('services');
      } else {
        setActiveId('home');
      }
    };

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setMobileOpen(false);
      }
    };

    updateNavState();
    window.addEventListener('scroll', updateNavState, { passive: true });
    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.removeEventListener('scroll', updateNavState);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, []);

  const scrollToTarget = (targetId: string | null) => {
    if (!targetId) {
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }

    const attemptScroll = (retries = 8) => {
      const el = document.getElementById(targetId);
      if (el) {
        const navHeight = headerRef.current?.getBoundingClientRect().height ?? 84;
        const targetY = Math.max(0, el.getBoundingClientRect().top + window.scrollY - (navHeight + 8));
        window.scrollTo({ top: targetY, behavior: 'smooth' });
      } else if (retries > 0) {
        window.setTimeout(() => attemptScroll(retries - 1), 80);
      }
    };

    attemptScroll();
  };

  const navigateTo = (id: NavLinkItem['id'], targetId: string | null) => {
    setActiveId(id);
    if (mobileOpen) {
      setMobileOpen(false);
      // Wait for drawer collapse animation frame so measured header height is accurate
      window.setTimeout(() => scrollToTarget(targetId), 60);
    } else {
      window.requestAnimationFrame(() => scrollToTarget(targetId));
    }
  };

  const scrollToFooter = () => {
    setMobileOpen(false);
    window.setTimeout(() => scrollToTarget('footer'), 40);
  };

  const isSolid = scrolled || mobileOpen;

  return (
    <header
      ref={headerRef}
      className={`fixed top-0 left-0 right-0 z-[100] transition-all duration-300 ${
        isSolid
          ? 'backdrop-blur-md border-b border-white/[0.08] shadow-[0_6px_20px_rgba(0,0,0,0.14)]'
          : 'border-b border-transparent shadow-none'
      }`}
      style={{
        fontFamily: "'Inter', sans-serif",
        backgroundColor: isSolid ? 'rgba(17, 19, 24, 0.72)' : 'transparent',
      }}
    >
      {/* Top Row: Logo | Desktop Rounded Pill | Let's Talk + Mobile Menu Toggle */}
      <div className="max-w-[1320px] mx-auto px-3 min-[380px]:px-4 sm:px-6 md:px-6 lg:px-14 h-[64px] sm:h-[78px] lg:h-[88px] flex items-center justify-between gap-2 sm:gap-4 lg:gap-6">
        {/* Left: Original DuoKarma Logo & Wordmark */}
        <a
          href="/"
          onClick={(e) => {
            if (window.location.pathname === '/') {
              e.preventDefault();
              navigateTo('home', null);
            }
          }}
          aria-label="DuoKarma Home"
          className="flex items-center gap-2 min-[380px]:gap-2.5 lg:gap-4 select-none group focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#B9A078] rounded-sm py-1 shrink-0"
          style={{ touchAction: 'manipulation' }}
        >
          <span className="relative flex items-center justify-center w-8 h-8 min-[380px]:w-9 min-[380px]:h-9 sm:w-10 sm:h-10 lg:w-12 lg:h-12 rounded-[6px] lg:rounded-[8px] overflow-hidden ring-1 ring-[#B9A078]/25 group-hover:ring-[#B9A078]/55 transition-all duration-300 shrink-0 bg-[#191C22]">
            <img
              src="/duokarma-emblem.png"
              alt="DuoKarma"
              width={48}
              height={48}
              draggable={false}
              className="w-full h-full object-cover scale-[1.12]"
            />
          </span>
          <span
            style={{ fontFamily: "'Fraunces', serif" }}
            className={`text-[1.18rem] min-[380px]:text-[1.35rem] sm:text-[1.45rem] lg:text-[1.85rem] font-normal tracking-[-0.02em] leading-none transition-colors duration-300 ${
              isSolid ? 'text-[#F1F1EF]' : 'text-[#181714]'
            }`}
          >
            DuoKarma
          </span>
        </a>

        {/* Centre (Desktop): Transparent Pill Navigation Container */}
        <nav
          aria-label="Primary Navigation"
          className={`hidden md:flex items-center gap-1 lg:gap-2 px-2 lg:px-2.5 py-1.5 rounded-full transition-all duration-300 ${
            isSolid
              ? 'bg-white/[0.06] backdrop-blur-md border border-white/[0.12]'
              : 'bg-transparent backdrop-blur-[4px] border border-[#181714]/[0.10]'
          }`}
        >
          {NAV_LINKS.map((item) => {
            const isActive = activeId === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => navigateTo(item.id, item.targetId)}
                aria-current={isActive ? 'page' : undefined}
                className={`relative px-2.5 lg:px-4 py-1.5 rounded-full text-[12.5px] lg:text-[13px] font-medium tracking-[0.015em] transition-colors duration-200 cursor-pointer focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#B9A078] ${
                  isSolid
                    ? isActive
                      ? 'text-[#F1F1EF]'
                      : 'text-[#AAB4C2] hover:text-[#F1F1EF]'
                    : isActive
                      ? 'text-[#181714]'
                      : 'text-[#4C4840] hover:text-[#181714]'
                }`}
              >
                {isActive && (
                  <motion.span
                    layoutId="nav-pill-active"
                    transition={{ type: 'spring', stiffness: 360, damping: 32 }}
                    className={`absolute inset-0 rounded-full pointer-events-none ${
                      isSolid
                        ? 'bg-[#B9A078]/14 border border-[#B9A078]/35'
                        : 'bg-[#181714]/[0.07] border border-[#181714]/[0.14]'
                    }`}
                  />
                )}
                <span className="relative z-10">{item.label}</span>
              </button>
            );
          })}
        </nav>

        {/* Right: Existing Let's Talk CTA + Mobile Menu Toggle */}
        <div className="flex items-center gap-2 sm:gap-4 shrink-0">
          <button
            type="button"
            onClick={scrollToFooter}
            style={{ touchAction: 'manipulation' }}
            className={`group inline-flex items-center gap-1.5 sm:gap-2.5 pl-3 pr-2.5 sm:pl-4 sm:pr-3.5 py-1.5 sm:py-2 rounded-full text-[12px] sm:text-[13px] font-medium tracking-[0.015em] transition-all duration-300 active:scale-[0.98] cursor-pointer focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#B9A078] ${
              isSolid
                ? 'bg-white/[0.08] hover:bg-[#B9A078] text-[#F1F1EF] hover:text-[#111318] border border-white/[0.14] hover:border-[#B9A078]'
                : 'bg-transparent backdrop-blur-[4px] hover:bg-[#181714] text-[#181714] hover:text-[#F6F2E9] border border-[#181714]/[0.16] hover:border-[#181714]'
            }`}
          >
            <span
              className={`w-1.5 h-1.5 rounded-full transition-colors duration-300 ${
                isSolid
                  ? 'bg-[#B9A078] group-hover:bg-[#111318]'
                  : 'bg-[#8C6F47] group-hover:bg-[#D4BE98]'
              }`}
            />
            <span>Let&apos;s Talk</span>
            <ArrowUpRight
              size={13}
              strokeWidth={1.75}
              className={`group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all duration-300 ${
                isSolid
                  ? 'text-[#AAB4C2] group-hover:text-[#111318]'
                  : 'text-[#8C6F47] group-hover:text-[#D4BE98]'
              }`}
            />
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileOpen}
            style={{ touchAction: 'manipulation' }}
            className={`md:hidden inline-flex items-center justify-center w-9 h-9 rounded-full border transition-colors cursor-pointer ${
              isSolid
                ? 'border-white/[0.14] bg-white/[0.06] text-[#F1F1EF] hover:border-[#B9A078]/60'
                : 'border-[#181714]/[0.14] bg-transparent backdrop-blur-[4px] text-[#181714] hover:border-[#8C6F47]/60'
            }`}
          >
            {mobileOpen ? <X size={16} /> : <Menu size={16} />}
          </button>
        </div>
      </div>

      {/* Mobile Quick Navigation Pill */}
      <div className="md:hidden px-3 pb-2.5 flex justify-center">
        <nav
          aria-label="Mobile Quick Navigation"
          className={`inline-flex items-center justify-center gap-0.5 px-1.5 py-1 rounded-full max-w-full transition-all duration-300 ${
            isSolid
              ? 'bg-white/[0.06] backdrop-blur-md border border-white/[0.12]'
              : 'bg-transparent backdrop-blur-[4px] border border-[#181714]/[0.10]'
          }`}
        >
          {MOBILE_PILL_LINKS.map((item) => {
            const isActive = activeId === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => navigateTo(item.id, item.targetId)}
                aria-current={isActive ? 'page' : undefined}
                style={{ touchAction: 'manipulation' }}
                className={`relative px-2.5 min-[380px]:px-3 py-1.5 min-h-[34px] rounded-full text-[11.5px] min-[380px]:text-[12px] font-medium tracking-[0.01em] whitespace-nowrap transition-colors duration-200 cursor-pointer focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#B9A078] ${
                  isSolid
                    ? isActive
                      ? 'text-[#F1F1EF]'
                      : 'text-[#AAB4C2] active:text-[#F1F1EF]'
                    : isActive
                      ? 'text-[#181714]'
                      : 'text-[#4C4840] active:text-[#181714]'
                }`}
              >
                {isActive && (
                  <motion.span
                    layoutId="nav-pill-active-mobile"
                    transition={{ type: 'spring', stiffness: 360, damping: 32 }}
                    className={`absolute inset-0 rounded-full pointer-events-none ${
                      isSolid
                        ? 'bg-[#B9A078]/16 border border-[#B9A078]/35'
                        : 'bg-[#181714]/[0.07] border border-[#181714]/[0.14]'
                    }`}
                  />
                )}
                <span className="relative z-10">{item.label}</span>
              </button>
            );
          })}
        </nav>
      </div>

      {/* Responsive Mobile Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.2, ease: 'easeOut' }}
            className="md:hidden overflow-hidden border-t border-[#292D35] bg-[#111318]/96 backdrop-blur-xl"
          >
            <div className="px-5 py-4 flex flex-col gap-1.5">
              {NAV_LINKS.map((item) => {
                const isActive = activeId === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => navigateTo(item.id, item.targetId)}
                    style={{ touchAction: 'manipulation' }}
                    className={`w-full text-left px-4 py-2.5 rounded-full text-[14px] font-medium transition-colors cursor-pointer ${
                      isActive
                        ? 'bg-[#B9A078]/14 text-[#F1F1EF] border border-[#B9A078]/35'
                        : 'text-[#AAB4C2] hover:text-[#F1F1EF]'
                    }`}
                  >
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
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
