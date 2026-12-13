import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, SlidersHorizontal } from 'lucide-react';
import { useConsent } from '@/hooks/use-consent';
import { COLORS } from '@/components/landing/ui/theme';
import { useSeoMeta } from '@/lib/seo';

export function CookiePolicyPage() {
  useSeoMeta({
    title: 'Cookie Policy | DuoKarma',
    description:
      'Review DuoKarma cookie categories, strictly necessary storage, and consent preferences.',
    canonicalPath: '/cookie-policy',
    robots: 'index, follow',
  });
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
            className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.16em] text-[#B9A078] transition-colors hover:text-[#CBB591] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B9A078] rounded"
            style={{ fontFamily: "'IBM Plex Mono', monospace" }}
          >
            <ArrowLeft size={14} />
            <span>Back to DuoKarma</span>
          </Link>

          <button
            type="button"
            onClick={openPreferences}
            className="inline-flex items-center gap-2 rounded-full bg-[#B9A078] px-4 py-2 text-[11.5px] font-semibold uppercase tracking-[0.1em] text-[#111318] transition-colors hover:bg-[#CBB591] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B9A078] cursor-pointer"
            style={{ fontFamily: "'IBM Plex Mono', monospace" }}
          >
            <SlidersHorizontal size={12} />
            <span>Manage Cookie Preferences</span>
          </button>
        </div>

        <div
          className="text-[11px] uppercase tracking-[0.18em] text-[#B9A078]"
          style={{ fontFamily: "'IBM Plex Mono', monospace" }}
        >
          Transparency &amp; Storage
        </div>
        <h1
          className="mt-3 text-4xl sm:text-5xl font-normal tracking-tight text-[#F1F1EF]"
          style={{ fontFamily: "'Fraunces', serif" }}
        >
          Cookie Policy
        </h1>
        <p
          className="mt-4 text-sm text-[#AAB4C2]"
          style={{ fontFamily: "'IBM Plex Mono', monospace" }}
        >
          Current preference status:{' '}
          <span className="text-[#CBB591]">
            {consent
              ? `Saved (Necessary: Active, Analytics: ${consent.analytics ? 'On' : 'Off'}, Marketing: ${consent.marketing ? 'On' : 'Off'})`
              : 'No preference saved yet (Optional categories disabled)'}
          </span>
        </p>

        <div className="mt-10 space-y-8 border-t border-[#292D35] pt-8 text-[15px] leading-[1.75] text-[#AAB4C2]">
          <section className="space-y-3">
            <h2
              className="text-xl font-normal text-[#F1F1EF]"
              style={{ fontFamily: "'Fraunces', serif" }}
            >
              1. Strictly Necessary Storage (Always Enabled)
            </h2>
            <p>
              These items are required for core site behaviour, saving your consent decisions, and
              supporting authenticated internal routes. They cannot be turned off.
            </p>
            <div className="overflow-hidden rounded-xl border border-[#292D35] bg-[#191C22]">
              <table className="w-full text-left text-[13px]">
                <thead className="border-b border-[#292D35] bg-[#1E222A] text-[11px] uppercase tracking-[0.12em] text-[#B9A078]">
                  <tr>
                    <th className="px-4 py-3 font-medium">Name</th>
                    <th className="px-4 py-3 font-medium">Mechanism</th>
                    <th className="px-4 py-3 font-medium">Purpose</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#292D35] text-[#AAB4C2]">
                  <tr>
                    <td className="px-4 py-3 font-mono text-[#F1F1EF]">dk_consent</td>
                    <td className="px-4 py-3">First-party cookie (180 days)</td>
                    <td className="px-4 py-3">Records your saved consent categories.</td>
                  </tr>
                  <tr>
                    <td className="px-4 py-3 font-mono text-[#F1F1EF]">duokarma_cookie_consent_v1</td>
                    <td className="px-4 py-3">localStorage</td>
                    <td className="px-4 py-3">Persists versioned consent preferences locally.</td>
                  </tr>
                  <tr>
                    <td className="px-4 py-3 font-mono text-[#F1F1EF]">duokarrma-theme</td>
                    <td className="px-4 py-3">localStorage</td>
                    <td className="px-4 py-3">Preserves visual theme state across sessions.</td>
                  </tr>
                  <tr>
                    <td className="px-4 py-3 font-mono text-[#F1F1EF]">sb-*-auth-token</td>
                    <td className="px-4 py-3">localStorage (auth routes only)</td>
                    <td className="px-4 py-3">Maintains signed-in studio workspace sessions.</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </section>

          <section className="space-y-3">
            <h2
              className="text-xl font-normal text-[#F1F1EF]"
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
              className="text-xl font-normal text-[#F1F1EF]"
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
              className="text-xl font-normal text-[#F1F1EF]"
              style={{ fontFamily: "'Fraunces', serif" }}
            >
              4. Updating or Withdrawing Consent
            </h2>
            <p>
              You can change your preferences at any time via{' '}
              <button
                type="button"
                onClick={openPreferences}
                className="text-[#B9A078] underline underline-offset-4 hover:text-[#CBB591] cursor-pointer"
              >
                Manage Cookie Preferences
              </button>{' '}
              or read our{' '}
              <Link
                to="/privacy-policy"
                className="text-[#B9A078] underline underline-offset-4 hover:text-[#CBB591]"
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
