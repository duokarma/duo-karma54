import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, SlidersHorizontal } from 'lucide-react';
import { useConsent } from '@/hooks/use-consent';
import { COLORS } from '@/components/landing/ui/theme';

export function CookiePolicyPage() {
  const { consent, openPreferences } = useConsent();

  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  return (
    <main
      className="min-h-screen px-[5%] py-14 sm:py-20"
      style={{ background: COLORS.bg, color: COLORS.text }}
    >
      <div className="mx-auto max-w-[780px]">
        <div className="mb-10 flex flex-wrap items-center justify-between gap-4">
          <Link
            to="/"
            className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.16em] text-[#C5A46D] transition-colors hover:text-[#D7BC8C] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C5A46D] rounded"
            style={{ fontFamily: "'IBM Plex Mono', monospace" }}
          >
            <ArrowLeft size={14} />
            <span>Back to DuoKarma</span>
          </Link>

          <button
            type="button"
            onClick={openPreferences}
            className="inline-flex items-center gap-2 rounded-full bg-[#C5A46D] px-4 py-2 text-[11.5px] font-semibold uppercase tracking-[0.1em] text-[#070B13] transition-colors hover:bg-[#D7BC8C] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C5A46D] cursor-pointer"
            style={{ fontFamily: "'IBM Plex Mono', monospace" }}
          >
            <SlidersHorizontal size={12} />
            <span>Manage Cookie Preferences</span>
          </button>
        </div>

        <div
          className="text-[11px] uppercase tracking-[0.18em] text-[#C5A46D]"
          style={{ fontFamily: "'IBM Plex Mono', monospace" }}
        >
          Transparency &amp; Storage
        </div>
        <h1
          className="mt-3 text-4xl sm:text-5xl font-normal tracking-tight text-[#F2EEE6]"
          style={{ fontFamily: "'Fraunces', serif" }}
        >
          Cookie Policy
        </h1>
        <p
          className="mt-4 text-sm text-[#A6A197]"
          style={{ fontFamily: "'IBM Plex Mono', monospace" }}
        >
          Current preference status:{' '}
          <span className="text-[#D7BC8C]">
            {consent
              ? `Saved (Necessary: Active, Analytics: ${consent.analytics ? 'On' : 'Off'}, Marketing: ${consent.marketing ? 'On' : 'Off'})`
              : 'No preference saved yet (Optional categories disabled)'}
          </span>
        </p>

        <div className="mt-10 space-y-8 border-t border-[#292720] pt-8 text-[15px] leading-[1.75] text-[#C9C3B8]">
          <section className="space-y-3">
            <h2
              className="text-xl font-normal text-[#F2EEE6]"
              style={{ fontFamily: "'Fraunces', serif" }}
            >
              1. Strictly Necessary Storage (Always Enabled)
            </h2>
            <p>
              These items are required for core site behaviour, saving your consent decisions, and
              supporting authenticated internal routes. They cannot be turned off.
            </p>
            <div className="overflow-hidden rounded-xl border border-[#292720] bg-[#11110F]">
              <table className="w-full text-left text-[13px]">
                <thead className="border-b border-[#292720] bg-[#151512] text-[11px] uppercase tracking-[0.12em] text-[#C5A46D]">
                  <tr>
                    <th className="px-4 py-3 font-medium">Name</th>
                    <th className="px-4 py-3 font-medium">Mechanism</th>
                    <th className="px-4 py-3 font-medium">Purpose</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#292720] text-[#A6A197]">
                  <tr>
                    <td className="px-4 py-3 font-mono text-[#F2EEE6]">dk_consent</td>
                    <td className="px-4 py-3">First-party cookie (180 days)</td>
                    <td className="px-4 py-3">Records your saved consent categories.</td>
                  </tr>
                  <tr>
                    <td className="px-4 py-3 font-mono text-[#F2EEE6]">duokarma_cookie_consent_v1</td>
                    <td className="px-4 py-3">localStorage</td>
                    <td className="px-4 py-3">Persists versioned consent preferences locally.</td>
                  </tr>
                  <tr>
                    <td className="px-4 py-3 font-mono text-[#F2EEE6]">duokarrma-theme</td>
                    <td className="px-4 py-3">localStorage</td>
                    <td className="px-4 py-3">Preserves visual theme state across sessions.</td>
                  </tr>
                  <tr>
                    <td className="px-4 py-3 font-mono text-[#F2EEE6]">dk_partner_session</td>
                    <td className="px-4 py-3">localStorage (auth routes only)</td>
                    <td className="px-4 py-3">Maintains signed-in studio workspace sessions.</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </section>

          <section className="space-y-3">
            <h2
              className="text-xl font-normal text-[#F2EEE6]"
              style={{ fontFamily: "'Fraunces', serif" }}
            >
              2. Analytics (Optional)
            </h2>
            <p>
              Analytics cookies and measurement scripts are disabled by default and are never loaded
              before you grant consent for the Analytics category.
            </p>
          </section>

          <section className="space-y-3">
            <h2
              className="text-xl font-normal text-[#F2EEE6]"
              style={{ fontFamily: "'Fraunces', serif" }}
            >
              3. Marketing (Optional)
            </h2>
            <p>
              Marketing cookies and attribution scripts are disabled by default and are never loaded
              before you grant consent for the Marketing category.
            </p>
          </section>

          <section className="space-y-3">
            <h2
              className="text-xl font-normal text-[#F2EEE6]"
              style={{ fontFamily: "'Fraunces', serif" }}
            >
              4. Updating or Withdrawing Consent
            </h2>
            <p>
              You can change your preferences at any time via{' '}
              <button
                type="button"
                onClick={openPreferences}
                className="text-[#C5A46D] underline underline-offset-4 hover:text-[#D7BC8C] cursor-pointer"
              >
                Manage Cookie Preferences
              </button>{' '}
              or read our{' '}
              <Link
                to="/privacy-policy"
                className="text-[#C5A46D] underline underline-offset-4 hover:text-[#D7BC8C]"
              >
                Privacy Policy
              </Link>
              .
            </p>
          </section>
        </div>
      </div>
    </main>
  );
}
