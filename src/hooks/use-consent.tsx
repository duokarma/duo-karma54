import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import {
  type ConsentPreferences,
  type ConsentRecord,
  loadStoredConsent,
  saveStoredConsent,
  syncConsentIntegrations,
} from '@/lib/consent';

interface ConsentContextValue {
  consent: ConsentRecord | null;
  hasSavedChoice: boolean;
  bannerVisible: boolean;
  preferencesOpen: boolean;
  acceptAll: () => void;
  rejectOptional: () => void;
  savePreferences: (prefs: Pick<ConsentPreferences, 'analytics' | 'marketing'>) => void;
  openPreferences: () => void;
  closePreferences: () => void;
  dismissBannerWithoutConsent: () => void;
  setLoadingBlocked: (blocked: boolean) => void;
  setSuppressAutoPrompt: (suppressed: boolean) => void;
}

const ConsentContext = createContext<ConsentContextValue | undefined>(undefined);

export function ConsentProvider({ children }: { children: React.ReactNode }) {
  const [consent, setConsent] = useState<ConsentRecord | null>(() => loadStoredConsent());
  const [preferencesOpen, setPreferencesOpen] = useState(false);
  const [dismissedForView, setDismissedForView] = useState(false);
  const [loadingBlocked, setLoadingBlocked] = useState(false);
  const [suppressAutoPrompt, setSuppressAutoPrompt] = useState(false);
  const [readyToPrompt, setReadyToPrompt] = useState(false);

  // Sync integration gate immediately on mount and whenever saved consent changes
  useEffect(() => {
    syncConsentIntegrations(consent);
  }, [consent]);

  // Wait for any initial loading experience (e.g. IntroReveal3D) before showing banner
  useEffect(() => {
    if (consent !== null || dismissedForView || loadingBlocked || suppressAutoPrompt) {
      setReadyToPrompt(false);
      return;
    }

    const timer = window.setTimeout(() => {
      setReadyToPrompt(true);
    }, 450);

    return () => window.clearTimeout(timer);
  }, [consent, dismissedForView, loadingBlocked, suppressAutoPrompt]);

  const acceptAll = useCallback(() => {
    const saved = saveStoredConsent({ analytics: true, marketing: true });
    setConsent(saved);
    setPreferencesOpen(false);
    setDismissedForView(false);
  }, []);

  const rejectOptional = useCallback(() => {
    const saved = saveStoredConsent({ analytics: false, marketing: false });
    setConsent(saved);
    setPreferencesOpen(false);
    setDismissedForView(false);
  }, []);

  const savePreferences = useCallback(
    (prefs: Pick<ConsentPreferences, 'analytics' | 'marketing'>) => {
      const saved = saveStoredConsent(prefs);
      setConsent(saved);
      setPreferencesOpen(false);
      setDismissedForView(false);
    },
    []
  );

  const openPreferences = useCallback(() => {
    setPreferencesOpen(true);
  }, []);

  const closePreferences = useCallback(() => {
    setPreferencesOpen(false);
  }, []);

  // Closing the initial prompt hides it for the current view WITHOUT saving consent
  const dismissBannerWithoutConsent = useCallback(() => {
    setDismissedForView(true);
  }, []);

  const bannerVisible =
    consent === null &&
    !dismissedForView &&
    !loadingBlocked &&
    !suppressAutoPrompt &&
    !preferencesOpen &&
    readyToPrompt;

  return (
    <ConsentContext.Provider
      value={{
        consent,
        hasSavedChoice: consent !== null,
        bannerVisible,
        preferencesOpen,
        acceptAll,
        rejectOptional,
        savePreferences,
        openPreferences,
        closePreferences,
        dismissBannerWithoutConsent,
        setLoadingBlocked,
        setSuppressAutoPrompt,
      }}
    >
      {children}
    </ConsentContext.Provider>
  );
}

export function useConsent() {
  const ctx = useContext(ConsentContext);
  if (!ctx) {
    throw new Error('useConsent must be used within ConsentProvider');
  }
  return ctx;
}
