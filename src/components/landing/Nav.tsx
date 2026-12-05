import { useState, useEffect, useRef } from 'react';
import { m as motion, AnimatePresence, useScroll, useMotionValueEvent } from 'framer-motion';
import { ChevronDown, Menu, X } from 'lucide-react';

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
  const { scrollY } = useScroll();

  useMotionValueEvent(scrollY, 'change', (latest) => {
    setScrolled(latest > 24);
  });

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

  return (
    <header
      ref={navRef}
      className={`fixed top-0 left-0 right-0 z-[100] transition-colors duration-300 ${
        scrolled || mobileOpen
          ? 'bg-[#080B12]/90 backdrop-blur-md border-b border-white/[0.08]'
          : 'bg-gradient-to-b from-[#070A10]/80 to-transparent border-b border-transparent'
      }`}
      style={{ fontFamily: "'Inter', sans-serif" }}
    >
      <div className="max-w-[1280px] mx-auto px-5 sm:px-8 md:px-12 h-16 sm:h-[72px] flex items-center justify-between">
        {/* Left: Actual DuoKarma Emblem & Wordmark */}
        <a
          href="/"
          onClick={(e) => {
            if (window.location.pathname === '/') {
              e.preventDefault();
              scrollTo('top');
            }
          }}
          aria-label="DuoKarma Home"
          className="flex items-center gap-2.5 select-none focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#C5A46D] rounded-[4px] py-1"
        >
          <img
            src="/duokarma-emblem.png"
            alt="DuoKarma"
            width={28}
            height={28}
            className="w-7 h-7 object-contain rounded-[3px] shrink-0"
          />
          <span
            style={{ fontFamily: "'Fraunces', serif" }}
            className="text-[#F4F1EA] text-[1.28rem] font-medium tracking-[-0.015em] leading-none"
          >
            DuoKarma
          </span>
        </a>

        {/* Centre: Minimal Corporate Navigation */}
        <nav
          aria-label="Primary Navigation"
          className="hidden md:flex items-center gap-8"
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
                  className="inline-flex items-center gap-1 py-2 text-[13.5px] font-medium text-[#D6D2C9] hover:text-[#F4F1EA] transition-colors cursor-pointer focus-visible:outline-none focus-visible:text-[#C5A46D]"
                >
                  <span>{group.label}</span>
                  {hasItems && (
                    <ChevronDown
                      size={13}
                      strokeWidth={1.75}
                      className={`text-[#8F8B82] transition-transform duration-200 ${
                        isOpen ? 'rotate-180 text-[#C5A46D]' : ''
                      }`}
                    />
                  )}
                </button>

                {/* Restrained Corporate Dropdown */}
                <AnimatePresence>
                  {hasItems && isOpen && (
                    <motion.div
                      initial={{ opacity: 0, y: 6 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: 4 }}
                      transition={{ duration: 0.16, ease: 'easeOut' }}
                      role="menu"
                      className="absolute left-0 top-full mt-1 w-[310px] rounded-[6px] bg-[#0B0E16]/95 backdrop-blur-lg border border-white/[0.1] shadow-2xl p-2"
                    >
                      {group.items!.map((item) => (
                        <button
                          key={item.label}
                          type="button"
                          role="menuitem"
                          onClick={() => scrollTo(item.targetId)}
                          className="w-full text-left px-3 py-2.5 rounded-[4px] hover:bg-white/[0.04] transition-colors group cursor-pointer block"
                        >
                          <div className="text-[13px] font-medium text-[#F4F1EA] group-hover:text-[#C5A46D] transition-colors">
                            {item.label}
                          </div>
                          <div className="text-[12px] text-[#9A968D] leading-snug mt-0.5">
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

        {/* Right: Outlined Corporate CTA + Mobile Menu Toggle */}
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => scrollTo('contact')}
            className="hidden md:inline-flex items-center justify-center px-4 py-1.5 text-[13px] font-medium text-[#F4F1EA] border border-[#C5A46D]/60 hover:border-[#C5A46D] hover:bg-[#C5A46D]/10 rounded-[4px] transition-colors duration-200 cursor-pointer focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#C5A46D]"
          >
            Let&apos;s Talk
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileOpen}
            className="md:hidden inline-flex items-center justify-center w-9 h-9 rounded-[4px] border border-white/[0.12] text-[#F4F1EA] hover:border-[#C5A46D]/60 transition-colors cursor-pointer"
          >
            {mobileOpen ? <X size={18} /> : <Menu size={18} />}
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
            transition={{ duration: 0.2, ease: 'easeOut' }}
            className="md:hidden overflow-hidden border-t border-white/[0.08] bg-[#080B12]/98 backdrop-blur-xl"
          >
            <div className="px-5 py-5 flex flex-col gap-4">
              {NAV_GROUPS.map((group) => (
                <div key={group.id} className="border-b border-white/[0.06] pb-3 last:border-b-0 last:pb-0">
                  {group.items ? (
                    <div>
                      <div className="text-[11px] font-mono uppercase tracking-[0.16em] text-[#C5A46D] mb-2">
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
                className="mt-1 w-full py-2.5 text-center text-[13.5px] font-medium text-[#F4F1EA] border border-[#C5A46D]/70 hover:bg-[#C5A46D]/10 rounded-[4px] transition-colors cursor-pointer"
              >
                Let&apos;s Talk
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
