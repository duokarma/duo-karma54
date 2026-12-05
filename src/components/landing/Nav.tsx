import { useState, useEffect, useRef } from 'react';
import { m as motion, AnimatePresence } from 'framer-motion';
import { ArrowUpRight, ChevronDown, Menu, X } from 'lucide-react';

interface NavDropdownItem {
  label: string;
  description: string;
  targetId: string;
}

interface NavGroup {
  id: string;
  label: string;
  targetId?: string;
  items?: NavDropdownItem[];
}

const NAV_GROUPS: NavGroup[] = [
  {
    id: 'products',
    label: 'Products',
    items: [
      {
        label: 'Salon & Clinic Platforms',
        description: 'Multi-branch scheduling, staff billing, and records.',
        targetId: 'work',
      },
      {
        label: 'Hospitality & Booking Engines',
        description: 'Direct availability calendars, POS, and floor operations.',
        targetId: 'work',
      },
      {
        label: 'Executive Dashboards & CRM',
        description: 'Revenue consolidation, pipelines, and stock control.',
        targetId: 'work',
      },
    ],
  },
  {
    id: 'solutions',
    label: 'Solutions',
    items: [
      {
        label: 'Custom Software Engineering',
        description: 'Full-stack web applications engineered around workflows.',
        targetId: 'services',
      },
      {
        label: 'Business Process Automation',
        description: 'Reliable webhook syncs, invoicing, and alerting.',
        targetId: 'services',
      },
    ],
  },
  {
    id: 'industries',
    label: 'Industries',
    targetId: 'work',
  },
  {
    id: 'company',
    label: 'Company',
    items: [
      {
        label: 'About DuoKarma',
        description: 'Engineering standards and product discipline.',
        targetId: 'about',
      },
      {
        label: 'Engineering Process',
        description: 'How systems move from architecture to production.',
        targetId: 'process',
      },
      {
        label: 'The DuoKarma Folio',
        description: 'Interactive overview of shipped software systems.',
        targetId: 'folio',
      },
    ],
  },
];

