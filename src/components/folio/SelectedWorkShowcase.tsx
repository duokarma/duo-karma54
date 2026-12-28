import { useCallback, useEffect, useRef, useState } from 'react';
import { FOLIO_PROJECTS } from '@/components/landing/magazine/folio-projects';
import {
  ScrollableHeroPortfolio,
  type PortfolioPrivateEntry,
  type PortfolioProjectEntry,
} from '@/components/ui/scrollable-hero-portfolio';
import { trackSeoEvent } from '@/lib/analytics';

const DUOKARMA_BOOK_PROJECTS: PortfolioProjectEntry[] = [
  {
    number: '01',
    name: 'TEN11',
    subtitle: 'Luxury Salon Operating System',
    sector: 'Luxury Grooming & Beauty',
    delivery: 'Web Admin Portal',
    status: 'Production',
    overview:
      'Salon administration system coordinating client visits, stylist schedules, product inventory, digital QR receipts, and daily branch accounts inside one unified workspace.',
    highlights: [
      'Real-time branch overview with daily revenue & visit tracking',
      'Customer visit history, memberships & stylist scheduling',
      'Inventory tracking, digital invoices & daily expense ledgers',
    ],
    images: [
      {
        src: '/folio/ten11-1.webp',
        alt: 'TEN11 luxury salon operating portal interface',
        caption: 'TEN11 · Secured Branch Workspace',
        aspect: '1280 / 860',
        position: 'center center',
      },
    ],
  },
  {
    number: '02',
    name: 'ALVOUN',
    subtitle: 'Field Sales & Route Operations',
    sector: 'Distribution & Wholesale',
    delivery: 'Installable Mobile Web App',
    status: 'Production',
    overview:
      'Installable operations app built for field sales teams to manage territory routes, customer billing, procurement batches, and receivables seamlessly across phone and desktop.',
    highlights: [
      'Role-scoped access for distributed field representatives',
      'Interactive territory routing & assigned visit console',
      'Daily sales, receivables tracking & downloadable reports',
    ],
    images: [
      {
        src: '/folio/alvoun-1.webp',
        alt: 'ALVOUN field sales and route operations interface',
        caption: 'ALVOUN · Route & Sales Operations Console',
        aspect: '1280 / 860',
        position: 'center top',
      },
    ],
  },
  {
    number: '03',
    name: 'PATHWAY',
    subtitle: 'Education Consultancy & Admissions CRM',
    sector: 'Study Abroad & Admissions',
    delivery: 'Public Website + Admin CRM',
    status: 'Production',
    overview:
      'Editorial public platform paired with a dedicated admissions workspace allowing counsellors to coordinate student inquiries, university intakes, document records, and visa timelines.',
    highlights: [
      'Refined public showcase connected to admissions CRM',
      'Live boards for exam dates, intakes & visa milestones',
      'Organized student document records & inquiry routing',
    ],
    images: [
      {
        src: '/folio/pathway-1.webp',
        alt: 'PATHWAY education consultancy public website showcase',
        caption: 'PATHWAY · Editorial Web Showcase',
        aspect: '1280 / 860',
        position: 'center top',
      },
      {
        src: '/folio/pathway-2.webp',
        alt: 'PATHWAY internal admissions CRM workspace',
        caption: 'PATHWAY · Admissions CRM Console',
        aspect: '1280 / 860',
        position: 'center top',
      },
    ],
  },
  {
    number: '04',
    name: 'LEVEL UP',
    subtitle: 'Club Operations Terminal',
    sector: 'Hospitality & Gaming Lounge',
    delivery: 'Operations Terminal',
    status: 'Production',
    overview:
      'Live arena management terminal tailored for pool and snooker clubs with distinct manager and owner controls, automated session timing, player tabs, and snack billing.',
    highlights: [
      'Role-scoped floor manager and club owner access',
      'Automated pool & snooker table timers with flexible rates',
      'Integrated F&B add-ons, player tab tracking & shift ledgers',
    ],
    images: [
      {
        src: '/folio/levelup-1.webp',
        alt: 'LEVEL UP pool and snooker club operations terminal',
        caption: 'LEVEL UP · Role-Scoped Operations Terminal',
        aspect: '1280 / 860',
        position: 'center center',
      },
    ],
  },
  {
    number: '05',
    name: 'WOW SALON',
    subtitle: 'Multi-Branch Web & Admin Suite',
    sector: 'Luxury Salon & Grooming',
    delivery: 'Customer Website + Admin Suite',
    status: 'Production',
    overview:
      'Customer discovery website connected directly to a multi-branch salon portal unifying stylist appointments, service catalogs, digital invoicing, and complete client visit records.',
    highlights: [
      'Client-facing booking showcase synced to branch operations',
      'Unified stylist scheduling, commissions & service menus',
      'Client visit history, memberships & branch revenue reporting',
    ],
    images: [
      {
        src: '/folio/wow-salon-2.webp',
        alt: 'WOW SALON public luxury grooming website',
        caption: 'WOW SALON · Customer Discovery Experience',
        aspect: '16 / 9',
        position: 'center top',
      },
      {
        src: '/folio/wow-salon-1.webp',
        alt: 'WOW SALON multi-branch administration console',
        caption: 'WOW SALON · Multi-Branch Management Portal',
        aspect: '16 / 9',
        position: 'center top',
      },
    ],
  },
  {
    number: '06',
    name: 'DUOKARMA GYMOS',
    subtitle: 'Offline-First Gym Management Suite',
    sector: 'Gyms & Fitness Clubs',
    delivery: 'Windows Desktop Suite',
    status: 'Flagship Product',
    overview:
      'Dedicated offline-first desktop platform for gyms and fitness clubs built for uninterrupted front-desk operation, fast member check-in, invoicing, and per-branch data isolation.',
    highlights: [
      'Continuous offline front-desk reliability across power or network dips',
      'Fast QR member attendance check-in & renewal tracking',
      'Automated receipts, member messaging & branch analytics',
    ],
    images: [
      {
        src: '/folio/gymos-1.jpg',
        alt: 'DuoKarma GymOS desktop fitness club management software',
        caption: 'DuoKarma GymOS · Desktop Management Workspace',
        aspect: '16 / 9',
        position: 'center center',
      },
    ],
  },
  {
    number: '07',
    name: 'AL SAYAB',
    subtitle: 'Automated Concierge & CRM Suite',
    sector: 'Luxury Real Estate',
    delivery: 'Interactive Showcase & CRM',
    status: 'Live Showcase',
    overview:
      'Interactive property concierge workspace automating round-the-clock inquiry replies, instant brochure and payment-plan sharing, buyer qualification, and broker handoff.',
    highlights: [
      'Automated concierge conversation flows for property inquiries',
      'Instant digital brochure & payment-plan dispatch',
      'Structured 4-stage lead qualification & broker handover',
    ],
    images: [
      {
        src: '/folio/al-sayab-1.webp',
        alt: 'Al Sayab Real Estate concierge and CRM preview',
        caption: 'AL SAYAB · Concierge & Pipeline Workspace',
        aspect: '1280 / 860',
        position: 'center top',
      },
    ],
  },
  {
    number: '08',
    name: 'EVAN-E-HAKIMI',
    subtitle: 'Banquet Venue & Hall Booking Web',
    sector: 'Events & Banquet Venues',
    delivery: 'Public Venue Website',
    status: 'Live Website',
    overview:
      'Dedicated venue showcase for Evan-e-Hakimi & Qadri Hall highlighting dual event spaces, photography galleries, availability checks, and direct booking contact with management.',
    highlights: [
      'Dual banquet showcase for Evan-e-Hakimi & Qadri Hall',
      'Curated hall gallery and event capacity presentation',
      'Direct hall availability requests & one-tap contact',
    ],
    images: [
      {
        src: '/folio/hakimi-1.webp',
        alt: 'Evan-e-Hakimi banquet venue showcase website',
        caption: 'EVAN-E-HAKIMI · Dual Banquet Venue Website',
        aspect: '1024 / 426',
        position: 'center center',
      },
    ],
  },
];

