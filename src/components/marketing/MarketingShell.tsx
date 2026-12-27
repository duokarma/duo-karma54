import React, { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { Footer } from '@/components/landing/Footer';
import { Nav } from '@/components/landing/Nav';

interface MarketingShellProps {
  children: React.ReactNode;
}

export function MarketingShell({ children }: MarketingShellProps) {
  const { pathname } = useLocation();

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);

  return (
    <div className="min-h-screen flex flex-col bg-[#F6F2E9] text-[#191815]">
      <Nav />
      <div className="h-[64px] sm:h-[76px] lg:h-[84px] bg-[#15171C] shrink-0" aria-hidden="true" />

      <main className="flex-1">{children}</main>

      <Footer showTopBlend={false} />
    </div>
  );
}
