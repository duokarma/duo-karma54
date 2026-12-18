import { useState, useEffect, useRef } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { m as motion, AnimatePresence } from 'framer-motion';
import { ArrowUpRight, Menu, X } from 'lucide-react';

type NavLinkId =
  | 'home'
  | 'services'
  | 'work'
  | 'portfolio'
  | 'process'
  | 'founders'
  | 'about'
  | 'contact';

interface NavLinkItem {
  id: NavLinkId;
  label: string;
  targetId: string | null;
  route?: string;
}

const NAV_LINKS: NavLinkItem[] = [
  { id: 'home', label: 'Home', targetId: null },
  { id: 'services', label: 'Services', targetId: 'services' },
  { id: 'work', label: 'Products', targetId: 'work' },
  { id: 'portfolio', label: 'Portfolio', targetId: 'folio' },
  { id: 'process', label: 'Process', targetId: 'process' },
  { id: 'founders', label: 'Founders', targetId: 'founders' },
  { id: 'about', label: 'About', targetId: 'about' },
  { id: 'contact', label: 'Contact', targetId: 'footer' },
];

interface NavProps {
  introActive?: boolean;
}

export function Nav({ introActive: _introActive = false }: NavProps) {
  const headerRef = useRef<HTMLElement>(null);
  const location = useLocation();
  const navigate = useNavigate();
  const [scrolled, setScrolled] = useState(false);
  const [activeId, setActiveId] = useState<NavLinkId>('home');
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    if (location.pathname.startsWith('/work')) {
      setActiveId('portfolio');
    } else if (location.pathname.startsWith('/services')) {
      setActiveId('services');
    }
  }, [location.pathname]);

  useEffect(() => {
    const updateNavState = () => {
      const y = window.scrollY;
      setScrolled(y > 28);

      if (location.pathname !== '/') return;

      const headerHeight = headerRef.current?.getBoundingClientRect().height ?? 84;
      const threshold = headerHeight + window.innerHeight * 0.28;

      const sections: { id: NavLinkId; elId: string }[] = [
        { id: 'contact', elId: 'footer' },
        { id: 'founders', elId: 'founders' },
        { id: 'about', elId: 'about' },
        { id: 'process', elId: 'process' },
        { id: 'work', elId: 'work' },
        { id: 'services', elId: 'services' },
        { id: 'portfolio', elId: 'folio' },
      ];

      let matched: NavLinkId = 'home';
      for (const sec of sections) {
        const el = document.getElementById(sec.elId);
        if (el && el.getBoundingClientRect().top <= threshold) {
          matched = sec.id;
          break;
        }
      }
      setActiveId(matched);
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
  }, [location.pathname]);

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
          el.getBoundingClientRect().top + window.scrollY - (navHeight + 8)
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
    setMobileOpen(false);
    if (location.pathname !== '/') {
      navigate('/');
      window.setTimeout(() => scrollToTarget('footer'), 120);
      return;
    }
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
      <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 xl:px-12 h-[64px] sm:h-[76px] lg:h-[84px] flex items-center justify-between gap-3 lg:gap-4">
        {/* Left: DuoKarma Logo & Wordmark */}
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
          <span className="relative flex items-center justify-center w-8 h-8 sm:w-9 sm:h-9 lg:w-10 lg:h-10 rounded-[7px] overflow-hidden ring-1 ring-[#B9A078]/25 group-hover:ring-[#B9A078]/55 transition-all duration-300 shrink-0 bg-[#191C22]">
            <img
              src="/duokarma-emblem.png"
              alt="DuoKarma"
              width={40}
              height={40}
              draggable={false}
              className="w-full h-full object-cover scale-[1.12]"
            />
          </span>
          <span
            style={{ fontFamily: "'Fraunces', serif" }}
            className="text-[1.2rem] sm:text-[1.4rem] lg:text-[1.5rem] xl:text-[1.65rem] font-normal tracking-[-0.02em] leading-none transition-colors duration-300 text-[#F6F2E9] whitespace-nowrap"
          >
            DuoKarma
          </span>
        </a>

        {/* Centre (Desktop & Laptop >= 1024px): Refined Architectural Glass Pill Navigation */}
        <nav
          aria-label="Primary Navigation"
          className={`hidden lg:flex items-center justify-center gap-0.5 p-1 rounded-full backdrop-blur-xl backdrop-saturate-150 transition-[background-color,border-color,box-shadow] duration-300 min-w-0 shrink ${
            isSolid
              ? 'bg-white/[0.05] border border-white/[0.11] shadow-[0_12px_32px_-12px_rgba(0,0,0,0.5),inset_0_1px_0_rgba(255,255,255,0.10)]'
              : 'bg-[#12151C]/45 border border-white/[0.14] shadow-[0_10px_30px_-10px_rgba(0,0,0,0.45),inset_0_1px_0_rgba(255,255,255,0.14)]'
          }`}
        >
          {NAV_LINKS.map((item) => {
            const isActive = activeId === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => navigateTo(item)}
                aria-current={isActive ? 'page' : undefined}
                className={`relative inline-flex items-center justify-center px-2 xl:px-2.5 py-1.5 rounded-full text-[11.5px] xl:text-[12px] font-[450] tracking-[0.01em] leading-none whitespace-nowrap transition-[color,background-color] duration-200 ease-out cursor-pointer focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-white/40 ${
                  isActive
                    ? 'text-[#F6F2E9]'
                    : 'text-[#C2C9D6]/90 hover:text-[#F6F2E9] hover:bg-white/[0.06]'
                }`}
              >
                {isActive && (
                  <motion.span
                    layoutId="nav-pill-active"
                    transition={{ type: 'tween', duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
                    className={`absolute inset-0 rounded-full pointer-events-none ${
                      isSolid
                        ? 'bg-white/[0.10] border border-white/[0.18] shadow-[0_2px_8px_-2px_rgba(0,0,0,0.35),inset_0_1px_0_rgba(255,255,255,0.18)]'
                        : 'bg-white/[0.12] border border-white/[0.22] shadow-[0_2px_8px_-2px_rgba(0,0,0,0.35),inset_0_1px_0_rgba(255,255,255,0.22)]'
                    }`}
                  />
                )}
                <span className="relative z-10">{item.label}</span>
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
            className={`hidden lg:inline-flex group items-center gap-2 pl-3.5 pr-3 py-1.5 xl:py-2 rounded-full text-[12px] xl:text-[12.5px] font-medium tracking-[0.015em] whitespace-nowrap transition-all duration-300 active:scale-[0.98] cursor-pointer focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#B9A078] ${
              isSolid
                ? 'bg-white/[0.08] hover:bg-[#B9A078] text-[#F1F1EF] hover:text-[#111318] border border-white/[0.14] hover:border-[#B9A078]'
                : 'bg-white/[0.06] backdrop-blur-[6px] hover:bg-[#FAF8F2] text-[#F6F2E9] hover:text-[#111520] border border-white/[0.20] hover:border-[#FAF8F2]'
            }`}
          >
            <span
              className={`w-1.5 h-1.5 rounded-full transition-colors duration-300 ${
                isSolid
                  ? 'bg-[#B9A078] group-hover:bg-[#111318]'
                  : 'bg-[#DFC8A2] group-hover:bg-[#111520]'
              }`}
            />
            <span>Let&apos;s Talk</span>
            <ArrowUpRight
              size={13}
              strokeWidth={1.75}
              className={`group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all duration-300 ${
                isSolid
                  ? 'text-[#AAB4C2] group-hover:text-[#111318]'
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
            className="lg:hidden inline-flex items-center justify-center w-10 h-10 rounded-full border border-white/[0.16] bg-white/[0.06] backdrop-blur-[6px] text-[#F6F2E9] hover:border-[#B9A078]/60 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#B9A078]"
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
            transition={{ duration: 0.2, ease: 'easeOut' }}
            className="lg:hidden overflow-hidden border-t border-[#292D35] bg-[#111318]/96 backdrop-blur-xl"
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
            </nav>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