const DUOKARMA_PRIVATE_SYSTEMS: PortfolioPrivateEntry[] = [
  {
    name: 'AL-BHURANI',
    subtitle: 'Franchise Billing & Barcode Inventory',
    summary:
      'Retail billing terminal with barcode sticker generation, fast receipt checkout, batch expiry tracking, and real-time stock control.',
  },
  {
    name: 'VJ HAIR & BEAUTY',
    subtitle: 'Salon Operations & Client Ledger',
    summary:
      'Private salon scheduling workspace organizing daily appointments, recurring packages, staff payouts, and automated digital billing.',
  },
  {
    name: 'DuoKarma Business Hub',
    subtitle: 'Internal Operations Platform',
    summary:
      'Private internal platform engineered solely to manage DuoKarma operations, separate from all software deliverables built for clients.',
  },
];

export function SelectedWorkShowcase() {
  const folioSectionRef = useRef<HTMLElement>(null);
  const trackedRef = useRef(false);
  const [bookOpen, setBookOpen] = useState(false);

  const handleBookStateChange = useCallback(
    ({ bookOpen: isOpen, chapter }: { bookOpen: boolean; chapter: number }) => {
      setBookOpen((prev) => {
        if (prev !== isOpen) {
          window.dispatchEvent(
            new CustomEvent('duokarma:folio-state', {
              detail: { isOpen, chapter },
            })
          );
        }
        return isOpen;
      });
    },
    []
  );

  useEffect(() => {
    const el = folioSectionRef.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (!entry) return;
        const inView = entry.isIntersecting;
        window.dispatchEvent(
          new CustomEvent('duokarma:folio-state', {
            detail: { isOpen: bookOpen, inView },
          })
        );
        if (inView && !trackedRef.current) {
          trackedRef.current = true;
          trackSeoEvent('portfolio_open', { surface: 'engineering_folio_book' });
        }
      },
      { threshold: 0.05 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [bookOpen]);

  return (
    <>
      <ScrollableHeroPortfolio
        theme="dark"
        sectionId="folio"
        sectionRef={folioSectionRef}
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
        projects={DUOKARMA_BOOK_PROJECTS}
        privateSystems={DUOKARMA_PRIVATE_SYSTEMS}
      />

      {/* Semantic crawlable archive links for accessibility & indexing */}
      <div className="sr-only" aria-label="DuoKarma Software Portfolio Directory">
        <h2>DuoKarma Software Portfolio</h2>
        <ul>
          {FOLIO_PROJECTS.map((project) => (
            <li key={project.id}>
              {project.number} {project.name} — {project.category} ({project.platform})
            </li>
          ))}
        </ul>
      </div>
    </>
  );
}

export default SelectedWorkShowcase;