export function Nav() {
  const [scrolled, setScrolled] = useState(false);
  const [openDropdown, setOpenDropdown] = useState<string | null>(null);
  const [mobileOpen, setMobileOpen] = useState(false);
  const navRef = useRef<HTMLElement>(null);
  const closeTimerRef = useRef<number | null>(null);

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 28);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpenDropdown(null);
        setMobileOpen(false);
      }
    };
    const onClickOutside = (e: MouseEvent) => {
      if (navRef.current && !navRef.current.contains(e.target as Node)) {
        setOpenDropdown(null);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    document.addEventListener('mousedown', onClickOutside);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      document.removeEventListener('mousedown', onClickOutside);
    };
  }, []);

  const scrollTo = (id: string) => {
    setOpenDropdown(null);
    setMobileOpen(false);
    if (id === 'top') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleGroupMouseEnter = (id: string, hasItems: boolean) => {
    if (closeTimerRef.current) {
      window.clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }
    setOpenDropdown(hasItems ? id : null);
  };

  const handleGroupMouseLeave = () => {
    closeTimerRef.current = window.setTimeout(() => {
      setOpenDropdown(null);
    }, 120);
  };

  const isSolid = scrolled || mobileOpen;

  return (
    <header
      ref={navRef}
      className={`fixed top-0 left-0 right-0 z-[100] transition-all duration-300 ${
        isSolid
          ? 'backdrop-blur-md border-b border-white/[0.08] shadow-[0_8px_30px_rgba(0,0,0,0.35)]'
          : 'border-b border-transparent'
      }`}
      style={{
        fontFamily: "'Inter', sans-serif",
        backgroundColor: isSolid ? 'rgba(7, 11, 19, 0.86)' : 'transparent',
      }}
    >
      <div className="max-w-[1320px] mx-auto px-6 sm:px-10 md:px-14 h-[74px] sm:h-[82px] flex items-center justify-between gap-6">
        {/* Left: Prominent Original DuoKarma Mark & Editorial Wordmark */}
        <a
          href="/"
          onClick={(e) => {
            if (window.location.pathname === '/') {
              e.preventDefault();
              scrollTo('top');
            }
          }}
          aria-label="DuoKarma Home"
          className="flex items-center gap-3.5 select-none group focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#C5A46D] rounded-sm py-1"
        >
          <span className="relative flex items-center justify-center w-9 h-9 rounded-[5px] overflow-hidden ring-1 ring-[#C5A46D]/25 group-hover:ring-[#C5A46D]/55 transition-all duration-300 shrink-0 bg-[#0A1322]">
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
            className={`text-[#F6F3EC] text-[1.38rem] sm:text-[1.45rem] font-normal tracking-[-0.02em] leading-none ${
              !scrolled && !mobileOpen ? 'drop-shadow-[0_1px_10px_rgba(0,0,0,0.55)]' : ''
            }`}
          >
            DuoKarma
          </span>
        </a>

        {/* Centre: Cohesive Architectural Navigation Links */}
        <nav
          aria-label="Primary Navigation"
          className="hidden md:flex items-center gap-9"
          onMouseLeave={handleGroupMouseLeave}
        >
          {NAV_GROUPS.map((group) => {
            const hasItems = Boolean(group.items?.length);
            const isOpen = openDropdown === group.id;

            return (
              <div
                key={group.id}
                className="relative"
                onMouseEnter={() => handleGroupMouseEnter(group.id, hasItems)}
              >
                <button
                  type="button"
                  onClick={() => {
                    if (hasItems) {
                      setOpenDropdown(isOpen ? null : group.id);
                    } else if (group.targetId) {
                      scrollTo(group.targetId);
                    }
                  }}
                  aria-expanded={hasItems ? isOpen : undefined}
                  aria-haspopup={hasItems ? 'menu' : undefined}
                  className="group relative inline-flex items-center gap-1.5 py-2.5 text-[13.5px] font-normal tracking-[0.015em] text-[#CBC7BD] hover:text-[#F6F3EC] transition-colors duration-200 cursor-pointer focus-visible:outline-none focus-visible:text-[#C5A46D]"
                >
                  <span>{group.label}</span>
                  {hasItems && (
                    <ChevronDown
                      size={12}
                      strokeWidth={1.75}
                      className={`text-[#7D7970] group-hover:text-[#C5A46D] transition-transform duration-200 ${
                        isOpen ? 'rotate-180 text-[#C5A46D]' : ''
                      }`}
                    />
                  )}
                  <span
                    className={`pointer-events-none absolute inset-x-0 bottom-1 h-px bg-[#C5A46D] origin-left transition-transform duration-300 ${
                      isOpen ? 'scale-x-100' : 'scale-x-0 group-hover:scale-x-100'
                    }`}
                  />
                </button>

                {/* Restrained Editorial Dropdown */}
                <AnimatePresence>
                  {hasItems && isOpen && (
                    <motion.div
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: 4 }}
                      transition={{ duration: 0.16, ease: 'easeOut' }}
                      role="menu"
                      className="absolute left-0 top-full mt-2 w-[320px] rounded-[6px] bg-[#090E18] border border-white/[0.12] shadow-[0_24px_48px_rgba(0,0,0,0.78)] p-2.5"
                    >
                      {group.items!.map((item) => (
                        <button
                          key={item.label}
                          type="button"
                          role="menuitem"
                          onClick={() => scrollTo(item.targetId)}
                          className="w-full text-left px-3.5 py-2.5 rounded-[4px] hover:bg-white/[0.04] transition-colors group cursor-pointer block"
                        >
                          <div className="text-[13px] font-medium text-[#F4F1EA] group-hover:text-[#D5B57D] transition-colors">
                            {item.label}
                          </div>
                          <div className="text-[12px] text-[#8E8A81] leading-snug mt-0.5">
                            {item.description}
                          </div>
                        </button>
                      ))}
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            );
          })}
        </nav>

        {/* Right: Understated Separator + Refined Corporate CTA */}
        <div className="flex items-center gap-5">
          <span className="hidden lg:block h-4 w-px bg-white/[0.12]" aria-hidden="true" />

          <button
            type="button"
            onClick={() => scrollTo('contact')}
            className="group hidden md:inline-flex items-center gap-2.5 pl-4 pr-3.5 py-2 rounded-full bg-white/[0.045] hover:bg-[#C5A46D] text-[#F4F1EA] hover:text-[#070B13] border border-white/[0.14] hover:border-[#C5A46D] text-[13px] font-medium tracking-[0.015em] transition-all duration-300 active:scale-[0.98] cursor-pointer focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#C5A46D]"
          >
            <span className="w-1.5 h-1.5 rounded-full bg-[#C5A46D] group-hover:bg-[#070B13] transition-colors duration-300" />
            <span>Let&apos;s Talk</span>
            <ArrowUpRight
              size={14}
              strokeWidth={1.75}
              className="text-[#A8A399] group-hover:text-[#070B13] group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all duration-300"
            />
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileOpen}
            className="md:hidden inline-flex items-center justify-center w-9 h-9 rounded-full border border-white/[0.14] text-[#F4F1EA] hover:border-[#C5A46D]/60 transition-colors cursor-pointer"
          >
            {mobileOpen ? <X size={17} /> : <Menu size={17} />}
          </button>
        </div>
      </div>

      {/* Responsive Mobile Navigation Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.22, ease: 'easeOut' }}
            className="md:hidden overflow-hidden border-t border-white/[0.08] bg-[#070B13]/98 backdrop-blur-xl"
          >
            <div className="px-6 py-6 flex flex-col gap-4">
              {NAV_GROUPS.map((group) => (
                <div key={group.id} className="border-b border-white/[0.06] pb-3.5 last:border-b-0 last:pb-0">
                  {group.items ? (
                    <div>
                      <div className="text-[10.5px] font-mono uppercase tracking-[0.2em] text-[#C5A46D] mb-2">
                        {group.label}
                      </div>
                      <div className="flex flex-col gap-1.5">
                        {group.items.map((item) => (
                          <button
                            key={item.label}
                            type="button"
                            onClick={() => scrollTo(item.targetId)}
                            className="text-left py-1.5 text-[14px] text-[#E6E2D8] hover:text-[#C5A46D] transition-colors cursor-pointer"
                          >
                            {item.label}
                          </button>
                        ))}
                      </div>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => group.targetId && scrollTo(group.targetId)}
                      className="w-full text-left py-1 text-[14px] font-medium text-[#E6E2D8] hover:text-[#C5A46D] transition-colors cursor-pointer"
                    >
                      {group.label}
                    </button>
                  )}
                </div>
              ))}

              <button
                type="button"
                onClick={() => scrollTo('contact')}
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
