import { useCallback, useEffect, useRef, useState } from 'react';
import { FOLIO_PROJECTS } from '@/components/landing/magazine/folio-projects';
import {
  ScrollableHeroPortfolio,
  type PortfolioNote,
} from '@/components/ui/scrollable-hero-portfolio';
import { trackSeoEvent } from '@/lib/analytics';

const DUOKARMA_FOLIO_NOTES: PortfolioNote[] = [
  {
    eyebrow: "00 · Reader's Guide",
    title: 'Inside DuoKarma Folio.',
    copy: 'Each spread highlights production software engineered by DuoKarma across web platforms, mobile apps, and business management systems. Hover to animate or scroll each page for project specifications.',
    theme: 'paper',
    specs: [
      ['Company', 'DuoKarma'],
      ['Co-Founders', 'Hatim Suttar & Moiz Dheela'],
      ['Navigation', 'Scroll at edge to turn sheet'],
    ],
  },
  {
    eyebrow: '01 · TEN11',
    title: 'Luxury Salon Operating System.',
    copy: FOLIO_PROJECTS[0].overview,
    theme: 'sand',
    image: FOLIO_PROJECTS[0].screenshots[0],
    alt: 'TEN11 luxury salon operating system interface',
    position: 'center top',
    specs: [
      ['Platform', FOLIO_PROJECTS[0].platform],
      ['Stack', FOLIO_PROJECTS[0].stack.slice(0, 4).join(' · ')],
    ],
  },
  {
    eyebrow: '02 · ALVOUN',
    title: 'Field Sales & Route PWA.',
    copy: FOLIO_PROJECTS[1].overview,
    theme: 'optic',
    image: FOLIO_PROJECTS[1].screenshots[0],
    alt: 'ALVOUN field sales and route operations PWA',
    position: 'center top',
    specs: [
      ['Platform', FOLIO_PROJECTS[1].platform],
      ['Stack', FOLIO_PROJECTS[1].stack.slice(0, 4).join(' · ')],
    ],
  },
  {
    eyebrow: '03 · PATHWAY',
    title: 'Education Consultancy CRM.',
    copy: FOLIO_PROJECTS[2].overview,
    theme: 'optic',
    image: FOLIO_PROJECTS[2].screenshots[0],
    alt: 'PATHWAY education consultancy website and admin CRM',
    position: 'center top',
    specs: [
      ['Platform', FOLIO_PROJECTS[2].platform],
      ['Stack', FOLIO_PROJECTS[2].stack.slice(0, 4).join(' · ')],
    ],
  },
  {
    eyebrow: '04 · DUOKARMA GYMOS',
    title: 'Offline-First Gym Management OS.',
    copy: FOLIO_PROJECTS[6].overview,
    theme: 'night',
    image: '/folio/gymos-1.jpg',
    alt: 'DuoKarma GymOS desktop fitness club management software',
    position: 'center center',
    specs: [
      ['Platform', FOLIO_PROJECTS[6].platform],
      ['Stack', FOLIO_PROJECTS[6].stack.slice(0, 4).join(' · ')],
    ],
  },
  {
    eyebrow: '05 · LEVEL UP',
    title: 'Club Operations Terminal.',
    copy: FOLIO_PROJECTS[3].overview,
    theme: 'night',
    image: FOLIO_PROJECTS[3].screenshots[0],
    alt: 'LEVEL UP pool and snooker club operations terminal',
    position: 'center top',
    specs: [
      ['Platform', FOLIO_PROJECTS[3].platform],
      ['Stack', FOLIO_PROJECTS[3].stack.slice(0, 4).join(' · ')],
    ],
  },
  {
    eyebrow: '06 · WOW SALON',
    title: 'Multi-Branch Web & Admin Suite.',
    copy: FOLIO_PROJECTS[4].overview,
    theme: 'ice',
    image: FOLIO_PROJECTS[4].screenshots[1] ?? FOLIO_PROJECTS[4].screenshots[0],
    alt: 'WOW SALON website and multi-branch booking portal',
    position: 'center top',
    specs: [
      ['Platform', FOLIO_PROJECTS[4].platform],
      ['Stack', FOLIO_PROJECTS[4].stack.slice(0, 4).join(' · ')],
    ],
  },
  {
    eyebrow: '07 · AL-BHURANI & VJ SALON',
    title: 'Retail POS & Branch Suites.',
    copy: `${FOLIO_PROJECTS[5].overview} ${FOLIO_PROJECTS[7].overview}`,
    theme: 'ice',
    specs: [
      ['AL-BHURANI', FOLIO_PROJECTS[5].platform],
      ['VJ Hair & Beauty', FOLIO_PROJECTS[7].platform],
    ],
  },
  {
    eyebrow: '08 · EVAN-E-HAKIMI',
    title: 'Banquet Venue & Booking Web.',
    copy: FOLIO_PROJECTS[9].overview,
    theme: 'moss',
    image: FOLIO_PROJECTS[9].screenshots[0],
    alt: 'Evan-e-Hakimi and Qadri Hall banquet booking website',
    position: 'center top',
    specs: [
      ['Platform', FOLIO_PROJECTS[9].platform],
      ['Sector', FOLIO_PROJECTS[9].sector],
    ],
  },
  {
    eyebrow: '09 · AL SAYAB CONCIERGE',
    title: 'Automated Concierge & CRM.',
    copy: FOLIO_PROJECTS[8].overview,
    theme: 'sand',
    image: FOLIO_PROJECTS[8].screenshots[0],
    alt: 'Al Sayab Concierge automated WhatsApp and CRM showcase',
    position: 'center top',
    specs: [
      ['Platform', FOLIO_PROJECTS[8].platform],
      ['Demo Route', '/demo/dubai-real-estate'],
    ],
  },
  {
    eyebrow: '10 · DUOKARMA',
    title: 'Built Around Operations.',
    copy: 'DuoKarma is an independent technology and software company building custom software, web platforms, mobile applications, business management systems, and intelligent automation solutions.',
    theme: 'paper',
    specs: [
      ['Co-Founders', 'Hatim Suttar & Moiz Dheela'],
      ['Contact', 'duokarma54@gmail.com'],
    ],
  },
  {
    eyebrow: '11 · COLOPHON',
    title: 'Engineering Folio 2026.',
    copy: 'Continue scrolling down to review capabilities, 3D system modules, our delivery process, and official company details.',
    theme: 'night',
    specs: [
      ['Website', 'https://duokarma.in'],
      ['Direct Line', '+91 93138 46266'],
    ],
  },
];

