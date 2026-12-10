import { useEffect, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { m as motion, AnimatePresence } from 'framer-motion';
import { X, Lock } from 'lucide-react';
import { useConsent } from '@/hooks/use-consent';

interface ToggleRowProps {
  id: string;
  title: string;
  badge?: string;
  description: string;
  checked: boolean;
  disabled?: boolean;
  onToggle?: () => void;
}

function ConsentCategoryRow({
  id,
  title,
  badge,
  description,
  checked,
  disabled = false,
  onToggle,
}: ToggleRowProps) {
  return (
    <div
      className="rounded-xl border border-[#292D35] bg-[#111318]/90 p-4 transition-colors"
      style={{
        boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.02)',
      }}
    >
      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <label
              htmlFor={id}
              className="text-[14.5px] font-medium text-[#F1F1EF] cursor-pointer"
              style={{ fontFamily: "'Inter', sans-serif" }}
            >
              {title}
            </label>
            {badge && (
              <span
                className="inline-flex items-center gap-1 rounded-full border border-[#B9A078]/30 bg-[#B9A078]/10 px-2 py-0.5 text-[10px] uppercase tracking-[0.12em] text-[#CBB591]"
                style={{ fontFamily: "'IBM Plex Mono', monospace" }}
              >
                <Lock size={9} aria-hidden="true" />
                {badge}
              </span>
            )}
          </div>
          <p
            className="mt-1.5 text-[12.5px] leading-[1.55] text-[#AAB4C2]"
            style={{ fontFamily: "'Inter', sans-serif" }}
          >
            {description}
          </p>
        </div>

        <button
          id={id}
          type="button"
          role="switch"
          aria-checked={checked}
          aria-disabled={disabled || undefined}
          disabled={disabled}
          aria-label={disabled ? `${title} (always enabled)` : `Toggle ${title} cookies`}
          onClick={disabled ? undefined : onToggle}
          className={`relative mt-0.5 inline-flex h-6 w-11 shrink-0 items-center rounded-full border transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B9A078] focus-visible:ring-offset-2 focus-visible:ring-offset-[#111318] ${
            disabled
              ? 'cursor-not-allowed border-[#B9A078]/40 bg-[#B9A078]/25'
              : checked
                ? 'cursor-pointer border-[#B9A078] bg-[#B9A078]'
                : 'cursor-pointer border-[#383E4A] bg-[#191C22] hover:border-[#B9A078]/50'
          }`}
        >
          <span
            aria-hidden="true"
            className={`inline-block h-4 w-4 rounded-full transition-transform duration-200 ${
              checked
                ? disabled
                  ? 'translate-x-5.5 bg-[#CBB591]'
                  : 'translate-x-5.5 bg-[#111318]'
                : 'translate-x-1 bg-[#AAB4C2]'
            }`}
          />
        </button>
      </div>
    </div>
  );
}

const FOCUSABLE_SELECTOR =
  'a[href], button:not([disabled]), textarea, input, select, [tabindex]:not([tabindex="-1"])';

