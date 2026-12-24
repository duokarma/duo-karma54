import { Link } from 'react-router-dom';
import { useConsent } from '@/hooks/use-consent';
import { DuoKarmaWordmark } from '@/components/shared/DuoKarmaWordmark';
import { trackSeoEvent } from '@/lib/analytics';

export function ContactSection() {
  return (
    <section
      id="footer"
      aria-labelledby="contact-heading"
      className="px-[5%] pt-12 sm:pt-20 pb-10 sm:pb-14 border-t border-[#DED6C5]"
      style={{
        background: '#F6F2E9',
        color: '#191815',
      }}
    >
      <div className="max-w-6xl mx-auto">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10 md:gap-12">
          <div className="md:col-span-6">
            <div
              className="text-[11px] uppercase tracking-[0.2em] mb-4 text-[#8C6F47]"
              style={{ fontFamily: "'IBM Plex Mono', monospace" }}
            >
              GET IN TOUCH
            </div>
            <h2
              id="contact-heading"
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
                  onClick={() =>
                    trackSeoEvent('contact_click', { method: 'phone', location: 'footer_section' })
                  }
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
                  onClick={() =>
                    trackSeoEvent('contact_click', { method: 'email', location: 'footer_section' })
                  }
                  className="inline-block text-base sm:text-xl break-all sm:break-normal text-[#191815] hover:text-[#8C6F47] transition-colors border-b border-[#8C6F47]/40 hover:border-[#8C6F47] pb-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8C6F47] rounded-sm"
                  style={{ fontFamily: "'Fraunces', serif" }}
                >
                  duokarma54@gmail.com
                </a>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export function FooterBar() {
  const { openPreferences } = useConsent();

  return (
    <footer
      className="px-[5%] pt-8 pb-24 md:pb-20 border-t border-[#DED6C5]"
      style={{
        background: '#F6F2E9',
        color: '#191815',
      }}
    >
      <div className="max-w-6xl mx-auto flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 sm:gap-6">
        <div style={{ fontFamily: "'Fraunces', serif", fontSize: 15, color: '#191815' }}>
          <DuoKarmaWordmark /> — Technology &amp; Software Engineering Company · Gandhinagar, Gujarat, India
        </div>

        <nav
          aria-label="Site directory and legal"
          className="flex flex-wrap items-center gap-4 sm:gap-5"
          style={{ fontFamily: "'IBM Plex Mono', monospace", fontSize: 12 }}
        >
          <Link
            to="/about"
            className="text-[#575147] transition-colors hover:text-[#8C6F47] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8C6F47] rounded"
          >
            About
          </Link>
          <Link
            to="/services"
            className="text-[#575147] transition-colors hover:text-[#8C6F47] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8C6F47] rounded"
          >
            Services
          </Link>
          <Link
            to="/work"
            className="text-[#575147] transition-colors hover:text-[#8C6F47] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8C6F47] rounded"
          >
            Work
          </Link>
          <Link
            to="/founders"
            className="text-[#575147] transition-colors hover:text-[#8C6F47] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8C6F47] rounded"
          >
            Founders
          </Link>
          <Link
            to="/insights"
            className="text-[#575147] transition-colors hover:text-[#8C6F47] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8C6F47] rounded"
          >
            Insights
          </Link>
          <Link
            to="/contact"
            className="text-[#575147] transition-colors hover:text-[#8C6F47] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8C6F47] rounded"
          >
            Contact
          </Link>
          <Link
            to="/privacy-policy"
            className="text-[#575147] transition-colors hover:text-[#8C6F47] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8C6F47] rounded"
          >
            Privacy
          </Link>
          <Link
            to="/cookie-policy"
            className="text-[#575147] transition-colors hover:text-[#8C6F47] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8C6F47] rounded"
          >
            Cookies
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
    </footer>
  );
}

export function Footer() {
  return (
    <>
      <ContactSection />
      <FooterBar />
    </>
  );
}