export default function SelectedWorkShowcase() {
  const sectionRef = useRef<HTMLElement>(null);
  const [inView, setInView] = useState(false);
  const [isOpen, setIsOpen] = useState(false);
  const openedTrackedRef = useRef(false);

  // Notify NexusWidget so its floating greeting stays clear while browsing the folio book
  useEffect(() => {
    const el = sectionRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') return;
    const observer = new IntersectionObserver(
      (entries) => {
        setInView(Boolean(entries[0]?.isIntersecting));
      },
      { threshold: 0.15 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    window.dispatchEvent(
      new CustomEvent('duokarma:folio-state', {
        detail: { inView, isOpen },
      })
    );
  }, [inView, isOpen]);

  const handleBookStateChange = useCallback(
    ({ bookOpen }: { bookOpen: boolean; chapter: number; at: number }) => {
      setIsOpen(bookOpen);
      if (bookOpen && !openedTrackedRef.current) {
        openedTrackedRef.current = true;
        trackSeoEvent('project_click', {
          source: 'scrollable_folio_book',
          project_id: 'engineering-folio',
        });
      }
    },
    []
  );

  return (
    <div className="relative z-[2] -mt-px">
      <ScrollableHeroPortfolio
        theme="dark"
        sectionId="folio"
        sectionRef={sectionRef}
        hideHeader
        embedded
        onBookStateChange={handleBookStateChange}
        brand="DuoKarma"
        edition="Engineering Folio"
        eyebrow="Selected Work · 2026"
        headline="Selected"
        headlineAccent="works."
        intro="Custom software, web platforms, mobile apps, and intelligent business systems."
        scrollHint="Scroll to open the book"
        year="2026"
        notes={DUOKARMA_FOLIO_NOTES}
      />

      {/* Semantic SEO & Screen-Reader Index of All 10 DuoKarma Production Projects */}
      <div className="sr-only">
        <h3>DuoKarma Selected Work — Complete 10-Project Archive</h3>
        <ol>
          {FOLIO_PROJECTS.map((p) => (
            <li key={p.id}>
              {p.number} {p.name} ({p.category}): {p.overview}
            </li>
          ))}
        </ol>
      </div>
    </div>
  );
}
