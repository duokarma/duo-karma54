import { Link } from 'react-router-dom';
import { useConsent } from '@/hooks/use-consent';

export function Footer() {
  const { openPreferences } = useConsent();

  return (
    <footer
      id="footer"
      className="px-[5%] pt-16 sm:pt-20 pb-24 md:pb-20 border-t border-[#DED6C5]"
      style={{
        background: '#F6F2E9',
        color: '#191815',
      }}
    >
      <div className="max-w-6xl mx-auto">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10 md:gap-12 pb-12 sm:pb-14 border-b border-[#DED6C5]">
          <div className="md:col-span-6">
            <div
              className="text-[11px] uppercase tracking-[0.2em] mb-4 text-[#8C6F47]"
              style={{ fontFamily: "'IBM Plex Mono', monospace" }}
            >
              GET IN TOUCH
            </div>
            <h2
              className="text-3xl sm:text-4xl font-normal tracking-tight mb-3 text-[#191815]"
              style={{ fontFamily: "'Fraunces', serif", lineHeight: 1.15 }}
            >
              Have a project in mind?
            </h2>
            <p
              className="text-sm sm:text-base max-w-md leading-relaxed text-[#575147]"
              style={{ fontFamily: "'Inter', sans-serif" }}
            >
              Let&apos;s discuss what we can build together.
            </p>
          </div>

          <div className="md:col-span-6 flex flex-col justify-center md:items-end">
            <div className="flex flex-col gap-5 md:text-right">
              <div>
                <div
                  className="text-[11px] uppercase tracking-[0.16em] mb-1.5 text-[#6F685C]"
                  style={{ fontFamily: "'IBM Plex Mono', monospace" }}
                >
                  Phone
                </div>
                <a
                  href="tel:+919313846266"
                  className="inline-block text-lg sm:text-xl text-[#191815] hover:text-[#8C6F47] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8C6F47] rounded"
                  style={{ fontFamily: "'Fraunces', serif" }}
                >
                  +91 9313846266
                </a>
              </div>

              <div>
                <div
                  className="text-[11px] uppercase tracking-[0.16em] mb-1.5 text-[#6F685C]"
                  style={{ fontFamily: "'IBM Plex Mono', monospace" }}
                >
                  Email
                </div>
                <a
                  href="mailto:duokarma54@gmail.com"
                  className="inline-block text-base sm:text-xl break-all sm:break-normal text-[#191815] hover:text-[#8C6F47] transition-colors border-b border-[#8C6F47]/40 hover:border-[#8C6F47] pb-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8C6F47] rounded-sm"
                  style={{ fontFamily: "'Fraunces', serif" }}
                >
                  duokarma54@gmail.com
                </a>
              </div>
            </div>
          </div>
        </div>

        <div className="py-6 border-b border-[#DED6C5] flex flex-wrap items-center justify-between gap-4 text-[12.5px]" style={{ fontFamily: "'IBM Plex Mono', monospace" }}>
          <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
            <Link to="/services/custom-software" className="text-[#575147] hover:text-[#8C6F47] transition-colors">
              Custom Software
            </Link>
            <Link to="/services/erp-crm-systems" className="text-[#575147] hover:text-[#8C6F47] transition-colors">
              ERP &amp; CRM
            </Link>
            <Link to="/services/admin-dashboards" className="text-[#575147] hover:text-[#8C6F47] transition-colors">
              Admin Dashboards
            </Link>
            <Link to="/services/ai-automation" className="text-[#575147] hover:text-[#8C6F47] transition-colors">
              AI Automation
            </Link>
          </div>
          <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
            <Link to="/work" className="text-[#575147] hover:text-[#8C6F47] transition-colors">
              Case Studies
            </Link>
            <Link to="/insights" className="text-[#575147] hover:text-[#8C6F47] transition-colors">
              Insights
            </Link>
          </div>
        </div>

        <div className="pt-8 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 sm:gap-6">
          <div style={{ fontFamily: "'Fraunces', serif", fontSize: 15, color: '#191815' }}>
            DuoKarma — Your Vision, Engineered.
          </div>

          <nav
            aria-label="Legal and privacy"
            className="flex flex-wrap items-center gap-4 sm:gap-6"
            style={{ fontFamily: "'IBM Plex Mono', monospace", fontSize: 12 }}
          >
            <Link
              to="/privacy-policy"
              className="text-[#575147] transition-colors hover:text-[#8C6F47] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8C6F47] rounded"
            >
              Privacy Policy
            </Link>
            <Link
              to="/cookie-policy"
              className="text-[#575147] transition-colors hover:text-[#8C6F47] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8C6F47] rounded"
            >
              Cookie Policy
            </Link>
            <button
              type="button"
              onClick={openPreferences}
              className="text-[#575147] transition-colors hover:text-[#8C6F47] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8C6F47] rounded cursor-pointer"
            >
              Cookie Preferences
            </button>
          </nav>

          <div style={{ fontFamily: "'IBM Plex Mono', monospace", fontSize: 12, color: '#6F685C' }}>
            © 2026 DuoKarma
          </div>
        </div>
      </div>
    </footer>
  );
}
