import { Link } from 'react-router-dom';
import { COLORS } from './ui/theme';
import { useConsent } from '@/hooks/use-consent';

export function Footer() {
  const { openPreferences } = useConsent();

  return (
    <footer
      style={{
        padding: '34px 5% 100px',
        borderTop: `1px solid ${COLORS.line}`,
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        flexWrap: 'wrap',
        gap: '14px 24px',
      }}
    >
      <div style={{ fontFamily: "'Fraunces', serif", fontSize: 15, color: COLORS.secondary }}>
        DuoKarma © 2026
      </div>

      <nav
        aria-label="Legal and privacy"
        className="flex flex-wrap items-center gap-4 sm:gap-6"
        style={{ fontFamily: "'IBM Plex Mono', monospace", fontSize: 12 }}
      >
        <Link
          to="/privacy-policy"
          className="text-[#A6A197] transition-colors hover:text-[#C5A46D] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C5A46D] rounded"
        >
          Privacy Policy
        </Link>
        <Link
          to="/cookie-policy"
          className="text-[#A6A197] transition-colors hover:text-[#C5A46D] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C5A46D] rounded"
        >
          Cookie Policy
        </Link>
        <button
          type="button"
          onClick={openPreferences}
          className="text-[#A6A197] transition-colors hover:text-[#C5A46D] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C5A46D] rounded cursor-pointer"
        >
          Cookie Preferences
        </button>
      </nav>

      <div style={{ fontFamily: "'IBM Plex Mono', monospace", fontSize: 12, color: COLORS.secondary }}>
        Designed &amp; Engineered by DuoKarma
      </div>
    </footer>
  );
}
