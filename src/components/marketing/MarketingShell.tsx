import React, { useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';
import { Footer } from '@/components/landing/Footer';
import { DuoKarmaWordmark } from '@/components/shared/DuoKarmaWordmark';

interface MarketingShellProps {
  children: React.ReactNode;
}

const TOP_LINKS = [
  { to: '/', label: 'Home' },
  { to: '/about', label: 'About' },
  { to: '/services', label: 'Services' },
  { to: '/work', label: 'Work' },
  { to: '/founders', label: 'Founders' },
  { to: '/insights', label: 'Insights' },
];

export function MarketingShell({ children }: MarketingShellProps) {
  const { pathname } = useLocation();

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);

  return (
    <div className="min-h-screen flex flex-col bg-[#F6F2E9] text-[#191815]">
      <header
        className="sticky top-0 z-50 border-b border-white/[0.08] backdrop-blur-md"
        style={{ backgroundColor: 'rgba(17, 19, 24, 0.92)' }}
      >
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6 h-[68px] sm:h-[76px] flex items-center justify-between gap-4">
          <Link
            to="/"
            aria-label="DuoKarma Home"
            className="flex items-center gap-2.5 sm:gap-3 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B9A078] rounded-sm"
          >
            <span className="relative flex items-center justify-center w-9 h-9 sm:w-10 sm:h-10 rounded-[7px] overflow-hidden ring-1 ring-[#B9A078]/30 bg-[#191C22]">
              <img
                src="/duokarma-emblem.png"
                alt="DuoKarma"
                width={40}
                height={40}
                className="w-full h-full object-cover scale-[1.12]"
              />
            </span>
            <DuoKarmaWordmark
              style={{ fontFamily: "'Fraunces', serif" }}
              className="text-[1.25rem] sm:text-[1.45rem] font-normal tracking-[-0.02em] text-[#F6F2E9]"
            />
          </Link>

          <nav aria-label="Primary Navigation" className="hidden md:flex items-center gap-1.5">
            {TOP_LINKS.map((item) => {
              const active =
                item.to === '/'
                  ? pathname === '/'
                  : pathname.startsWith(item.to.split('/').slice(0, 2).join('/'));
              return (
                <Link
                  key={item.to}
                  to={item.to}
                  aria-current={active ? 'page' : undefined}
                  className={`px-3.5 py-1.5 rounded-full text-[13px] font-medium transition-colors ${
                    active
                      ? 'bg-[#B9A078]/15 text-[#F6F2E9] border border-[#B9A078]/40'
                      : 'text-[#C6CEDB] hover:text-[#F6F2E9]'
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>

          <Link
            to="/contact"
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 sm:px-4 sm:py-2 rounded-full text-[12px] sm:text-[13px] font-medium bg-white/[0.08] hover:bg-[#B9A078] text-[#F1F1EF] hover:text-[#111318] border border-white/[0.14] hover:border-[#B9A078] transition-colors"
          >
            <span>Let&apos;s Talk</span>
            <ArrowUpRight size={13} strokeWidth={1.75} />
          </Link>
        </div>

        <nav
          aria-label="Mobile Navigation"
          className="md:hidden border-t border-white/[0.06] px-4 py-2 flex items-center justify-center gap-3 overflow-x-auto"
        >
          {TOP_LINKS.map((item) => {
            const active =
              item.to === '/'
                ? pathname === '/'
                : pathname.startsWith(item.to.split('/').slice(0, 2).join('/'));
            return (
              <Link
                key={item.to}
                to={item.to}
                className={`px-3 py-1 rounded-full text-[12px] font-medium whitespace-nowrap ${
                  active
                    ? 'bg-[#B9A078]/20 text-[#F6F2E9] border border-[#B9A078]/40'
                    : 'text-[#C6CEDB]'
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>
      </header>

      <main className="flex-1">{children}</main>

      <Footer />
    </div>
  );
}
