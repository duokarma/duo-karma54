import { Link } from 'react-router-dom';
import { COLORS } from './ui/theme';
import { useConsent } from '@/hooks/use-consent';

export function Footer() {
  const { openPreferences } = useConsent();

  return (
    <footer
      id="footer"
      className="px-[5%] pt-16 sm:pt-20 pb-[100px]"
      style={{
        borderTop: `1px solid ${COLORS.line}`,
        background: COLORS.bg,
      }}
    >
      <div className="max-w-6xl mx-auto">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10 md:gap-12 pb-12 sm:pb-14 border-b border-[#292D35]">
          <div className="md:col-span-6">
            <div
              className="text-[11px] uppercase tracking-[0.2em] mb-4"
              style={{ fontFamily: "'IBM Plex Mono', monospace", color: COLORS.accent }}
            >
              GET IN TOUCH
            </div>
            <h2
              className="text-3xl sm:text-4xl font-normal tracking-tight mb-3"
              style={{ fontFamily: "'Fraunces', serif", color: COLORS.text, lineHeight: 1.15 }}
            >
              Have a project in mind?
            </h2>
            <p
              className="text-sm sm:text-base max-w-md leading-relaxed"
              style={{ fontFamily: "'Inter', sans-serif", color: COLORS.secondary }}
            >
              Let&apos;s discuss what we can build together.
            </p>
          </div>

          <div className="md:col-span-6 flex flex-col justify-center md:items-end">
            <div className="flex flex-col gap-5 md:text-right">
              <div>
                <div
                  className="text-[11px] uppercase tracking-[0.16em] mb-1.5"
                  style={{ fontFamily: "'IBM Plex Mono', monospace", color: COLORS.secondary }}
                >
                  Phone
                </div>
                <a
                  href="tel:+919313846266"
                  className="inline-block text-lg sm:text-xl text-[#F1F1EF] hover:text-[#B9A078] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B9A078] rounded"
                  style={{ fontFamily: "'Fraunces', serif" }}
                >
                  +91 9313846266
                </a>
              </div>

              <div>
                <div
                  className="text-[11px] uppercase tracking-[0.16em] mb-1.5"
                  style={{ fontFamily: "'IBM Plex Mono', monospace", color: COLORS.secondary }}
                >
                  Email
                </div>
                <a
                  href="mailto:duokarma54@gmail.com"
                  className="inline-block text-lg sm:text-xl text-[#F1F1EF] hover:text-[#B9A078] transition-colors border-b border-[#B9A078]/40 hover:border-[#B9A078] pb-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B9A078] rounded-sm"
                  style={{ fontFamily: "'Fraunces', serif" }}
                >
                  duokarma54@gmail.com
                </a>
              </div>
            </div>
          </div>
        </div>

        <div className="pt-8 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 sm:gap-6">
          <div style={{ fontFamily: "'Fraunces', serif", fontSize: 15, color: COLORS.text }}>
            DuoKarma — Your Vision, Engineered.
          </div>

          <nav
            aria-label="Legal and privacy"
            className="flex flex-wrap items-center gap-4 sm:gap-6"
            style={{ fontFamily: "'IBM Plex Mono', monospace", fontSize: 12 }}
          >
            <Link
              to="/privacy-policy"
              className="text-[#AAB4C2] transition-colors hover:text-[#B9A078] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B9A078] rounded"
            >
              Privacy Policy
            </Link>
            <Link
              to="/cookie-policy"
              className="text-[#AAB4C2] transition-colors hover:text-[#B9A078] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B9A078] rounded"
            >
              Cookie Policy
            </Link>
            <button
              type="button"
              onClick={openPreferences}
              className="text-[#AAB4C2] transition-colors hover:text-[#B9A078] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B9A078] rounded cursor-pointer"
            >
              Cookie Preferences
            </button>
          </nav>

          <div style={{ fontFamily: "'IBM Plex Mono', monospace", fontSize: 12, color: COLORS.secondary }}>
            © 2026 DuoKarma
          </div>
        </div>
      </div>
    </footer>
  );
}
