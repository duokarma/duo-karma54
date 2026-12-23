import React, { useState, useEffect, useRef } from 'react';
import { m as motion, AnimatePresence, useReducedMotion } from 'framer-motion';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  FileText,
  Pencil,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import { DkMonogram } from '@/components/shared/DkMonogram';
import { Eyebrow } from './ui/Eyebrow';
import { Reveal } from './ui/Reveal';
import { trackSeoEvent } from '@/lib/analytics';

const DRAFT_STORAGE_KEY = 'dk_freelancer_application_draft_v1';
const MAX_CV_BYTES = 5 * 1024 * 1024;
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

const INTEREST_OPTIONS = [
  'Frontend Development',
  'Backend Development',
  'Full-Stack Development',
  'Mobile App Development',
  'UI/UX Design',
  'Graphic Design',
  'Brand Identity',
  'AI & Machine Learning',
  'Automation & Integrations',
  'Quality Assurance & Testing',
  'SEO & Digital Marketing',
  'Content & Copywriting',
  'Video Editing & Motion Graphics',
  'Other',
] as const;

const EXPERIENCE_LEVELS = ['Fresher', '1–2 years', '3–5 years', '5+ years'] as const;

const ENGAGEMENT_OPTIONS = [
  'Project-based',
  'Part-time freelance',
  'Ongoing contract',
  'Flexible',
] as const;

const STEPS = [
  { num: '01', label: 'Personal' },
  { num: '02', label: 'Expertise' },
  { num: '03', label: 'Background' },
  { num: '04', label: 'Review & Submit' },
] as const;

interface ApplicationDraft {
  step: number;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  location: string;
  linkedinUrl: string;
  interests: string[];
  otherSpecialization: string;
  experienceLevel: string;
  primarySkills: string;
  introduction: string;
  portfolioUrl: string;
  githubUrl: string;
  preferredEngagement: string;
  consentAccepted: boolean;
}

const INITIAL_DRAFT: ApplicationDraft = {
  step: 1,
  firstName: '',
  lastName: '',
  email: '',
  phone: '',
  location: '',
  linkedinUrl: '',
  interests: [],
  otherSpecialization: '',
  experienceLevel: '',
  primarySkills: '',
  introduction: '',
  portfolioUrl: '',
  githubUrl: '',
  preferredEngagement: '',
  consentAccepted: false,
};

interface SelectedCvFile {
  file: File;
  filename: string;
  sizeBytes: number;
}

function isValidHttpUrl(raw: string): boolean {
  try {
    const parsed = new URL(raw.trim());
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

function fileToBase64(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const res = typeof reader.result === 'string' ? reader.result : '';
      const idx = res.indexOf(',');
      resolve(idx >= 0 ? res.slice(idx + 1) : res);
    };
    reader.onerror = () => reject(new Error('Failed to read CV file.'));
    reader.readAsDataURL(file);
  });
}

