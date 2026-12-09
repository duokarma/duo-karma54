import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, SlidersHorizontal } from 'lucide-react';
import { useConsent } from '@/hooks/use-consent';
import { COLORS } from '@/components/landing/ui/theme';

export function PrivacyPolicyPage() {
  const { openPreferences } = useConsent();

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
            className="inline-flex items-center gap-2 rounded-full border border-[#292720] bg-[#11110F] px-4 py-2 text-[11.5px] uppercase tracking-[0.12em] text-[#F2EEE6] transition-colors hover:border-[#C5A46D]/45 hover:text-[#C5A46D] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C5A46D] cursor-pointer"
            style={{ fontFamily: "'IBM Plex Mono', monospace" }}
          >
            <SlidersHorizontal size={12} />
            <span>Cookie Preferences</span>
          </button>
        </div>

        <div
          className="text-[11px] uppercase tracking-[0.18em] text-[#C5A46D]"
          style={{ fontFamily: "'IBM Plex Mono', monospace" }}
        >
          Legal &amp; Privacy
        </div>
        <h1
          className="mt-3 text-4xl sm:text-5xl font-normal tracking-tight text-[#F2EEE6]"
          style={{ fontFamily: "'Fraunces', serif" }}
        >
          Privacy Policy
        </h1>
        <p
          className="mt-4 text-sm text-[#A6A197]"
          style={{ fontFamily: "'IBM Plex Mono', monospace" }}
        >
          DuoKarma Software Engineering Studio · Updated 2026
        </p>

        <div className="mt-10 space-y-8 border-t border-[#292720] pt-8 text-[15px] leading-[1.75] text-[#C9C3B8]">
          <section className="space-y-3">
            <h2
              className="text-xl font-normal text-[#F2EEE6]"
              style={{ fontFamily: "'Fraunces', serif" }}
            >
              1. Scope &amp; Approach
            </h2>
            <p>
              DuoKarma collects only the information needed to operate this website reliably and
              respond to project consultation inquiries. We do not sell personal data, and we do not
              run third-party analytics or marketing tracking scripts without your explicit consent.
            </p>
          </section>

          <section className="space-y-3">
            <h2
              className="text-xl font-normal text-[#F2EEE6]"
              style={{ fontFamily: "'Fraunces', serif" }}
            >
              2. Information You Voluntarily Provide
            </h2>
            <p>
              When you submit a consultation inquiry through our website contact flow, you may
              provide your name, contact details (such as email or phone number), and project
              requirements. That information is stored and used solely to evaluate your request and
              communicate with you about your project.
            </p>
          </section>

          <section className="space-y-3">
            <h2
              className="text-xl font-normal text-[#F2EEE6]"
              style={{ fontFamily: "'Fraunces', serif" }}
            >
              3. Browser Storage &amp; Cookies
            </h2>
            <p>
              By default, this website uses strictly necessary first-party browser storage and a
              preference cookie (<code className="text-[#D7BC8C]">dk_consent</code>) solely to
              remember your privacy choices and core interface state. Optional analytics and
              marketing categories remain disabled until you explicitly opt in. Full technical
              details are listed in our{' '}
              <Link
                to="/cookie-policy"
                className="text-[#C5A46D] underline underline-offset-4 hover:text-[#D7BC8C]"
              >
                Cookie Policy
              </Link>
              .
            </p>
          </section>

          <section className="space-y-3">
            <h2
              className="text-xl font-normal text-[#F2EEE6]"
              style={{ fontFamily: "'Fraunces', serif" }}
            >
              4. Managing Your Choices
            </h2>
            <p>
              You may accept, reject, or update your consent choices at any time using the{' '}
              <button
                type="button"
                onClick={openPreferences}
                className="text-[#C5A46D] underline underline-offset-4 hover:text-[#D7BC8C] cursor-pointer"
              >
                Cookie Preferences
              </button>{' '}
              panel accessible from this page and the website footer. Rejecting or withdrawing
              optional consent prevents optional analytics and marketing integrations from loading.
            </p>
          </section>
        </div>
      </div>
    </main>
  );
}
