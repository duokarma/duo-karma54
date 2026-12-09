import { useEffect, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { m as motion, AnimatePresence } from 'framer-motion';
import { X, Lock, SlidersHorizontal } from 'lucide-react';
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
      className="rounded-xl border border-[#292720] bg-[#0B0F18]/90 p-4 transition-colors"
      style={{
        boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.02)',
      }}
    >
      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <label
              htmlFor={id}
              className="text-[14.5px] font-medium text-[#F2EEE6] cursor-pointer"
              style={{ fontFamily: "'Inter', sans-serif" }}
            >
              {title}
            </label>
            {badge && (
              <span
                className="inline-flex items-center gap-1 rounded-full border border-[#C5A46D]/30 bg-[#C5A46D]/10 px-2 py-0.5 text-[10px] uppercase tracking-[0.12em] text-[#D7BC8C]"
                style={{ fontFamily: "'IBM Plex Mono', monospace" }}
              >
                <Lock size={9} aria-hidden="true" />
                {badge}
              </span>
            )}
          </div>
          <p
            className="mt-1.5 text-[12.5px] leading-[1.55] text-[#A6A197]"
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
          className={`relative mt-0.5 inline-flex h-6 w-11 shrink-0 items-center rounded-full border transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C5A46D] focus-visible:ring-offset-2 focus-visible:ring-offset-[#090D16] ${
            disabled
              ? 'cursor-not-allowed border-[#C5A46D]/40 bg-[#C5A46D]/25'
              : checked
                ? 'cursor-pointer border-[#C5A46D] bg-[#C5A46D]'
                : 'cursor-pointer border-[#3D3930] bg-[#161922] hover:border-[#C5A46D]/50'
          }`}
        >
          <span
            aria-hidden="true"
            className={`inline-block h-4 w-4 rounded-full transition-transform duration-200 ${
              checked
                ? disabled
                  ? 'translate-x-5.5 bg-[#D7BC8C]'
                  : 'translate-x-5.5 bg-[#070B13]'
                : 'translate-x-1 bg-[#A6A197]'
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
    openPreferences,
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
      {/* ── Initial Minimal Consent Prompt (non-blocking, zero layout shift) ── */}
      <AnimatePresence>
        {bannerVisible && (
          <motion.aside
            key="dk-cookie-banner"
            role="dialog"
            aria-modal="false"
            aria-labelledby="dk-consent-title"
            aria-describedby="dk-consent-desc"
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 14 }}
            transition={{ duration: 0.38, ease: [0.22, 1, 0.36, 1] }}
            className="fixed bottom-24 left-4 right-4 z-[95] md:bottom-6 md:left-auto md:right-6 md:w-[432px] rounded-2xl border border-[#292720] p-5 sm:p-6"
            style={{
              background:
                'linear-gradient(180deg, rgba(16, 21, 32, 0.97) 0%, rgba(10, 12, 16, 0.98) 100%)',
              boxShadow:
                '0 22px 54px -12px rgba(0, 0, 0, 0.85), 0 0 0 1px rgba(197, 164, 109, 0.16) inset',
              backdropFilter: 'blur(20px)',
              WebkitBackdropFilter: 'blur(20px)',
            }}
          >
            {/* Subtle top gold hairline accent */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-8 top-0 h-px"
              style={{
                background:
                  'linear-gradient(90deg, transparent, rgba(197, 164, 109, 0.45), transparent)',
              }}
            />

            <div className="flex items-start justify-between gap-3">
              <div>
                <div
                  className="text-[10.5px] uppercase tracking-[0.18em] text-[#C5A46D]"
                  style={{ fontFamily: "'IBM Plex Mono', monospace" }}
                >
                  Privacy &amp; Cookies
                </div>
                <h2
                  id="dk-consent-title"
                  className="mt-1 text-[19px] font-normal leading-snug text-[#F2EEE6]"
                  style={{ fontFamily: "'Fraunces', serif" }}
                >
                  Your privacy preferences.
                </h2>
              </div>

              <button
                type="button"
                onClick={dismissBannerWithoutConsent}
                aria-label="Dismiss cookie notice without consenting"
                className="rounded-full p-1.5 text-[#A6A197] transition-colors hover:bg-white/5 hover:text-[#F2EEE6] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C5A46D] cursor-pointer"
              >
                <X size={15} />
              </button>
            </div>

            <p
              id="dk-consent-desc"
              className="mt-2.5 text-[13px] leading-[1.6] text-[#A6A197]"
              style={{ fontFamily: "'Inter', sans-serif" }}
            >
              We use strictly necessary storage to keep this site reliable and remember your
              privacy choices. Optional analytics and marketing remain disabled unless you consent.
            </p>

            <div className="mt-4 flex flex-col gap-2">
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                <button
                  type="button"
                  onClick={acceptAll}
                  className="w-full rounded-full bg-[#C5A46D] px-4 py-2.5 text-[12px] font-semibold tracking-[0.02em] text-[#070B13] transition-colors hover:bg-[#D7BC8C] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C5A46D] focus-visible:ring-offset-2 focus-visible:ring-offset-[#0A0C10] cursor-pointer"
                  style={{ fontFamily: "'Inter', sans-serif" }}
                >
                  Accept all cookies
                </button>
                <button
                  type="button"
                  onClick={rejectOptional}
                  className="w-full rounded-full border border-[#35322A] bg-[#121620] px-4 py-2.5 text-[12px] font-medium tracking-[0.02em] text-[#F2EEE6] transition-colors hover:border-[#C5A46D]/45 hover:bg-[#171C28] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C5A46D] focus-visible:ring-offset-2 focus-visible:ring-offset-[#0A0C10] cursor-pointer"
                  style={{ fontFamily: "'Inter', sans-serif" }}
                >
                  Reject optional cookies
                </button>
              </div>

              <button
                type="button"
                onClick={openPreferences}
                className="inline-flex w-full items-center justify-center gap-1.5 rounded-full border border-transparent px-4 py-2 text-[11.5px] font-medium text-[#C5A46D] transition-colors hover:border-[#C5A46D]/25 hover:bg-[#C5A46D]/8 hover:text-[#DFC695] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C5A46D] cursor-pointer"
                style={{ fontFamily: "'IBM Plex Mono', monospace" }}
              >
                <SlidersHorizontal size={12} aria-hidden="true" />
                <span>Customise preferences</span>
              </button>
            </div>

            <div
              className="mt-3 flex items-center justify-center gap-3 border-t border-[#292720]/80 pt-3 text-[11px] text-[#8E897F]"
              style={{ fontFamily: "'IBM Plex Mono', monospace" }}
            >
              <Link
                to="/privacy-policy"
                className="underline-offset-4 transition-colors hover:text-[#C5A46D] hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C5A46D] rounded"
              >
                Privacy Policy
              </Link>
              <span aria-hidden="true">·</span>
              <Link
                to="/cookie-policy"
                className="underline-offset-4 transition-colors hover:text-[#C5A46D] hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C5A46D] rounded"
              >
                Cookie Policy
              </Link>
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
              className="relative flex max-h-[90vh] w-full max-w-[540px] flex-col overflow-hidden rounded-t-2xl sm:rounded-2xl border border-[#292720]"
              style={{
                background:
                  'linear-gradient(180deg, #101521 0%, #0A0C10 100%)',
                boxShadow:
                  '0 28px 70px -12px rgba(0, 0, 0, 0.9), 0 0 0 1px rgba(197, 164, 109, 0.16) inset',
              }}
            >
              {/* Header */}
              <div className="flex items-start justify-between gap-4 border-b border-[#292720] px-5 py-5 sm:px-7">
                <div>
                  <div
                    className="text-[10.5px] uppercase tracking-[0.18em] text-[#C5A46D]"
                    style={{ fontFamily: "'IBM Plex Mono', monospace" }}
                  >
                    Privacy Controls
                  </div>
                  <h2
                    id="dk-prefs-title"
                    className="mt-1 text-[22px] font-normal leading-tight text-[#F2EEE6]"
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
                  className="rounded-full p-2 text-[#A6A197] transition-colors hover:bg-white/5 hover:text-[#F2EEE6] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C5A46D] cursor-pointer"
                >
                  <X size={17} />
                </button>
              </div>

              {/* Scrollable Categories Body */}
              <div className="overflow-y-auto px-5 py-5 sm:px-7 space-y-3.5">
                <p
                  id="dk-prefs-desc"
                  className="text-[13.5px] leading-[1.6] text-[#A6A197]"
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
                  className="flex flex-wrap items-center gap-4 pt-1 text-[11.5px] text-[#A6A197]"
                  style={{ fontFamily: "'IBM Plex Mono', monospace" }}
                >
                  <Link
                    to="/privacy-policy"
                    onClick={closePreferences}
                    className="underline-offset-4 transition-colors hover:text-[#C5A46D] hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C5A46D] rounded"
                  >
                    Read Privacy Policy
                  </Link>
                  <Link
                    to="/cookie-policy"
                    onClick={closePreferences}
                    className="underline-offset-4 transition-colors hover:text-[#C5A46D] hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C5A46D] rounded"
                  >
                    Read Cookie Policy
                  </Link>
                </div>
              </div>

              {/* Actions Footer */}
              <div className="flex flex-col-reverse gap-2.5 border-t border-[#292720] bg-[#090C13] px-5 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-7">
                <button
                  type="button"
                  onClick={rejectOptional}
                  className="rounded-full border border-[#35322A] bg-[#121620] px-4 py-2.5 text-[12px] font-medium text-[#F2EEE6] transition-colors hover:border-[#C5A46D]/45 hover:bg-[#171C28] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C5A46D] cursor-pointer"
                  style={{ fontFamily: "'Inter', sans-serif" }}
                >
                  Reject optional
                </button>

                <div className="flex flex-col-reverse gap-2.5 sm:flex-row sm:items-center">
                  <button
                    type="button"
                    onClick={() => savePreferences(draft)}
                    className="rounded-full border border-[#C5A46D]/50 bg-[#C5A46D]/12 px-4 py-2.5 text-[12px] font-medium text-[#DFC695] transition-colors hover:bg-[#C5A46D]/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C5A46D] cursor-pointer"
                    style={{ fontFamily: "'Inter', sans-serif" }}
                  >
                    Save preferences
                  </button>
                  <button
                    type="button"
                    onClick={acceptAll}
                    className="rounded-full bg-[#C5A46D] px-5 py-2.5 text-[12px] font-semibold text-[#070B13] transition-colors hover:bg-[#D7BC8C] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C5A46D] cursor-pointer"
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