export function FreelancerCollaboration() {
  const [modalOpen, setModalOpen] = useState(false);
  const [draft, setDraft] = useState<ApplicationDraft>(() => {
    if (typeof window === 'undefined') return INITIAL_DRAFT;
    try {
      const saved = sessionStorage.getItem(DRAFT_STORAGE_KEY);
      if (saved) {
        return { ...INITIAL_DRAFT, ...JSON.parse(saved) };
      }
    } catch {
      // ignore storage errors
    }
    return INITIAL_DRAFT;
  });
  const [cvFile, setCvFile] = useState<SelectedCvFile | null>(null);
  const [cvError, setCvError] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [submittedRef, setSubmittedRef] = useState<string | null>(null);

  const prefersReducedMotion = useReducedMotion();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const bodyScrollRef = useRef<HTMLDivElement>(null);
  const formStartedRef = useRef(false);
  const idempotencyKeyRef = useRef<string>(
    typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
      ? crypto.randomUUID()
      : `${Date.now()}`
  );

  // Persist temporary progress while application is open
  useEffect(() => {
    if (!modalOpen || submittedRef) return;
    try {
      sessionStorage.setItem(DRAFT_STORAGE_KEY, JSON.stringify(draft));
    } catch {
      // ignore storage quota errors
    }
  }, [draft, modalOpen, submittedRef]);

  // Escape key + body scroll lock when modal is open
  useEffect(() => {
    if (!modalOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !submitting) {
        setModalOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [modalOpen, submitting]);

  const updateField = <K extends keyof ApplicationDraft>(key: K, value: ApplicationDraft[K]) => {
    if (!formStartedRef.current && key !== 'step') {
      formStartedRef.current = true;
      trackSeoEvent('form_start', { form_name: 'freelancer_application' });
    }
    setDraft((prev) => ({ ...prev, [key]: value }));
    if (errors[key]) {
      setErrors((prev) => {
        const next = { ...prev };
        delete next[key];
        return next;
      });
    }
    if (submitError) setSubmitError(null);
  };

  const toggleInterest = (interest: string) => {
    setDraft((prev) => {
      const exists = prev.interests.includes(interest);
      const nextInterests = exists
        ? prev.interests.filter((i) => i !== interest)
        : [...prev.interests, interest];
      return { ...prev, interests: nextInterests };
    });
    if (errors.interests || errors.otherSpecialization) {
      setErrors((prev) => {
        const next = { ...prev };
        delete next.interests;
        delete next.otherSpecialization;
        return next;
      });
    }
  };

  const handleCvSelection = async (file: File | undefined) => {
    setCvError(null);
    if (!file) return;

    const lowerName = file.name.toLowerCase();
    if (!lowerName.endsWith('.pdf') || (file.type && file.type.toLowerCase() !== 'application/pdf')) {
      setCvError('Only PDF files (.pdf) are accepted.');
      return;
    }
    if (file.size <= 0 || file.size > MAX_CV_BYTES) {
      setCvError('File size must not exceed 5 MB.');
      return;
    }

    try {
      const header = new Uint8Array(await file.slice(0, 5).arrayBuffer());
      const sig = String.fromCharCode(...header);
      if (sig !== '%PDF-') {
        setCvError('The selected file does not appear to be a valid PDF document.');
        return;
      }
      setCvFile({ file, filename: file.name, sizeBytes: file.size });
    } catch {
      setCvError('Unable to read the selected file. Please try again.');
    }
  };

  const validateStep = (stepNum: number): boolean => {
    const next: Record<string, string> = {};
    if (stepNum === 1) {
      if (!draft.firstName.trim()) next.firstName = 'First name is required.';
      if (!draft.lastName.trim()) next.lastName = 'Last name is required.';
      if (!EMAIL_RE.test(draft.email.trim())) {
        next.email = 'Please enter a valid professional email address.';
      }
      if (draft.location.trim().length < 2) {
        next.location = 'Country / Location is required.';
      }
      if (draft.linkedinUrl.trim() && !isValidHttpUrl(draft.linkedinUrl)) {
        next.linkedinUrl = 'Please enter a valid https:// or http:// LinkedIn URL.';
      }
    } else if (stepNum === 2) {
      if (draft.interests.length === 0) {
        next.interests = 'Select at least one area of expertise.';
      }
      if (draft.interests.includes('Other') && draft.otherSpecialization.trim().length < 2) {
        next.otherSpecialization = 'Please specify your specialization.';
      }
    } else if (stepNum === 3) {
      if (!draft.experienceLevel) {
        next.experienceLevel = 'Select your experience level.';
      }
      if (draft.primarySkills.trim().length < 2) {
        next.primarySkills = 'Please list your primary skills.';
      }
      if (draft.introduction.trim().length < 15) {
        next.introduction = 'Please provide a brief introduction (at least 15 characters).';
      }
      if (draft.portfolioUrl.trim() && !isValidHttpUrl(draft.portfolioUrl)) {
        next.portfolioUrl = 'Please enter a valid https:// or http:// URL.';
      }
      if (draft.githubUrl.trim() && !isValidHttpUrl(draft.githubUrl)) {
        next.githubUrl = 'Please enter a valid https:// or http:// GitHub URL.';
      }
      if (!draft.preferredEngagement) {
        next.preferredEngagement = 'Select your preferred engagement model.';
      }
    } else if (stepNum === 4) {
      if (!draft.consentAccepted) {
        next.consentAccepted = 'Please confirm accuracy and consent to be contacted.';
      }
    }
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleNext = () => {
    if (!validateStep(draft.step)) return;
    updateField('step', Math.min(4, draft.step + 1));
  };

  const handlePrev = () => {
    setErrors({});
    updateField('step', Math.max(1, draft.step - 1));
  };

  const goToStep = (targetStep: number) => {
    setErrors({});
    updateField('step', Math.min(4, Math.max(1, targetStep)));
  };

  useEffect(() => {
    if (bodyScrollRef.current) {
      bodyScrollRef.current.scrollTo({ top: 0, behavior: 'auto' });
    }
  }, [draft.step, modalOpen, submittedRef]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submitting) return;
    setSubmitError(null);

    if (!validateStep(4)) return;

    setSubmitting(true);
    try {
      let cvPayload: { filename: string; contentType: string; base64Data: string } | undefined;
      if (cvFile) {
        const base64Data = await fileToBase64(cvFile.file);
        cvPayload = {
          filename: cvFile.filename,
          contentType: 'application/pdf',
          base64Data,
        };
      }

      const response = await fetch('/api/freelancer-apply', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          firstName: draft.firstName.trim(),
          lastName: draft.lastName.trim(),
          email: draft.email.trim(),
          phone: draft.phone.trim() || undefined,
          location: draft.location.trim(),
          linkedinUrl: draft.linkedinUrl.trim() || undefined,
          interests: draft.interests,
          otherSpecialization: draft.otherSpecialization.trim() || undefined,
          experienceLevel: draft.experienceLevel,
          primarySkills: draft.primarySkills.trim(),
          introduction: draft.introduction.trim(),
          portfolioUrl: draft.portfolioUrl.trim() || undefined,
          githubUrl: draft.githubUrl.trim() || undefined,
          preferredEngagement: draft.preferredEngagement,
          consentAccepted: draft.consentAccepted,
          cv: cvPayload,
          idempotencyKey: idempotencyKeyRef.current,
        }),
      });

      const payload = await response.json().catch(() => ({}));
      if (!response.ok || !payload?.success) {
        setSubmitError(
          typeof payload?.error === 'string'
            ? payload.error
            : 'Unable to submit your application right now. Please try again.'
        );
        return;
      }

      setSubmittedRef(String(payload.applicationId || 'confirmed'));
      trackSeoEvent('form_submit', {
        form_name: 'freelancer_application',
        experience_level: draft.experienceLevel,
      });
      trackSeoEvent('generate_lead', {
        lead_source: 'freelancer_application',
      });
      formStartedRef.current = false;
      setDraft(INITIAL_DRAFT);
      setCvFile(null);
      try {
        sessionStorage.removeItem(DRAFT_STORAGE_KEY);
      } catch {
        // ignore
      }
      idempotencyKeyRef.current =
        typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
          ? crypto.randomUUID()
          : `${Date.now()}`;
    } catch {
      setSubmitError('Network error while submitting your application. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const baseInputClass =
    'w-full rounded-[12px] bg-white/[0.035] border px-4 py-3 text-[16px] sm:text-[14.5px] text-[#F3F0E9] placeholder:text-[#77777D] shadow-[inset_0_1px_1px_rgba(255,255,255,0.04)] transition-all duration-200 focus:outline-none focus:bg-white/[0.055]';
  const fieldClass = (hasError?: boolean) =>
    `${baseInputClass} ${
      hasError
        ? 'border-[#E5989B]/65 focus:border-[#E5989B]/85 focus:shadow-[0_0_0_3px_rgba(229,152,155,0.12)]'
        : 'border-white/[0.12] hover:border-white/[0.22] hover:bg-white/[0.045] focus:border-[#C6AD7A]/70 focus:shadow-[0_0_0_3px_rgba(198,173,122,0.14),inset_0_1px_1px_rgba(255,255,255,0.06)]'
    }`;
  const labelClass = 'block mb-2 text-[13px] font-medium text-[#F3F0E9]/90 tracking-[0.005em]';

  return (
    <>
      <section
        id="collaborate"
        aria-labelledby="freelancer-collab-heading"
        className="relative px-[5%] py-14 sm:py-22 lg:py-28 border-t border-white/[0.06]"
        style={{ background: '#1B1E24' }}
      >
        <div className="max-w-[1200px] mx-auto">
          <Reveal>
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-end">
              <div className="lg:col-span-8">
                <Eyebrow accentColor="#B9A078">CAREERS &amp; OPPORTUNITIES</Eyebrow>
                <h2
                  id="freelancer-collab-heading"
                  className="mt-4 mb-0 font-normal text-[#F5F2EB] tracking-[-0.025em]"
                  style={{
                    fontFamily: "'Fraunces', serif",
                    fontSize: 'clamp(30px, 3.8vw, 48px)',
                    lineHeight: 1.12,
                  }}
                >
                  Bring Your Expertise to DuoKarma.
                </h2>
                <p
                  className="mt-4 mb-0 text-[15.5px] sm:text-[16.5px] leading-[1.72] text-[#B7BECA] max-w-[660px]"
                  style={{ fontFamily: "'Inter', sans-serif" }}
                >
                  We&apos;re always looking to connect with exceptional independent professionals who can contribute their expertise to our projects. Explore opportunities to work with DuoKarma on a project or contract basis.
                </p>
              </div>

              <div className="lg:col-span-4 flex lg:justify-end">
                <button
                  type="button"
                  onClick={() => {
                    setSubmittedRef(null);
                    setSubmitError(null);
                    setModalOpen(true);
                  }}
                  className="group inline-flex items-center gap-3 px-6 py-3.5 rounded-full bg-[#F6F2E9] hover:bg-white text-[#181715] text-[13.5px] font-medium tracking-[0.015em] transition-colors duration-200 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B9A078]"
                  style={{ fontFamily: "'Inter', sans-serif" }}
                >
                  <span>Explore Opportunities</span>
                  <ArrowRight
                    size={15}
                    className="group-hover:translate-x-0.5 transition-transform duration-200"
                  />
                </button>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      <AnimatePresence>
        {modalOpen && (
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-labelledby="application-modal-title"
            initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0 }}
            transition={{ duration: prefersReducedMotion ? 0.01 : 0.24 }}
            onClick={(e) => {
              if (e.target === e.currentTarget && !submitting) {
                setModalOpen(false);
              }
            }}
            className="fixed inset-0 z-[200] flex items-center justify-center p-3 sm:p-6 pt-[max(0.75rem,env(safe-area-inset-top))] pb-[max(0.75rem,env(safe-area-inset-bottom))] overflow-y-auto"
            style={{
              backgroundColor: 'rgba(9, 9, 12, 0.56)',
              backdropFilter: 'blur(20px) saturate(135%)',
              WebkitBackdropFilter: 'blur(20px) saturate(135%)',
            }}
          >
            {/* Ambient champagne illumination behind floating glass */}
            <div
              aria-hidden="true"
              className="pointer-events-none fixed inset-0"
              style={{
                background:
                  'radial-gradient(760px circle at 50% 42%, rgba(198, 173, 122, 0.12), rgba(198, 173, 122, 0.03) 42%, transparent 72%)',
              }}
            />

            <motion.div
              initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 18, scale: 0.985 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 10, scale: 0.985 }}
              transition={{ duration: prefersReducedMotion ? 0.01 : 0.28, ease: [0.22, 1, 0.36, 1] }}
              onClick={(e) => e.stopPropagation()}
              className="relative w-full max-w-[900px] max-h-[88dvh] my-auto flex flex-col rounded-[22px] border border-[#C6AD7A]/25 shadow-[inset_0_1px_0_rgba(255,255,255,0.16),0_32px_96px_rgba(0,0,0,0.68)] overflow-hidden"
              style={{
                background:
                  'linear-gradient(155deg, rgba(30, 30, 36, 0.72) 0%, rgba(18, 18, 22, 0.66) 100%)',
                backdropFilter: 'blur(28px) saturate(145%)',
                WebkitBackdropFilter: 'blur(28px) saturate(145%)',
              }}
            >
              {/* Subtle top specular glass reflection */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 top-0 h-28"
                style={{
                  background:
                    'linear-gradient(180deg, rgba(255, 255, 255, 0.05) 0%, rgba(255, 255, 255, 0) 100%)',
                }}
              />

              {/* Premium Liquid Glass Header */}
              <div className="relative shrink-0 px-5 sm:px-9 py-4 sm:py-5 border-b border-white/[0.08] flex items-start justify-between gap-4 bg-white/[0.02]">
                <div className="flex items-start gap-3.5 min-w-0">
                  <div className="hidden sm:flex w-10 h-10 rounded-[12px] border border-[#C6AD7A]/30 bg-white/[0.04] shadow-[inset_0_1px_0_rgba(255,255,255,0.12)] items-center justify-center shrink-0 mt-0.5">
                    <DkMonogram className="w-5 h-5" />
                  </div>
                  <div className="min-w-0">
                    <div
                      className="text-[10px] sm:text-[10.5px] uppercase tracking-[0.22em] text-[#C6AD7A]"
                      style={{ fontFamily: "'IBM Plex Mono', monospace" }}
                    >
                      DUOKARMA INDEPENDENT NETWORK
                    </div>
                    <h2
                      id="application-modal-title"
                      className="mt-1 m-0 text-[21px] sm:text-[24px] leading-[1.15] text-[#F3F0E9] font-normal tracking-[-0.015em]"
                      style={{ fontFamily: "'Fraunces', serif" }}
                    >
                      Freelancer Application
                    </h2>
                    <p className="mt-1 mb-0 text-[12.5px] sm:text-[13px] leading-[1.45] text-[#A4A1A0] max-w-[540px]">
                      Join our independent network of specialists and collaborate with DuoKarma on meaningful digital projects.
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  disabled={submitting}
                  onClick={() => setModalOpen(false)}
                  aria-label="Close application"
                  className="w-9 h-9 rounded-full border border-white/[0.14] bg-white/[0.04] backdrop-blur-md flex items-center justify-center text-[#A4A1A0] hover:text-[#F3F0E9] hover:bg-white/[0.09] hover:border-[#C6AD7A]/45 transition-all duration-200 cursor-pointer shrink-0 disabled:opacity-40"
                >
                  <X size={16} />
                </button>
              </div>

              {/* Four-Step Liquid Glass Progress Stepper */}
              {!submittedRef && (
                <div className="relative shrink-0 px-5 sm:px-9 py-3.5 sm:py-4 border-b border-white/[0.08] bg-white/[0.015]">
                  {/* Mobile compact glass indicator */}
                  <div className="sm:hidden space-y-2.5">
                    <div className="flex items-center justify-between gap-3">
                      <span
                        className="text-[10.5px] uppercase tracking-[0.18em] text-[#C6AD7A]"
                        style={{ fontFamily: "'IBM Plex Mono', monospace" }}
                      >
                        STEP {STEPS[draft.step - 1].num} OF 04
                      </span>
                      <span className="text-[13px] font-medium text-[#F3F0E9]">
                        {STEPS[draft.step - 1].label}
                      </span>
                    </div>
                    <div className="grid grid-cols-4 gap-2">
                      {STEPS.map((s, idx) => {
                        const stepNum = idx + 1;
                        const isCurrent = draft.step === stepNum;
                        const isCompleted = draft.step > stepNum;
                        return (
                          <div
                            key={s.num}
                            className={`h-[3px] rounded-full transition-all duration-300 ${
                              isCurrent
                                ? 'bg-gradient-to-r from-[#C6AD7A] to-[#E0CCA0] shadow-[0_0_10px_rgba(198,173,122,0.45)]'
                                : isCompleted
                                  ? 'bg-[#C6AD7A]/70'
                                  : 'bg-white/[0.1]'
                            }`}
                          />
                        );
                      })}
                    </div>
                  </div>

                  {/* Desktop & Tablet 4-stage glass stepper */}
                  <div className="hidden sm:grid grid-cols-4 gap-3.5">
                    {STEPS.map((s, idx) => {
                      const stepNum = idx + 1;
                      const isCurrent = draft.step === stepNum;
                      const isCompleted = draft.step > stepNum;
                      return (
                        <button
                          key={s.num}
                          type="button"
                          disabled={!isCompleted || submitting}
                          onClick={() => {
                            if (isCompleted && !submitting) goToStep(stepNum);
                          }}
                          className={`group text-left flex flex-col gap-2 transition-opacity ${
                            isCompleted ? 'cursor-pointer' : 'cursor-default'
                          }`}
                        >
                          <div
                            className={`h-[3px] w-full rounded-full transition-all duration-300 ${
                              isCurrent
                                ? 'bg-gradient-to-r from-[#C6AD7A] to-[#E0CCA0] shadow-[0_0_12px_rgba(198,173,122,0.45)]'
                                : isCompleted
                                  ? 'bg-[#C6AD7A]/70'
                                  : 'bg-white/[0.1]'
                            }`}
                          />
                          <div className="flex items-center gap-2 min-w-0">
                            <span
                              className={`w-5 h-5 rounded-full border flex items-center justify-center text-[10px] shrink-0 transition-all duration-200 ${
                                isCurrent
                                  ? 'border-[#E0CCA0]/75 bg-[#C6AD7A]/20 text-[#E0CCA0] shadow-[0_0_10px_rgba(198,173,122,0.22)]'
                                  : isCompleted
                                    ? 'border-[#C6AD7A]/55 bg-[#C6AD7A]/15 text-[#C6AD7A] group-hover:bg-[#C6AD7A]/25'
                                    : 'border-white/[0.14] bg-white/[0.03] text-[#77777D]'
                              }`}
                              style={{ fontFamily: "'IBM Plex Mono', monospace" }}
                            >
                              {isCompleted ? <Check size={10} strokeWidth={2.6} /> : s.num}
                            </span>
                            <span
                              className={`text-[12px] truncate transition-colors ${
                                isCurrent
                                  ? 'text-[#F3F0E9] font-medium'
                                  : isCompleted
                                    ? 'text-[#C6AD7A] group-hover:text-[#E0CCA0]'
                                    : 'text-[#77777D]'
                              }`}
                            >
                              {s.label}
                            </span>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Scrollable Glass Body */}
              <div
                ref={bodyScrollRef}
                className="relative flex-1 min-h-0 px-5 sm:px-9 py-6 sm:py-8 overflow-y-auto overscroll-contain"
              >
                {submittedRef ? (
                  <motion.div
                    initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: prefersReducedMotion ? 0.01 : 0.25 }}
                    className="py-8 sm:py-10 text-center max-w-[520px] mx-auto"
                  >
                    <div className="mx-auto mb-5 w-14 h-14 rounded-full border border-[#C6AD7A]/50 bg-[#C6AD7A]/15 shadow-[inset_0_1px_0_rgba(255,255,255,0.2),0_12px_32px_rgba(198,173,122,0.16)] flex items-center justify-center text-[#E0CCA0]">
                      <Check size={24} strokeWidth={2.2} />
                    </div>
                    <h3
                      className="m-0 mb-3 text-[28px] sm:text-[32px] font-normal text-[#F3F0E9]"
                      style={{ fontFamily: "'Fraunces', serif" }}
                    >
                      Application Received.
                    </h3>
                    <p
                      className="m-0 mb-6 text-[14.5px] sm:text-[15px] leading-[1.7] text-[#A4A1A0]"
                      style={{ fontFamily: "'Inter', sans-serif" }}
                    >
                      Thank you for sharing your background with DuoKarma. Our team will review your application and reach out if there is an upcoming project fit.
                    </p>
                    <div
                      className="inline-block px-4 py-1.5 rounded-full border border-white/[0.14] bg-white/[0.045] backdrop-blur-md text-[11px] tracking-[0.08em] text-[#E0CCA0]"
                      style={{ fontFamily: "'IBM Plex Mono', monospace" }}
                    >
                      APPLICATION ID · {submittedRef}
                    </div>
                    <div className="mt-8">
                      <button
                        type="button"
                        onClick={() => setModalOpen(false)}
                        className="px-7 py-3 rounded-full text-[13.5px] font-medium text-[#0B0B0D] shadow-[inset_0_1px_0_rgba(255,255,255,0.45),0_10px_28px_rgba(198,173,122,0.24)] hover:brightness-105 transition-all cursor-pointer"
                        style={{
                          background: 'linear-gradient(135deg, #E0CCA0 0%, #C6AD7A 60%, #B49661 100%)',
                        }}
                      >
                        Return to Website
                      </button>
                    </div>
                  </motion.div>
                ) : (
                  <form onSubmit={handleSubmit} noValidate>
                    <AnimatePresence mode="wait">
                      {draft.step === 1 && (
                        <motion.div
                          key="step-1"
                          initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 8 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: -6 }}
                          transition={{ duration: prefersReducedMotion ? 0.01 : 0.2 }}
                          className="space-y-6"
                        >
                          <div>
                            <h3
                              className="m-0 text-[25px] sm:text-[30px] font-normal text-[#F3F0E9]"
                              style={{ fontFamily: "'Fraunces', serif" }}
                            >
                              Let&apos;s Get to Know You.
                            </h3>
                            <p className="mt-1.5 mb-0 text-[14px] text-[#A4A1A0]">
                              Basic contact details so we can reach you regarding project opportunities.
                            </p>
                          </div>

                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-5">
                            <div>
                              <label htmlFor="fl-first-name" className={labelClass}>
                                First Name <span className="text-[#C6AD7A]">*</span>
                              </label>
                              <input
                                id="fl-first-name"
                                type="text"
                                required
                                maxLength={80}
                                value={draft.firstName}
                                onChange={(e) => updateField('firstName', e.target.value)}
                                placeholder="Enter your first name"
                                className={fieldClass(Boolean(errors.firstName))}
                              />
                              {errors.firstName && (
                                <p className="mt-1.5 text-[12px] text-[#E5989B]">{errors.firstName}</p>
                              )}
                            </div>

                            <div>
                              <label htmlFor="fl-last-name" className={labelClass}>
                                Last Name <span className="text-[#C6AD7A]">*</span>
                              </label>
                              <input
                                id="fl-last-name"
                                type="text"
                                required
                                maxLength={80}
                                value={draft.lastName}
                                onChange={(e) => updateField('lastName', e.target.value)}
                                placeholder="Enter your last name"
                                className={fieldClass(Boolean(errors.lastName))}
                              />
                              {errors.lastName && (
                                <p className="mt-1.5 text-[12px] text-[#E5989B]">{errors.lastName}</p>
                              )}
                            </div>
                          </div>

                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-5">
                            <div>
                              <label htmlFor="fl-email" className={labelClass}>
                                Professional Email Address <span className="text-[#C6AD7A]">*</span>
                              </label>
                              <input
                                id="fl-email"
                                type="email"
                                required
                                maxLength={254}
                                value={draft.email}
                                onChange={(e) => updateField('email', e.target.value)}
                                placeholder="name@domain.com"
                                className={fieldClass(Boolean(errors.email))}
                              />
                              {errors.email && (
                                <p className="mt-1.5 text-[12px] text-[#E5989B]">{errors.email}</p>
                              )}
                            </div>

                            <div>
                              <label htmlFor="fl-phone" className={labelClass}>
                                Phone Number <span className="text-[#77777D] font-normal">(Optional)</span>
                              </label>
                              <input
                                id="fl-phone"
                                type="tel"
                                maxLength={30}
                                value={draft.phone}
                                onChange={(e) => updateField('phone', e.target.value)}
                                placeholder="+91 98765 43210"
                                className={fieldClass(false)}
                              />
                            </div>
                          </div>

                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-5">
                            <div>
                              <label htmlFor="fl-location" className={labelClass}>
                                Country / Location <span className="text-[#C6AD7A]">*</span>
                              </label>
                              <input
                                id="fl-location"
                                type="text"
                                required
                                maxLength={120}
                                value={draft.location}
                                onChange={(e) => updateField('location', e.target.value)}
                                placeholder="City, Country"
                                className={fieldClass(Boolean(errors.location))}
                              />
                              {errors.location && (
                                <p className="mt-1.5 text-[12px] text-[#E5989B]">{errors.location}</p>
                              )}
                            </div>

                            <div>
                              <label htmlFor="fl-linkedin" className={labelClass}>
                                LinkedIn Profile <span className="text-[#77777D] font-normal">(Optional)</span>
                              </label>
                              <input
                                id="fl-linkedin"
                                type="url"
                                maxLength={500}
                                value={draft.linkedinUrl}
                                onChange={(e) => updateField('linkedinUrl', e.target.value)}
                                placeholder="https://linkedin.com/in/username"
                                className={fieldClass(Boolean(errors.linkedinUrl))}
                              />
                              {errors.linkedinUrl && (
                                <p className="mt-1.5 text-[12px] text-[#E5989B]">{errors.linkedinUrl}</p>
                              )}
                            </div>
                          </div>
                        </motion.div>
                      )}

                      {draft.step === 2 && (
                        <motion.div
                          key="step-2"
                          initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 8 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: -6 }}
                          transition={{ duration: prefersReducedMotion ? 0.01 : 0.2 }}
                          className="space-y-6"
                        >
                          <div>
                            <h3
                              className="m-0 text-[25px] sm:text-[30px] font-normal text-[#F3F0E9]"
                              style={{ fontFamily: "'Fraunces', serif" }}
                            >
                              Where Does Your Expertise Lie?
                            </h3>
                            <p className="mt-1.5 mb-0 text-[14px] text-[#A4A1A0]">
                              Select all disciplines you actively practice and can deliver independently.
                            </p>
                          </div>

                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                            {INTEREST_OPTIONS.map((option) => {
                              const selected = draft.interests.includes(option);
                              return (
                                <button
                                  key={option}
                                  type="button"
                                  onClick={() => toggleInterest(option)}
                                  aria-pressed={selected}
                                  className={`flex items-center justify-between gap-3 px-4 py-3 rounded-[12px] border text-left text-[13.5px] backdrop-blur-sm transition-all duration-200 cursor-pointer ${
                                    selected
                                      ? 'bg-[#C6AD7A]/[0.14] border-[#C6AD7A]/65 text-[#F3F0E9] shadow-[inset_0_1px_0_rgba(224,204,160,0.22),0_6px_18px_rgba(198,173,122,0.08)]'
                                      : 'bg-white/[0.03] border-white/[0.11] text-[#A4A1A0] hover:bg-white/[0.055] hover:border-white/[0.22] hover:text-[#F3F0E9]'
                                  }`}
                                >
                                  <span className={selected ? 'font-medium text-[#F3F0E9]' : ''}>
                                    {option}
                                  </span>
                                  <span
                                    className={`w-[18px] h-[18px] rounded-[5px] border flex items-center justify-center shrink-0 transition-all duration-200 ${
                                      selected
                                        ? 'border-[#E0CCA0] bg-[#C6AD7A] text-[#0B0B0D]'
                                        : 'border-white/25 bg-white/[0.03]'
                                    }`}
                                  >
                                    {selected && <Check size={11} strokeWidth={2.7} />}
                                  </span>
                                </button>
                              );
                            })}
                          </div>
                          {errors.interests && (
                            <p className="text-[12.5px] text-[#E5989B]">{errors.interests}</p>
                          )}

                          {draft.interests.includes('Other') && (
                            <div>
                              <label htmlFor="fl-other-spec" className={labelClass}>
                                Specify Your Specialization <span className="text-[#C6AD7A]">*</span>
                              </label>
                              <input
                                id="fl-other-spec"
                                type="text"
                                maxLength={160}
                                value={draft.otherSpecialization}
                                onChange={(e) => updateField('otherSpecialization', e.target.value)}
                                placeholder="Enter your specialization"
                                className={fieldClass(Boolean(errors.otherSpecialization))}
                              />
                              {errors.otherSpecialization && (
                                <p className="mt-1.5 text-[12px] text-[#E5989B]">{errors.otherSpecialization}</p>
                              )}
                            </div>
                          )}
                        </motion.div>
                      )}

                      {draft.step === 3 && (
                        <motion.div
                          key="step-3"
                          initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 8 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: -6 }}
                          transition={{ duration: prefersReducedMotion ? 0.01 : 0.2 }}
                          className="space-y-6"
                        >
                          <div>
                            <h3
                              className="m-0 text-[25px] sm:text-[30px] font-normal text-[#F3F0E9]"
                              style={{ fontFamily: "'Fraunces', serif" }}
                            >
                              Tell Us About Your Experience.
                            </h3>
                            <p className="mt-1.5 mb-0 text-[14px] text-[#A4A1A0]">
                              Help us understand your technical depth, work links, and preferred engagement.
                            </p>
                          </div>

                          <div>
                            <span className={labelClass}>
                              Professional Experience <span className="text-[#C6AD7A]">*</span>
                            </span>
                            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                              {EXPERIENCE_LEVELS.map((lvl) => {
                                const active = draft.experienceLevel === lvl;
                                return (
                                  <button
                                    key={lvl}
                                    type="button"
                                    aria-pressed={active}
                                    onClick={() => updateField('experienceLevel', lvl)}
                                    className={`px-3.5 py-2.5 rounded-[12px] border text-[13px] backdrop-blur-sm transition-all duration-200 cursor-pointer ${
                                      active
                                        ? 'bg-[#C6AD7A]/[0.14] border-[#C6AD7A]/65 text-[#F3F0E9] font-medium shadow-[inset_0_1px_0_rgba(224,204,160,0.22)]'
                                        : 'bg-white/[0.03] border-white/[0.11] text-[#A4A1A0] hover:bg-white/[0.055] hover:border-white/[0.22] hover:text-[#F3F0E9]'
                                    }`}
                                  >
                                    {lvl}
                                  </button>
                                );
                              })}
                            </div>
                            {errors.experienceLevel && (
                              <p className="mt-1.5 text-[12px] text-[#E5989B]">{errors.experienceLevel}</p>
                            )}
                          </div>

                          <div>
                            <label htmlFor="fl-skills" className={labelClass}>
                              Primary Skills <span className="text-[#C6AD7A]">*</span>
                            </label>
                            <input
                              id="fl-skills"
                              type="text"
                              required
                              maxLength={400}
                              value={draft.primarySkills}
                              onChange={(e) => updateField('primarySkills', e.target.value)}
                              placeholder="TypeScript, React, Next.js, Node.js, PostgreSQL..."
                              className={fieldClass(Boolean(errors.primarySkills))}
                            />
                            {errors.primarySkills && (
                              <p className="mt-1.5 text-[12px] text-[#E5989B]">{errors.primarySkills}</p>
                            )}
                          </div>

                          <div>
                            <label htmlFor="fl-intro" className={labelClass}>
                              Brief Professional Introduction <span className="text-[#C6AD7A]">*</span>
                            </label>
                            <textarea
                              id="fl-intro"
                              rows={4}
                              required
                              maxLength={2500}
                              value={draft.introduction}
                              onChange={(e) => updateField('introduction', e.target.value)}
                              placeholder="Summarize the systems, products, or client work you've delivered..."
                              className={fieldClass(Boolean(errors.introduction))}
                            />
                            {errors.introduction && (
                              <p className="mt-1.5 text-[12px] text-[#E5989B]">{errors.introduction}</p>
                            )}
                          </div>

                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-5">
                            <div>
                              <label htmlFor="fl-portfolio" className={labelClass}>
                                Portfolio / Personal Website <span className="text-[#77777D] font-normal">(Optional)</span>
                              </label>
                              <input
                                id="fl-portfolio"
                                type="url"
                                maxLength={500}
                                value={draft.portfolioUrl}
                                onChange={(e) => updateField('portfolioUrl', e.target.value)}
                                placeholder="https://yoursite.com"
                                className={fieldClass(Boolean(errors.portfolioUrl))}
                              />
                              {errors.portfolioUrl && (
                                <p className="mt-1.5 text-[12px] text-[#E5989B]">{errors.portfolioUrl}</p>
                              )}
                            </div>

                            <div>
                              <label htmlFor="fl-github" className={labelClass}>
                                GitHub Profile <span className="text-[#77777D] font-normal">(Optional)</span>
                              </label>
                              <input
                                id="fl-github"
                                type="url"
                                maxLength={500}
                                value={draft.githubUrl}
                                onChange={(e) => updateField('githubUrl', e.target.value)}
                                placeholder="https://github.com/username"
                                className={fieldClass(Boolean(errors.githubUrl))}
                              />
                              {errors.githubUrl && (
                                <p className="mt-1.5 text-[12px] text-[#E5989B]">{errors.githubUrl}</p>
                              )}
                            </div>
                          </div>

                          <div>
                            <span className={labelClass}>
                              Preferred Engagement <span className="text-[#C6AD7A]">*</span>
                            </span>
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                              {ENGAGEMENT_OPTIONS.map((eng) => {
                                const active = draft.preferredEngagement === eng;
                                return (
                                  <button
                                    key={eng}
                                    type="button"
                                    aria-pressed={active}
                                    onClick={() => updateField('preferredEngagement', eng)}
                                    className={`flex items-center justify-between gap-3 px-4 py-3 rounded-[12px] border text-left text-[13.5px] backdrop-blur-sm transition-all duration-200 cursor-pointer ${
                                      active
                                        ? 'bg-[#C6AD7A]/[0.14] border-[#C6AD7A]/65 text-[#F3F0E9] font-medium shadow-[inset_0_1px_0_rgba(224,204,160,0.22)]'
                                        : 'bg-white/[0.03] border-white/[0.11] text-[#A4A1A0] hover:bg-white/[0.055] hover:border-white/[0.22] hover:text-[#F3F0E9]'
                                    }`}
                                  >
                                    <span>{eng}</span>
                                    <span
                                      className={`w-[16px] h-[16px] rounded-full border flex items-center justify-center shrink-0 transition-all duration-200 ${
                                        active
                                          ? 'border-[#E0CCA0] bg-[#C6AD7A]'
                                          : 'border-white/25 bg-white/[0.03]'
                                      }`}
                                    >
                                      {active && <span className="w-1.5 h-1.5 rounded-full bg-[#0B0B0D]" />}
                                    </span>
                                  </button>
                                );
                              })}
                            </div>
                            {errors.preferredEngagement && (
                              <p className="mt-1.5 text-[12px] text-[#E5989B]">{errors.preferredEngagement}</p>
                            )}
                          </div>
                        </motion.div>
                      )}

                      {draft.step === 4 && (
                        <motion.div
                          key="step-4"
                          initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 8 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: -6 }}
                          transition={{ duration: prefersReducedMotion ? 0.01 : 0.2 }}
                          className="space-y-6"
                        >
                          <div>
                            <h3
                              className="m-0 text-[25px] sm:text-[30px] font-normal text-[#F3F0E9]"
                              style={{ fontFamily: "'Fraunces', serif" }}
                            >
                              Your Profile, In Your Words.
                            </h3>
                            <p className="mt-1.5 mb-0 text-[14px] text-[#A4A1A0]">
                              Attach your CV (optional) and review your details before submitting.
                            </p>
                          </div>

                          {/* Frosted Glass CV Upload */}
                          <div>
                            <span className={labelClass}>
                              CV / Resume <span className="text-[#77777D] font-normal">(Optional · PDF only · Max 5 MB)</span>
                            </span>

                            <input
                              ref={fileInputRef}
                              type="file"
                              accept="application/pdf,.pdf"
                              className="hidden"
                              onChange={(e) => {
                                handleCvSelection(e.target.files?.[0]);
                                e.target.value = '';
                              }}
                            />

                            {cvFile ? (
                              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 rounded-[14px] border border-[#C6AD7A]/40 bg-white/[0.04] px-4 py-3.5 shadow-[inset_0_1px_0_rgba(255,255,255,0.08)]">
                                <div className="flex items-center gap-3 min-w-0">
                                  <div className="w-9 h-9 rounded-[10px] bg-[#C6AD7A]/15 border border-[#C6AD7A]/35 flex items-center justify-center text-[#E0CCA0] shrink-0">
                                    <FileText size={17} />
                                  </div>
                                  <div className="min-w-0">
                                    <div className="text-[13.5px] font-medium text-[#F3F0E9] truncate">
                                      {cvFile.filename}
                                    </div>
                                    <div
                                      className="text-[11px] text-[#A4A1A0]"
                                      style={{ fontFamily: "'IBM Plex Mono', monospace" }}
                                    >
                                      PDF · {formatFileSize(cvFile.sizeBytes)}
                                    </div>
                                  </div>
                                </div>
                                <div className="flex items-center gap-2 shrink-0">
                                  <button
                                    type="button"
                                    onClick={() => fileInputRef.current?.click()}
                                    className="px-3 py-1.5 rounded-[9px] border border-white/[0.14] bg-white/[0.04] text-[12px] text-[#F3F0E9] hover:border-white/30 hover:bg-white/[0.08] transition-colors cursor-pointer"
                                  >
                                    Replace
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => {
                                      setCvFile(null);
                                      setCvError(null);
                                    }}
                                    aria-label="Remove CV"
                                    className="p-1.5 rounded-[9px] border border-white/[0.14] bg-white/[0.04] text-[#A4A1A0] hover:text-[#E5989B] hover:border-[#E5989B]/40 transition-colors cursor-pointer"
                                  >
                                    <Trash2 size={14} />
                                  </button>
                                </div>
                              </div>
                            ) : (
                              <div
                                onDragOver={(e) => {
                                  e.preventDefault();
                                  setIsDragging(true);
                                }}
                                onDragLeave={() => setIsDragging(false)}
                                onDrop={(e) => {
                                  e.preventDefault();
                                  setIsDragging(false);
                                  handleCvSelection(e.dataTransfer.files?.[0]);
                                }}
                                className={`rounded-[14px] border border-dashed px-5 py-6 text-center transition-all duration-200 ${
                                  isDragging
                                    ? 'border-[#C6AD7A] bg-[#C6AD7A]/10'
                                    : 'border-white/[0.16] bg-white/[0.03] hover:border-white/[0.28] hover:bg-white/[0.045]'
                                }`}
                              >
                                <Upload size={20} className="mx-auto mb-2.5 text-[#C6AD7A]" />
                                <p className="m-0 text-[13.5px] text-[#F3F0E9]">
                                  Drag and drop your PDF resume here, or{' '}
                                  <button
                                    type="button"
                                    onClick={() => fileInputRef.current?.click()}
                                    className="text-[#E0CCA0] underline underline-offset-4 hover:text-white cursor-pointer"
                                  >
                                    browse files
                                  </button>
                                </p>
                                <p className="mt-1 mb-0 text-[12px] text-[#77777D]">
                                  Stored privately upon final submission. Maximum 5 MB.
                                </p>
                              </div>
                            )}
                            {cvError && <p className="mt-1.5 text-[12px] text-[#E5989B]">{cvError}</p>}
                          </div>

                          {/* Categorized Glass Review Cards */}
                          <div className="space-y-3.5">
                            <div
                              className="text-[10.5px] uppercase tracking-[0.2em] text-[#C6AD7A]"
                              style={{ fontFamily: "'IBM Plex Mono', monospace" }}
                            >
                              APPLICATION SUMMARY
                            </div>

                            {/* 01 Personal Information */}
                            <div className="rounded-[14px] border border-white/[0.11] bg-white/[0.035] p-4 sm:p-5 shadow-[inset_0_1px_0_rgba(255,255,255,0.06)] space-y-3.5">
                              <div className="flex items-center justify-between gap-3 pb-2.5 border-b border-white/[0.07]">
                                <div className="flex items-center gap-2">
                                  <span
                                    className="text-[10.5px] text-[#C6AD7A] tracking-[0.14em]"
                                    style={{ fontFamily: "'IBM Plex Mono', monospace" }}
                                  >
                                    01
                                  </span>
                                  <span className="text-[13px] font-medium text-[#F3F0E9]">
                                    Personal Information
                                  </span>
                                </div>
                                <button
                                  type="button"
                                  onClick={() => goToStep(1)}
                                  className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full border border-white/[0.12] bg-white/[0.04] text-[11.5px] text-[#E0CCA0] hover:bg-white/[0.08] hover:border-[#C6AD7A]/45 transition-colors cursor-pointer"
                                >
                                  <Pencil size={11} />
                                  <span>Edit</span>
                                </button>
                              </div>

                              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 text-[13px]">
                                <div>
                                  <div className="text-[#77777D] text-[12px]">Full Name</div>
                                  <div className="mt-0.5 text-[#F3F0E9] font-medium">
                                    {draft.firstName} {draft.lastName}
                                  </div>
                                </div>
                                <div>
                                  <div className="text-[#77777D] text-[12px]">Email &amp; Location</div>
                                  <div className="mt-0.5 text-[#F3F0E9] break-words">
                                    {[draft.email, draft.location].filter(Boolean).join(' · ')}
                                  </div>
                                </div>
                                {(draft.phone.trim() || draft.linkedinUrl.trim()) && (
                                  <div className="sm:col-span-2 grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                                    {draft.phone.trim() && (
                                      <div>
                                        <div className="text-[#77777D] text-[12px]">Phone</div>
                                        <div className="mt-0.5 text-[#F3F0E9]">{draft.phone.trim()}</div>
                                      </div>
                                    )}
                                    {draft.linkedinUrl.trim() && (
                                      <div>
                                        <div className="text-[#77777D] text-[12px]">LinkedIn</div>
                                        <div className="mt-0.5 text-[#A4A1A0] truncate">{draft.linkedinUrl.trim()}</div>
                                      </div>
                                    )}
                                  </div>
                                )}
                              </div>
                            </div>

                            {/* 02 Expertise */}
                            <div className="rounded-[14px] border border-white/[0.11] bg-white/[0.035] p-4 sm:p-5 shadow-[inset_0_1px_0_rgba(255,255,255,0.06)] space-y-3">
                              <div className="flex items-center justify-between gap-3 pb-2.5 border-b border-white/[0.07]">
                                <div className="flex items-center gap-2">
                                  <span
                                    className="text-[10.5px] text-[#C6AD7A] tracking-[0.14em]"
                                    style={{ fontFamily: "'IBM Plex Mono', monospace" }}
                                  >
                                    02
                                  </span>
                                  <span className="text-[13px] font-medium text-[#F3F0E9]">
                                    Expertise
                                  </span>
                                </div>
                                <button
                                  type="button"
                                  onClick={() => goToStep(2)}
                                  className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full border border-white/[0.12] bg-white/[0.04] text-[11.5px] text-[#E0CCA0] hover:bg-white/[0.08] hover:border-[#C6AD7A]/45 transition-colors cursor-pointer"
                                >
                                  <Pencil size={11} />
                                  <span>Edit</span>
                                </button>
                              </div>

                              <div className="flex flex-wrap gap-2">
                                {draft.interests.map((item) => (
                                  <span
                                    key={item}
                                    className="px-3 py-1 rounded-full border border-[#C6AD7A]/35 bg-[#C6AD7A]/10 text-[12px] text-[#F3F0E9]"
                                  >
                                    {item === 'Other' && draft.otherSpecialization.trim()
                                      ? `Other: ${draft.otherSpecialization.trim()}`
                                      : item}
                                  </span>
                                ))}
                              </div>
                            </div>

                            {/* 03 Professional Background */}
                            <div className="rounded-[14px] border border-white/[0.11] bg-white/[0.035] p-4 sm:p-5 shadow-[inset_0_1px_0_rgba(255,255,255,0.06)] space-y-3.5">
                              <div className="flex items-center justify-between gap-3 pb-2.5 border-b border-white/[0.07]">
                                <div className="flex items-center gap-2">
                                  <span
                                    className="text-[10.5px] text-[#C6AD7A] tracking-[0.14em]"
                                    style={{ fontFamily: "'IBM Plex Mono', monospace" }}
                                  >
                                    03
                                  </span>
                                  <span className="text-[13px] font-medium text-[#F3F0E9]">
                                    Professional Background
                                  </span>
                                </div>
                                <button
                                  type="button"
                                  onClick={() => goToStep(3)}
                                  className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full border border-white/[0.12] bg-white/[0.04] text-[11.5px] text-[#E0CCA0] hover:bg-white/[0.08] hover:border-[#C6AD7A]/45 transition-colors cursor-pointer"
                                >
                                  <Pencil size={11} />
                                  <span>Edit</span>
                                </button>
                              </div>

                              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 text-[13px]">
                                <div>
                                  <div className="text-[#77777D] text-[12px]">Experience Level</div>
                                  <div className="mt-0.5 text-[#F3F0E9]">{draft.experienceLevel}</div>
                                </div>
                                <div>
                                  <div className="text-[#77777D] text-[12px]">Preferred Engagement</div>
                                  <div className="mt-0.5 text-[#F3F0E9]">{draft.preferredEngagement}</div>
                                </div>
                                <div className="sm:col-span-2">
                                  <div className="text-[#77777D] text-[12px]">Primary Skills</div>
                                  <div className="mt-0.5 text-[#F3F0E9]">{draft.primarySkills}</div>
                                </div>
                                {(draft.portfolioUrl.trim() || draft.githubUrl.trim()) && (
                                  <div className="sm:col-span-2 grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                                    {draft.portfolioUrl.trim() && (
                                      <div>
                                        <div className="text-[#77777D] text-[12px]">Portfolio</div>
                                        <div className="mt-0.5 text-[#A4A1A0] truncate">{draft.portfolioUrl.trim()}</div>
                                      </div>
                                    )}
                                    {draft.githubUrl.trim() && (
                                      <div>
                                        <div className="text-[#77777D] text-[12px]">GitHub</div>
                                        <div className="mt-0.5 text-[#A4A1A0] truncate">{draft.githubUrl.trim()}</div>
                                      </div>
                                    )}
                                  </div>
                                )}
                              </div>
                            </div>
                          </div>

                          {/* Required Consent */}
                          <div className="rounded-[12px] border border-white/[0.1] bg-white/[0.025] px-4 py-3.5">
                            <label className="flex items-start gap-3 cursor-pointer select-none">
                              <input
                                type="checkbox"
                                checked={draft.consentAccepted}
                                onChange={(e) => updateField('consentAccepted', e.target.checked)}
                                className="mt-1 h-4 w-4 rounded border-white/25 bg-white/[0.05] accent-[#C6AD7A] shrink-0"
                              />
                              <span className="text-[13px] leading-[1.6] text-[#F3F0E9]/85">
                                I confirm that the information provided is accurate and agree to be contacted by DuoKarma regarding freelance opportunities.
                              </span>
                            </label>
                            {errors.consentAccepted && (
                              <p className="mt-2 text-[12px] text-[#E5989B]">{errors.consentAccepted}</p>
                            )}
                          </div>

                          {submitError && (
                            <div
                              role="alert"
                              className="rounded-[12px] border border-[#E5989B]/35 bg-[#E5989B]/10 px-4 py-3 text-[13px] text-[#F2C6C8]"
                            >
                              {submitError}
                            </div>
                          )}
                        </motion.div>
                      )}
                    </AnimatePresence>

                    {/* Glass Modal Footer Controls */}
                    <div className="mt-8 pt-5 border-t border-white/[0.08] flex items-center justify-between gap-3 sm:gap-4">
                      {draft.step > 1 ? (
                        <button
                          type="button"
                          disabled={submitting}
                          onClick={handlePrev}
                          className="inline-flex items-center gap-2 px-4 sm:px-5 py-2.5 rounded-full border border-white/[0.14] bg-white/[0.04] backdrop-blur-md text-[13px] text-[#F3F0E9]/90 hover:text-white hover:bg-white/[0.09] hover:border-white/[0.26] transition-all cursor-pointer disabled:opacity-40"
                        >
                          <ArrowLeft size={14} />
                          <span>Back</span>
                        </button>
                      ) : (
                        <div />
                      )}

                      {draft.step < 4 ? (
                        <button
                          type="button"
                          onClick={handleNext}
                          className="inline-flex items-center gap-2 px-6 py-2.5 rounded-full text-[13.5px] font-medium text-[#0B0B0D] shadow-[inset_0_1px_0_rgba(255,255,255,0.45),0_8px_24px_rgba(198,173,122,0.22)] hover:brightness-105 transition-all cursor-pointer"
                          style={{
                            background: 'linear-gradient(135deg, #E0CCA0 0%, #C6AD7A 60%, #B49661 100%)',
                          }}
                        >
                          <span>Continue</span>
                          <ArrowRight size={14} />
                        </button>
                      ) : (
                        <button
                          type="submit"
                          disabled={submitting}
                          className="inline-flex items-center gap-2 px-6 py-2.5 rounded-full disabled:opacity-60 text-[13.5px] font-medium text-[#0B0B0D] shadow-[inset_0_1px_0_rgba(255,255,255,0.45),0_8px_24px_rgba(198,173,122,0.22)] hover:brightness-105 transition-all cursor-pointer disabled:cursor-not-allowed"
                          style={{
                            background: 'linear-gradient(135deg, #E0CCA0 0%, #C6AD7A 60%, #B49661 100%)',
                          }}
                        >
                          <span>{submitting ? 'Submitting...' : 'Submit Application'}</span>
                          <ArrowRight size={14} />
                        </button>
                      )}
                    </div>
                  </form>
                )}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