export function CookieConsentManager() {
  const { pathname } = useLocation();
  const {
    consent,
    bannerVisible,
    preferencesOpen,
    acceptAll,
    rejectOptional,
    savePreferences,
    closePreferences,
    dismissBannerWithoutConsent,
    setSuppressAutoPrompt,
  } = useConsent();

  const [draft, setDraft] = useState<{ analytics: boolean; marketing: boolean }>({
    analytics: false,
    marketing: false,
  });

  const modalRef = useRef<HTMLDivElement>(null);
  const closeBtnRef = useRef<HTMLButtonElement>(null);
  const previousFocusRef = useRef<HTMLElement | null>(null);

  // Suppress automatic banner on policy and authenticated/admin routes
  useEffect(() => {
    const suppressed =
      pathname === '/privacy-policy' ||
      pathname === '/cookie-policy' ||
      pathname === '/login' ||
      pathname.startsWith('/admin');
    setSuppressAutoPrompt(suppressed);
  }, [pathname, setSuppressAutoPrompt]);

  // Sync draft state when opening preferences modal — never preselect optional categories
  useEffect(() => {
    if (preferencesOpen) {
      setDraft({
        analytics: consent ? consent.analytics : false,
        marketing: consent ? consent.marketing : false,
      });
    }
  }, [preferencesOpen, consent]);

  // Accessible focus management & keyboard trap for the preferences modal
  useEffect(() => {
    if (!preferencesOpen) return;

    previousFocusRef.current =
      document.activeElement instanceof HTMLElement ? document.activeElement : null;

    const frame = window.requestAnimationFrame(() => {
      closeBtnRef.current?.focus();
    });

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        closePreferences();
        return;
      }

      if (e.key === 'Tab' && modalRef.current) {
        const focusables = Array.from(
          modalRef.current.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR)
        ).filter((el) => el.offsetParent !== null);

        if (focusables.length === 0) return;
        const first = focusables[0];
        const last = focusables[focusables.length - 1];

        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.cancelAnimationFrame(frame);
      window.removeEventListener('keydown', onKeyDown);
      previousFocusRef.current?.focus();
    };
  }, [preferencesOpen, closePreferences]);

  return (
    <>
      {/* ── Slim Bottom Cookie Consent Banner ── */}
      <AnimatePresence>
        {bannerVisible && (
          <motion.aside
            key="dk-cookie-banner"
            role="region"
            aria-labelledby="dk-consent-title"
            aria-describedby="dk-consent-desc"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 8 }}
            transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
            className="fixed inset-x-0 bottom-0 z-[95] border-t border-[#292D35]"
            style={{
              background:
                'linear-gradient(180deg, rgba(25, 28, 34, 0.94) 0%, rgba(17, 19, 24, 0.96) 100%)',
              boxShadow:
                '0 -10px 32px -12px rgba(0, 0, 0, 0.72), 0 1px 0 rgba(185, 160, 120, 0.14) inset',
              backdropFilter: 'blur(18px)',
              WebkitBackdropFilter: 'blur(18px)',
            }}
          >
            {/* Subtle top gold hairline accent */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 top-0 h-px"
              style={{
                background:
                  'linear-gradient(90deg, transparent 5%, rgba(185, 160, 120, 0.45) 50%, transparent 95%)',
              }}
            />

            <div className="mx-auto max-w-[1320px] px-4 sm:px-8 lg:px-14 py-2.5 sm:py-3 pb-[max(0.625rem,env(safe-area-inset-bottom))]">
              <div className="grid grid-cols-[1fr_auto] items-start gap-x-3 gap-y-2 md:flex md:flex-row md:items-center md:justify-between md:gap-5">
                {/* Heading + brief sentence with inline policy links */}
                <div className="col-start-1 row-start-1 min-w-0 md:flex md:flex-1 md:items-center md:gap-3.5">
                  <div className="flex items-center gap-2 shrink-0">
                    <span
                      aria-hidden="true"
                      className="h-1.5 w-1.5 rounded-full bg-[#B9A078] shrink-0"
                    />
                    <h2
                      id="dk-consent-title"
                      className="text-[12.5px] sm:text-[13px] font-medium tracking-[0.02em] text-[#F1F1EF] whitespace-nowrap"
                      style={{ fontFamily: "'Fraunces', serif" }}
                    >
                      Privacy &amp; Cookies
                    </h2>
                  </div>

                  <span
                    aria-hidden="true"
                    className="hidden md:inline-block h-3.5 w-px bg-[#292D35] shrink-0"
                  />

                  <p
                    id="dk-consent-desc"
                    className="mt-0.5 md:mt-0 text-[11.5px] sm:text-[12.5px] leading-[1.45] text-[#AAB4C2]"
                    style={{ fontFamily: "'Inter', sans-serif" }}
                  >
                    We use essential cookies for reliability; optional cookies stay off unless you consent.{' '}
                    <span className="inline-flex items-center gap-1.5 whitespace-nowrap text-[11px] text-[#AAB4C2]">
                      <Link
                        to="/privacy-policy"
                        className="underline decoration-[#B9A078]/40 underline-offset-3 transition-colors hover:text-[#CBB591] hover:decoration-[#CBB591] focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#B9A078] rounded"
                      >
                        Privacy Policy
                      </Link>
                      <span aria-hidden="true">·</span>
                      <Link
                        to="/cookie-policy"
                        className="underline decoration-[#B9A078]/40 underline-offset-3 transition-colors hover:text-[#CBB591] hover:decoration-[#CBB591] focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#B9A078] rounded"
                      >
                        Cookie Policy
                      </Link>
                    </span>
                  </p>
                </div>

                {/* Action buttons */}
                <div className="col-span-2 row-start-2 flex items-center gap-2 md:shrink-0">
                  <button
                    type="button"
                    onClick={acceptAll}
                    className="flex-1 md:flex-initial inline-flex h-8 items-center justify-center rounded-full bg-[#B9A078] px-4 text-[12px] font-semibold tracking-[0.015em] text-[#111318] transition-colors hover:bg-[#CBB591] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B9A078] focus-visible:ring-offset-2 focus-visible:ring-offset-[#111318] cursor-pointer whitespace-nowrap"
                    style={{ fontFamily: "'Inter', sans-serif" }}
                  >
                    Accept
                  </button>
                  <button
                    type="button"
                    onClick={rejectOptional}
                    className="flex-1 md:flex-initial inline-flex h-8 items-center justify-center rounded-full border border-[#292D35] bg-[#191C22]/80 px-4 text-[12px] font-medium tracking-[0.015em] text-[#F1F1EF] transition-colors hover:border-[#B9A078]/50 hover:bg-[#111318] hover:text-[#F1F1EF] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B9A078] focus-visible:ring-offset-2 focus-visible:ring-offset-[#111318] cursor-pointer whitespace-nowrap"
                    style={{ fontFamily: "'Inter', sans-serif" }}
                  >
                    Reject
                  </button>
                </div>

                {/* Close (X) button */}
                <button
                  type="button"
                  onClick={dismissBannerWithoutConsent}
                  aria-label="Close cookie banner without consenting"
                  className="col-start-2 row-start-1 justify-self-end md:shrink-0 inline-flex h-7 w-7 items-center justify-center rounded-full text-[#AAB4C2] transition-colors hover:bg-white/[0.06] hover:text-[#F1F1EF] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B9A078] cursor-pointer -mr-1 md:mr-0"
                >
                  <X size={14} strokeWidth={1.75} />
                </button>
              </div>
            </div>
          </motion.aside>
        )}
      </AnimatePresence>

      {/* ── Customise Preferences Modal ── */}
      <AnimatePresence>
        {preferencesOpen && (
          <motion.div
            key="dk-cookie-preferences-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.24 }}
            className="fixed inset-0 z-[200] flex items-end sm:items-center justify-center bg-black/72 p-0 sm:p-6 backdrop-blur-sm"
            onClick={(e) => {
              if (e.target === e.currentTarget) closePreferences();
            }}
          >
            <motion.div
              ref={modalRef}
              role="dialog"
              aria-modal="true"
              aria-labelledby="dk-prefs-title"
              aria-describedby="dk-prefs-desc"
              initial={{ opacity: 0, y: 18, scale: 0.985 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 14, scale: 0.985 }}
              transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
              className="relative flex max-h-[90vh] w-full max-w-[540px] flex-col overflow-hidden rounded-t-2xl sm:rounded-2xl border border-[#292D35]"
              style={{
                background:
                  'linear-gradient(180deg, #191C22 0%, #111318 100%)',
                boxShadow:
                  '0 28px 70px -12px rgba(0, 0, 0, 0.9), 0 0 0 1px rgba(185, 160, 120, 0.16) inset',
              }}
            >
              {/* Header */}
              <div className="flex items-start justify-between gap-4 border-b border-[#292D35] px-5 py-5 sm:px-7">
                <div>
                  <div
                    className="text-[10.5px] uppercase tracking-[0.18em] text-[#B9A078]"
                    style={{ fontFamily: "'IBM Plex Mono', monospace" }}
                  >
                    Privacy Controls
                  </div>
                  <h2
                    id="dk-prefs-title"
                    className="mt-1 text-[22px] font-normal leading-tight text-[#F1F1EF]"
                    style={{ fontFamily: "'Fraunces', serif" }}
                  >
                    Cookie &amp; Privacy Preferences
                  </h2>
                </div>

                <button
                  ref={closeBtnRef}
                  type="button"
                  onClick={closePreferences}
                  aria-label="Close privacy preferences"
                  className="rounded-full p-2 text-[#AAB4C2] transition-colors hover:bg-white/5 hover:text-[#F1F1EF] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B9A078] cursor-pointer"
                >
                  <X size={17} />
                </button>
              </div>

              {/* Scrollable Categories Body */}
              <div className="overflow-y-auto px-5 py-5 sm:px-7 space-y-3.5">
                <p
                  id="dk-prefs-desc"
                  className="text-[13.5px] leading-[1.6] text-[#AAB4C2]"
                  style={{ fontFamily: "'Inter', sans-serif" }}
                >
                  Manage which storage and tracking categories are permitted during your visit.
                  Optional categories are off by default and remain unscripted unless enabled.
                </p>

                <ConsentCategoryRow
                  id="dk-consent-necessary"
                  title="Strictly Necessary"
                  badge="Always Enabled"
                  checked={true}
                  disabled={true}
                  description="Essential first-party storage used to record your consent choices, remember interface theme settings, and support secure authenticated routes."
                />

                <ConsentCategoryRow
                  id="dk-consent-analytics"
                  title="Analytics"
                  checked={draft.analytics}
                  onToggle={() =>
                    setDraft((prev) => ({ ...prev, analytics: !prev.analytics }))
                  }
                  description="Optional usage and performance measurement. No analytics scripts are loaded unless you explicitly enable this category."
                />

                <ConsentCategoryRow
                  id="dk-consent-marketing"
                  title="Marketing"
                  checked={draft.marketing}
                  onToggle={() =>
                    setDraft((prev) => ({ ...prev, marketing: !prev.marketing }))
                  }
                  description="Optional campaign attribution or promotional integrations. Disabled by default and never loaded without consent."
                />

                <div
                  className="flex flex-wrap items-center gap-4 pt-1 text-[11.5px] text-[#AAB4C2]"
                  style={{ fontFamily: "'IBM Plex Mono', monospace" }}
                >
                  <Link
                    to="/privacy-policy"
                    onClick={closePreferences}
                    className="underline-offset-4 transition-colors hover:text-[#B9A078] hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B9A078] rounded"
                  >
                    Read Privacy Policy
                  </Link>
                  <Link
                    to="/cookie-policy"
                    onClick={closePreferences}
                    className="underline-offset-4 transition-colors hover:text-[#B9A078] hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B9A078] rounded"
                  >
                    Read Cookie Policy
                  </Link>
                </div>
              </div>

              {/* Actions Footer */}
              <div className="flex flex-col-reverse gap-2.5 border-t border-[#292D35] bg-[#111318] px-5 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-7">
                <button
                  type="button"
                  onClick={rejectOptional}
                  className="rounded-full border border-[#292D35] bg-[#191C22] px-4 py-2.5 text-[12px] font-medium text-[#F1F1EF] transition-colors hover:border-[#B9A078]/45 hover:bg-[#1E222A] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B9A078] cursor-pointer"
                  style={{ fontFamily: "'Inter', sans-serif" }}
                >
                  Reject optional
                </button>

                <div className="flex flex-col-reverse gap-2.5 sm:flex-row sm:items-center">
                  <button
                    type="button"
                    onClick={() => savePreferences(draft)}
                    className="rounded-full border border-[#B9A078]/50 bg-[#B9A078]/12 px-4 py-2.5 text-[12px] font-medium text-[#CBB591] transition-colors hover:bg-[#B9A078]/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B9A078] cursor-pointer"
                    style={{ fontFamily: "'Inter', sans-serif" }}
                  >
                    Save preferences
                  </button>
                  <button
                    type="button"
                    onClick={acceptAll}
                    className="rounded-full bg-[#B9A078] px-5 py-2.5 text-[12px] font-semibold text-[#111318] transition-colors hover:bg-[#CBB591] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B9A078] cursor-pointer"
                    style={{ fontFamily: "'Inter', sans-serif" }}
                  >
                    Accept all
                  </button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
