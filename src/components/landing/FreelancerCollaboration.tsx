import React, { useState, useEffect, useRef } from 'react';
import { m as motion, AnimatePresence } from 'framer-motion';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  FileText,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import { Eyebrow } from './ui/Eyebrow';
import { Reveal } from './ui/Reveal';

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

  const fileInputRef = useRef<HTMLInputElement>(null);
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

  const inputClass =
    'w-full rounded-md bg-[#121419] border border-white/[0.12] px-4 py-3 text-[16px] sm:text-[14.5px] text-[#F5F2EB] placeholder:text-[#6E7685] transition-colors focus:outline-none focus:border-[#B9A078]/75 focus:ring-1 focus:ring-[#B9A078]/35';
  const labelClass = 'block mb-2 text-[13px] font-medium text-[#E6E2D8] tracking-[0.005em]';

  return (
    <>
      <section
        id="collaborate"
        aria-labelledby="freelancer-collab-heading"
        className="relative px-[5%] py-20 sm:py-24 lg:py-28 border-t border-white/[0.06]"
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
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.22 }}
            className="fixed inset-0 z-[200] flex items-center justify-center bg-[#0B0D11]/82 backdrop-blur-md p-3 sm:p-6 overflow-y-auto"
          >
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 10 }}
              transition={{ duration: 0.26, ease: [0.22, 1, 0.36, 1] }}
              className="relative w-full max-w-[820px] my-auto rounded-xl border border-white/[0.12] bg-[#161920] shadow-[0_32px_90px_rgba(0,0,0,0.65)] overflow-hidden"
            >
              {/* Top Modal Header */}
              <div className="px-6 sm:px-9 py-5 border-b border-white/[0.08] flex items-center justify-between gap-4 bg-[#13151B]">
                <div>
                  <div
                    className="text-[10.5px] uppercase tracking-[0.2em] text-[#B9A078]"
                    style={{ fontFamily: "'IBM Plex Mono', monospace" }}
                  >
                    FREELANCER APPLICATION
                  </div>
                  <div
                    id="application-modal-title"
                    className="mt-0.5 text-[15px] text-[#F5F2EB] font-medium"
                    style={{ fontFamily: "'Inter', sans-serif" }}
                  >
                    DuoKarma Independent Network
                  </div>
                </div>

                <button
                  type="button"
                  disabled={submitting}
                  onClick={() => setModalOpen(false)}
                  aria-label="Close application"
                  className="p-2 rounded-full border border-white/[0.12] text-[#A2AAB7] hover:text-[#F5F2EB] hover:border-white/25 transition-colors cursor-pointer disabled:opacity-40"
                >
                  <X size={16} />
                </button>
              </div>

              {/* Progress Indicator */}
              {!submittedRef && (
                <div className="px-6 sm:px-9 py-4 border-b border-white/[0.07] bg-[#14171D]">
                  <div className="grid grid-cols-4 gap-2 sm:gap-4">
                    {STEPS.map((s, idx) => {
                      const stepNum = idx + 1;
                      const isCurrent = draft.step === stepNum;
                      const isCompleted = draft.step > stepNum;
                      return (
                        <div key={s.num} className="flex flex-col gap-1.5">
                          <div
                            className={`h-[2px] w-full rounded-full transition-colors duration-300 ${
                              isCurrent || isCompleted ? 'bg-[#B9A078]' : 'bg-white/[0.12]'
                            }`}
                          />
                          <div className="flex items-center gap-1.5">
                            <span
                              className={`text-[10px] tracking-[0.14em] ${
                                isCurrent
                                  ? 'text-[#DFC8A2]'
                                  : isCompleted
                                    ? 'text-[#B9A078]'
                                    : 'text-[#6E7685]'
                              }`}
                              style={{ fontFamily: "'IBM Plex Mono', monospace" }}
                            >
                              {s.num}
                            </span>
                            <span
                              className={`hidden sm:inline text-[11.5px] truncate ${
                                isCurrent ? 'text-[#F5F2EB] font-medium' : 'text-[#8E96A4]'
                              }`}
                            >
                              {s.label}
                            </span>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Body */}
              <div className="px-6 sm:px-9 py-7 sm:py-8 max-h-[75dvh] overflow-y-auto">
                {submittedRef ? (
                  <div className="py-10 text-center max-w-[520px] mx-auto">
                    <div className="mx-auto mb-5 w-12 h-12 rounded-full border border-[#B9A078]/45 bg-[#B9A078]/15 flex items-center justify-center text-[#DFC8A2]">
                      <Check size={22} />
                    </div>
                    <h3
                      className="m-0 mb-3 text-[28px] font-normal text-[#F5F2EB]"
                      style={{ fontFamily: "'Fraunces', serif" }}
                    >
                      Application Submitted
                    </h3>
                    <p
                      className="m-0 mb-6 text-[15px] leading-[1.7] text-[#B7BECA]"
                      style={{ fontFamily: "'Inter', sans-serif" }}
                    >
                      Thank you for sharing your background with DuoKarma. Our team will review your application and reach out if there is an upcoming project fit.
                    </p>
                    <div
                      className="inline-block px-4 py-1.5 rounded-full border border-white/[0.12] bg-white/[0.04] text-[11px] text-[#C2C9D6]"
                      style={{ fontFamily: "'IBM Plex Mono', monospace" }}
                    >
                      APPLICATION ID · {submittedRef}
                    </div>
                    <div className="mt-8">
                      <button
                        type="button"
                        onClick={() => setModalOpen(false)}
                        className="px-6 py-2.5 rounded-full bg-[#F6F2E9] hover:bg-white text-[#181715] text-[13.5px] font-medium transition-colors cursor-pointer"
                      >
                        Return to Website
                      </button>
                    </div>
                  </div>
                ) : (
                  <form onSubmit={handleSubmit} noValidate>
                    {draft.step === 1 && (
                      <div className="space-y-6">
                        <div>
                          <h3
                            className="m-0 text-[26px] sm:text-[30px] font-normal text-[#F5F2EB]"
                            style={{ fontFamily: "'Fraunces', serif" }}
                          >
                            Let&apos;s Get to Know You.
                          </h3>
                          <p className="mt-1.5 mb-0 text-[14px] text-[#9AA3B2]">
                            Basic contact details so we can reach you regarding project opportunities.
                          </p>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                          <div>
                            <label htmlFor="fl-first-name" className={labelClass}>
                              First Name <span className="text-[#B9A078]">*</span>
                            </label>
                            <input
                              id="fl-first-name"
                              type="text"
                              required
                              maxLength={80}
                              value={draft.firstName}
                              onChange={(e) => updateField('firstName', e.target.value)}
                              placeholder="Enter your first name"
                              className={inputClass}
                            />
                            {errors.firstName && (
                              <p className="mt-1.5 text-[12px] text-[#E5989B]">{errors.firstName}</p>
                            )}
                          </div>

                          <div>
                            <label htmlFor="fl-last-name" className={labelClass}>
                              Last Name <span className="text-[#B9A078]">*</span>
                            </label>
                            <input
                              id="fl-last-name"
                              type="text"
                              required
                              maxLength={80}
                              value={draft.lastName}
                              onChange={(e) => updateField('lastName', e.target.value)}
                              placeholder="Enter your last name"
                              className={inputClass}
                            />
                            {errors.lastName && (
                              <p className="mt-1.5 text-[12px] text-[#E5989B]">{errors.lastName}</p>
                            )}
                          </div>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                          <div>
                            <label htmlFor="fl-email" className={labelClass}>
                              Professional Email Address <span className="text-[#B9A078]">*</span>
                            </label>
                            <input
                              id="fl-email"
                              type="email"
                              required
                              maxLength={254}
                              value={draft.email}
                              onChange={(e) => updateField('email', e.target.value)}
                              placeholder="name@domain.com"
                              className={inputClass}
                            />
                            {errors.email && (
                              <p className="mt-1.5 text-[12px] text-[#E5989B]">{errors.email}</p>
                            )}
                          </div>

                          <div>
                            <label htmlFor="fl-phone" className={labelClass}>
                              Phone Number <span className="text-[#6E7685] font-normal">(Optional)</span>
                            </label>
                            <input
                              id="fl-phone"
                              type="tel"
                              maxLength={30}
                              value={draft.phone}
                              onChange={(e) => updateField('phone', e.target.value)}
                              placeholder="Enter your phone number"
                              className={inputClass}
                            />
                          </div>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                          <div>
                            <label htmlFor="fl-location" className={labelClass}>
                              Country / Location <span className="text-[#B9A078]">*</span>
                            </label>
                            <input
                              id="fl-location"
                              type="text"
                              required
                              maxLength={120}
                              value={draft.location}
                              onChange={(e) => updateField('location', e.target.value)}
                              placeholder="Enter your city, country"
                              className={inputClass}
                            />
                            {errors.location && (
                              <p className="mt-1.5 text-[12px] text-[#E5989B]">{errors.location}</p>
                            )}
                          </div>

                          <div>
                            <label htmlFor="fl-linkedin" className={labelClass}>
                              LinkedIn Profile <span className="text-[#6E7685] font-normal">(Optional)</span>
                            </label>
                            <input
                              id="fl-linkedin"
                              type="url"
                              maxLength={500}
                              value={draft.linkedinUrl}
                              onChange={(e) => updateField('linkedinUrl', e.target.value)}
                              placeholder="https://linkedin.com/in/username"
                              className={inputClass}
                            />
                            {errors.linkedinUrl && (
                              <p className="mt-1.5 text-[12px] text-[#E5989B]">{errors.linkedinUrl}</p>
                            )}
                          </div>
                        </div>
                      </div>
                    )}

                    {draft.step === 2 && (
                      <div className="space-y-6">
                        <div>
                          <h3
                            className="m-0 text-[26px] sm:text-[30px] font-normal text-[#F5F2EB]"
                            style={{ fontFamily: "'Fraunces', serif" }}
                          >
                            Where Does Your Expertise Lie?
                          </h3>
                          <p className="mt-1.5 mb-0 text-[14px] text-[#9AA3B2]">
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
                                className={`flex items-center justify-between gap-3 px-4 py-3 rounded-md border text-left text-[13.5px] transition-colors cursor-pointer ${
                                  selected
                                    ? 'bg-[#B9A078]/15 border-[#B9A078]/65 text-[#F5F2EB]'
                                    : 'bg-[#121419] border-white/[0.1] text-[#B7BECA] hover:border-white/25 hover:text-[#F5F2EB]'
                                }`}
                              >
                                <span>{option}</span>
                                <span
                                  className={`w-4 h-4 rounded-sm border flex items-center justify-center shrink-0 ${
                                    selected
                                      ? 'border-[#B9A078] bg-[#B9A078] text-[#14171D]'
                                      : 'border-white/25'
                                  }`}
                                >
                                  {selected && <Check size={11} strokeWidth={2.5} />}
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
                              Specify Your Specialization <span className="text-[#B9A078]">*</span>
                            </label>
                            <input
                              id="fl-other-spec"
                              type="text"
                              maxLength={160}
                              value={draft.otherSpecialization}
                              onChange={(e) => updateField('otherSpecialization', e.target.value)}
                              placeholder="Enter your specialization"
                              className={inputClass}
                            />
                            {errors.otherSpecialization && (
                              <p className="mt-1.5 text-[12px] text-[#E5989B]">{errors.otherSpecialization}</p>
                            )}
                          </div>
                        )}
                      </div>
                    )}

                    {draft.step === 3 && (
                      <div className="space-y-6">
                        <div>
                          <h3
                            className="m-0 text-[26px] sm:text-[30px] font-normal text-[#F5F2EB]"
                            style={{ fontFamily: "'Fraunces', serif" }}
                          >
                            Tell Us About Your Experience.
                          </h3>
                          <p className="mt-1.5 mb-0 text-[14px] text-[#9AA3B2]">
                            Help us understand your technical depth, work links, and preferred engagement.
                          </p>
                        </div>

                        <div>
                          <span className={labelClass}>
                            Professional Experience <span className="text-[#B9A078]">*</span>
                          </span>
                          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                            {EXPERIENCE_LEVELS.map((lvl) => {
                              const active = draft.experienceLevel === lvl;
                              return (
                                <button
                                  key={lvl}
                                  type="button"
                                  onClick={() => updateField('experienceLevel', lvl)}
                                  className={`px-3.5 py-2.5 rounded-md border text-[13px] transition-colors cursor-pointer ${
                                    active
                                      ? 'bg-[#B9A078]/15 border-[#B9A078]/65 text-[#F5F2EB] font-medium'
                                      : 'bg-[#121419] border-white/[0.1] text-[#B7BECA] hover:border-white/25'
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
                            Primary Skills <span className="text-[#B9A078]">*</span>
                          </label>
                          <input
                            id="fl-skills"
                            type="text"
                            required
                            maxLength={400}
                            value={draft.primarySkills}
                            onChange={(e) => updateField('primarySkills', e.target.value)}
                            placeholder="List your primary skills"
                            className={inputClass}
                          />
                          {errors.primarySkills && (
                            <p className="mt-1.5 text-[12px] text-[#E5989B]">{errors.primarySkills}</p>
                          )}
                        </div>

                        <div>
                          <label htmlFor="fl-intro" className={labelClass}>
                            Brief Professional Introduction <span className="text-[#B9A078]">*</span>
                          </label>
                          <textarea
                            id="fl-intro"
                            rows={4}
                            required
                            maxLength={2500}
                            value={draft.introduction}
                            onChange={(e) => updateField('introduction', e.target.value)}
                            placeholder="Summarize the systems, products, or client work you've delivered..."
                            className={inputClass}
                          />
                          {errors.introduction && (
                            <p className="mt-1.5 text-[12px] text-[#E5989B]">{errors.introduction}</p>
                          )}
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                          <div>
                            <label htmlFor="fl-portfolio" className={labelClass}>
                              Portfolio / Personal Website <span className="text-[#6E7685] font-normal">(Optional)</span>
                            </label>
                            <input
                              id="fl-portfolio"
                              type="url"
                              maxLength={500}
                              value={draft.portfolioUrl}
                              onChange={(e) => updateField('portfolioUrl', e.target.value)}
                              placeholder="https://yoursite.com"
                              className={inputClass}
                            />
                            {errors.portfolioUrl && (
                              <p className="mt-1.5 text-[12px] text-[#E5989B]">{errors.portfolioUrl}</p>
                            )}
                          </div>

                          <div>
                            <label htmlFor="fl-github" className={labelClass}>
                              GitHub Profile <span className="text-[#6E7685] font-normal">(Optional)</span>
                            </label>
                            <input
                              id="fl-github"
                              type="url"
                              maxLength={500}
                              value={draft.githubUrl}
                              onChange={(e) => updateField('githubUrl', e.target.value)}
                              placeholder="https://github.com/username"
                              className={inputClass}
                            />
                            {errors.githubUrl && (
                              <p className="mt-1.5 text-[12px] text-[#E5989B]">{errors.githubUrl}</p>
                            )}
                          </div>
                        </div>

                        <div>
                          <span className={labelClass}>
                            Preferred Engagement <span className="text-[#B9A078]">*</span>
                          </span>
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                            {ENGAGEMENT_OPTIONS.map((eng) => {
                              const active = draft.preferredEngagement === eng;
                              return (
                                <button
                                  key={eng}
                                  type="button"
                                  onClick={() => updateField('preferredEngagement', eng)}
                                  className={`px-4 py-2.5 rounded-md border text-left text-[13.5px] transition-colors cursor-pointer ${
                                    active
                                      ? 'bg-[#B9A078]/15 border-[#B9A078]/65 text-[#F5F2EB] font-medium'
                                      : 'bg-[#121419] border-white/[0.1] text-[#B7BECA] hover:border-white/25'
                                  }`}
                                >
                                  {eng}
                                </button>
                              );
                            })}
                          </div>
                          {errors.preferredEngagement && (
                            <p className="mt-1.5 text-[12px] text-[#E5989B]">{errors.preferredEngagement}</p>
                          )}
                        </div>
                      </div>
                    )}

                    {draft.step === 4 && (
                      <div className="space-y-6">
                        <div>
                          <h3
                            className="m-0 text-[26px] sm:text-[30px] font-normal text-[#F5F2EB]"
                            style={{ fontFamily: "'Fraunces', serif" }}
                          >
                            Your Profile, In Your Words.
                          </h3>
                          <p className="mt-1.5 mb-0 text-[14px] text-[#9AA3B2]">
                            Attach your CV (optional) and review your details before submitting.
                          </p>
                        </div>

                        {/* CV Upload */}
                        <div>
                          <span className={labelClass}>
                            CV / Resume <span className="text-[#6E7685] font-normal">(Optional · PDF only · Max 5 MB)</span>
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
                            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 rounded-lg border border-[#B9A078]/40 bg-[#121419] px-4 py-3.5">
                              <div className="flex items-center gap-3 min-w-0">
                                <div className="w-9 h-9 rounded-md bg-[#B9A078]/15 border border-[#B9A078]/30 flex items-center justify-center text-[#DFC8A2] shrink-0">
                                  <FileText size={17} />
                                </div>
                                <div className="min-w-0">
                                  <div className="text-[13.5px] font-medium text-[#F5F2EB] truncate">
                                    {cvFile.filename}
                                  </div>
                                  <div
                                    className="text-[11px] text-[#9AA3B2]"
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
                                  className="px-3 py-1.5 rounded-md border border-white/[0.14] text-[12px] text-[#E6E2D8] hover:border-white/30 transition-colors cursor-pointer"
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
                                  className="p-1.5 rounded-md border border-white/[0.14] text-[#A2AAB7] hover:text-[#E5989B] hover:border-[#E5989B]/40 transition-colors cursor-pointer"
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
                              className={`rounded-lg border border-dashed px-5 py-7 text-center transition-colors ${
                                isDragging
                                  ? 'border-[#B9A078] bg-[#B9A078]/10'
                                  : 'border-white/[0.18] bg-[#121419] hover:border-white/30'
                              }`}
                            >
                              <Upload size={20} className="mx-auto mb-2.5 text-[#B9A078]" />
                              <p className="m-0 text-[13.5px] text-[#E6E2D8]">
                                Drag and drop your PDF resume here, or{' '}
                                <button
                                  type="button"
                                  onClick={() => fileInputRef.current?.click()}
                                  className="text-[#DFC8A2] underline underline-offset-4 hover:text-white cursor-pointer"
                                >
                                  browse files
                                </button>
                              </p>
                              <p className="mt-1 mb-0 text-[12px] text-[#7D8696]">
                                Stored privately upon final submission. Maximum 5 MB.
                              </p>
                            </div>
                          )}
                          {cvError && <p className="mt-1.5 text-[12px] text-[#E5989B]">{cvError}</p>}
                        </div>

                        {/* Review Summary */}
                        <div className="rounded-lg border border-white/[0.1] bg-[#121419] p-5 space-y-4">
                          <div
                            className="text-[10.5px] uppercase tracking-[0.18em] text-[#B9A078]"
                            style={{ fontFamily: "'IBM Plex Mono', monospace" }}
                          >
                            APPLICATION REVIEW
                          </div>
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-[13px]">
                            <div>
                              <div className="text-[#7D8696]">Applicant</div>
                              <div className="text-[#F5F2EB] font-medium">
                                {draft.firstName} {draft.lastName}
                              </div>
                            </div>
                            <div>
                              <div className="text-[#7D8696]">Email &amp; Location</div>
                              <div className="text-[#F5F2EB]">
                                {[draft.email, draft.location].filter(Boolean).join(' · ')}
                              </div>
                            </div>
                            <div>
                              <div className="text-[#7D8696]">Areas of Interest</div>
                              <div className="text-[#F5F2EB]">
                                {draft.interests.join(', ')}
                                {draft.interests.includes('Other') && draft.otherSpecialization
                                  ? ` (${draft.otherSpecialization})`
                                  : ''}
                              </div>
                            </div>
                            <div>
                              <div className="text-[#7D8696]">Experience &amp; Engagement</div>
                              <div className="text-[#F5F2EB]">
                                {[draft.experienceLevel, draft.preferredEngagement]
                                  .filter(Boolean)
                                  .join(' · ')}
                              </div>
                            </div>
                          </div>
                          <div className="pt-3 border-t border-white/[0.07] text-[13px]">
                            <div className="text-[#7D8696]">Primary Skills</div>
                            <div className="text-[#E6E2D8]">{draft.primarySkills}</div>
                          </div>
                        </div>

                        {/* Required Consent */}
                        <div>
                          <label className="flex items-start gap-3 cursor-pointer select-none">
                            <input
                              type="checkbox"
                              checked={draft.consentAccepted}
                              onChange={(e) => updateField('consentAccepted', e.target.checked)}
                              className="mt-1 h-4 w-4 rounded border-white/25 bg-[#121419] accent-[#B9A078]"
                            />
                            <span className="text-[13px] leading-[1.6] text-[#C2C9D6]">
                              I confirm that the information provided is accurate and agree to be contacted by DuoKarma regarding freelance opportunities.
                            </span>
                          </label>
                          {errors.consentAccepted && (
                            <p className="mt-1.5 text-[12px] text-[#E5989B]">{errors.consentAccepted}</p>
                          )}
                        </div>

                        {submitError && (
                          <div
                            role="alert"
                            className="rounded-md border border-[#E5989B]/35 bg-[#E5989B]/10 px-4 py-3 text-[13px] text-[#F2C6C8]"
                          >
                            {submitError}
                          </div>
                        )}
                      </div>
                    )}

                    {/* Modal Footer Controls */}
                    <div className="mt-8 pt-5 border-t border-white/[0.08] flex items-center justify-between gap-4">
                      {draft.step > 1 ? (
                        <button
                          type="button"
                          disabled={submitting}
                          onClick={handlePrev}
                          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full border border-white/[0.14] text-[13px] text-[#D3D8D4] hover:text-white hover:border-white/30 transition-colors cursor-pointer disabled:opacity-40"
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
                          className="inline-flex items-center gap-2 px-6 py-2.5 rounded-full bg-[#F6F2E9] hover:bg-white text-[#181715] text-[13.5px] font-medium transition-colors cursor-pointer"
                        >
                          <span>Continue</span>
                          <ArrowRight size={14} />
                        </button>
                      ) : (
                        <button
                          type="submit"
                          disabled={submitting}
                          className="inline-flex items-center gap-2 px-6 py-2.5 rounded-full bg-[#F6F2E9] hover:bg-white disabled:opacity-60 text-[#181715] text-[13.5px] font-medium transition-colors cursor-pointer disabled:cursor-not-allowed"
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
