import { useState, useEffect, useRef } from 'react';
import { m as motion, AnimatePresence } from 'framer-motion';
import { ArrowUpRight, Menu, X } from 'lucide-react';

interface NavLinkItem {
  id: 'home' | 'services' | 'portfolio';
  label: string;
  targetId: string | null;
}

const NAV_LINKS: NavLinkItem[] = [
  { id: 'home', label: 'Home', targetId: null },
  { id: 'services', label: 'Services', targetId: 'work' },
  { id: 'portfolio', label: 'Portfolio', targetId: 'folio' },
];

export function Nav() {
  const headerRef = useRef<HTMLElement>(null);
  const [scrolled, setScrolled] = useState(false);
  const [activeId, setActiveId] = useState<NavLinkItem['id']>('home');
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const updateNavState = () => {
      const y = window.scrollY;
      setScrolled(y > 28);

      const folioEl = document.getElementById('folio');
      const workEl = document.getElementById('work');
      const headerHeight = headerRef.current?.getBoundingClientRect().height ?? 84;
      const threshold = headerHeight + window.innerHeight * 0.28;

      if (folioEl && folioEl.getBoundingClientRect().top <= threshold) {
        setActiveId('portfolio');
      } else if (workEl && workEl.getBoundingClientRect().top <= threshold) {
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

  const scrollToContact = () => {
    setMobileOpen(false);
    window.setTimeout(() => scrollToTarget('contact'), 40);
  };

  const isSolid = scrolled || mobileOpen;

  return (
    <header
      ref={headerRef}
      className={`fixed top-0 left-0 right-0 z-[100] transition-all duration-300 ${
        isSolid
          ? 'backdrop-blur-md border-b border-white/[0.08] shadow-[0_8px_30px_rgba(0,0,0,0.35)]'
          : 'border-b border-transparent'
      }`}
      style={{
        fontFamily: "'Inter', sans-serif",
        backgroundColor: isSolid ? 'rgba(7, 11, 19, 0.88)' : 'transparent',
      }}
    >
      {/* Top Row: Logo | Desktop Rounded Pill | Let's Talk + Mobile Menu Toggle */}
      <div className="max-w-[1320px] mx-auto px-4 sm:px-10 md:px-14 h-[64px] sm:h-[82px] flex items-center justify-between gap-3 sm:gap-6">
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
          className="flex items-center gap-2.5 sm:gap-3.5 select-none group focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#C5A46D] rounded-sm py-1 shrink-0"
          style={{ touchAction: 'manipulation' }}
        >
          <span className="relative flex items-center justify-center w-8 h-8 sm:w-9 sm:h-9 rounded-[5px] overflow-hidden ring-1 ring-[#C5A46D]/25 group-hover:ring-[#C5A46D]/55 transition-all duration-300 shrink-0 bg-[#0A1322]">
            <img
              src="/duokarma-emblem.png"
              alt="DuoKarma"
              width={36}
              height={36}
              className="w-full h-full object-cover scale-[1.12]"
            />
          </span>
          <span
            style={{ fontFamily: "'Fraunces', serif" }}
            className={`text-[#F6F3EC] text-[1.22rem] sm:text-[1.45rem] font-normal tracking-[-0.02em] leading-none ${
              !isSolid ? 'drop-shadow-[0_1px_10px_rgba(0,0,0,0.55)]' : ''
            }`}
          >
            DuoKarma
          </span>
        </a>

        {/* Centre (Desktop): Translucent Dark-Navy Pill Navigation Container */}
        <nav
          aria-label="Primary Navigation"
          className="hidden md:flex items-center gap-2 px-2.5 py-1.5 rounded-full bg-[#091221]/72 backdrop-blur-md border border-white/[0.1] shadow-[0_8px_24px_rgba(0,0,0,0.28)]"
        >
          {NAV_LINKS.map((item) => {
            const isActive = activeId === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => navigateTo(item.id, item.targetId)}
                aria-current={isActive ? 'page' : undefined}
                className={`relative px-6 py-1.5 rounded-full text-[13.5px] font-medium tracking-[0.015em] transition-colors duration-200 cursor-pointer focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#C5A46D] ${
                  isActive
                    ? 'text-[#E7CB96]'
                    : 'text-[#CBC7BD] hover:text-[#F6F3EC]'
                }`}
              >
                {isActive && (
                  <motion.span
                    layoutId="nav-pill-active"
                    transition={{ type: 'spring', stiffness: 360, damping: 32 }}
                    className="absolute inset-0 rounded-full bg-[#C5A46D]/15 border border-[#C5A46D]/30 pointer-events-none"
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
            onClick={scrollToContact}
            style={{ touchAction: 'manipulation' }}
            className="group inline-flex items-center gap-1.5 sm:gap-2.5 pl-3 pr-2.5 sm:pl-4 sm:pr-3.5 py-1.5 sm:py-2 rounded-full bg-white/[0.05] hover:bg-[#C5A46D] text-[#F4F1EA] hover:text-[#070B13] border border-white/[0.14] hover:border-[#C5A46D] text-[12px] sm:text-[13px] font-medium tracking-[0.015em] transition-all duration-300 active:scale-[0.98] cursor-pointer focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#C5A46D]"
          >
            <span className="w-1.5 h-1.5 rounded-full bg-[#C5A46D] group-hover:bg-[#070B13] transition-colors duration-300" />
            <span>Let&apos;s Talk</span>
            <ArrowUpRight
              size={13}
              strokeWidth={1.75}
              className="text-[#A8A399] group-hover:text-[#070B13] group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all duration-300"
            />
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileOpen}
            style={{ touchAction: 'manipulation' }}
            className="md:hidden inline-flex items-center justify-center w-9 h-9 rounded-full border border-white/[0.14] text-[#F4F1EA] hover:border-[#C5A46D]/60 transition-colors cursor-pointer"
          >
            {mobileOpen ? <X size={16} /> : <Menu size={16} />}
          </button>
        </div>
      </div>

      {/* Mobile Quick Navigation Pill (Only Home / Services / Portfolio, matching desktop aesthetic) */}
      <div className="md:hidden px-3 pb-2.5 flex justify-center">
        <nav
          aria-label="Mobile Quick Navigation"
          className="inline-flex items-center justify-center gap-1 px-1.5 py-1 rounded-full bg-[#091221]/82 backdrop-blur-md border border-white/[0.1] shadow-[0_6px_20px_rgba(0,0,0,0.32)] max-w-full"
        >
          {NAV_LINKS.map((item) => {
            const isActive = activeId === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => navigateTo(item.id, item.targetId)}
                aria-current={isActive ? 'page' : undefined}
                style={{ touchAction: 'manipulation' }}
                className={`relative px-4 py-1.5 min-h-[34px] rounded-full text-[12.5px] font-medium tracking-[0.01em] whitespace-nowrap transition-colors duration-200 cursor-pointer focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#C5A46D] ${
                  isActive
                    ? 'text-[#E7CB96]'
                    : 'text-[#CBC7BD] active:text-[#F6F3EC]'
                }`}
              >
                {isActive && (
                  <motion.span
                    layoutId="nav-pill-active-mobile"
                    transition={{ type: 'spring', stiffness: 360, damping: 32 }}
                    className="absolute inset-0 rounded-full bg-[#C5A46D]/16 border border-[#C5A46D]/35 pointer-events-none"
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
            className="md:hidden overflow-hidden border-t border-white/[0.08] bg-[#070B13]/96 backdrop-blur-xl"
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
                        ? 'bg-[#C5A46D]/15 text-[#E7CB96] border border-[#C5A46D]/30'
                        : 'text-[#E6E2D8] hover:text-[#C5A46D]'
                    }`}
                  >
                    {item.label}
                  </button>
                );
              })}

              <button
                type="button"
                onClick={scrollToContact}
                style={{ touchAction: 'manipulation' }}
                className="mt-2 inline-flex items-center justify-center gap-2 py-2.5 px-6 rounded-full bg-gradient-to-b from-[#D4B47C] to-[#BC985D] text-[#070B13] text-[13.5px] font-medium transition-transform active:scale-[0.98] cursor-pointer"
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
