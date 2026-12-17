import React, { useState, useEffect, useRef } from 'react';
import { m as motion, AnimatePresence } from 'framer-motion';
import { ArrowRight, Check, X } from 'lucide-react';
import { Eyebrow } from './ui/Eyebrow';
import { Reveal } from './ui/Reveal';

interface ApplicationFormState {
  fullName: string;
  email: string;
  specialization: string;
  experience: string;
  portfolioUrl: string;
  availability: string;
  motivation: string;
}

const INITIAL_FORM: ApplicationFormState = {
  fullName: '',
  email: '',
  specialization: '',
  experience: '',
  portfolioUrl: '',
  availability: '',
  motivation: '',
};

const AVAILABILITY_OPTIONS = [
  'Full-time (30–40 hrs/week)',
  'Part-time (15–25 hrs/week)',
  'Project-based / Flexible',
  'Evenings & Weekends',
];

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

function validateUrl(raw: string): boolean {
  try {
    const parsed = new URL(raw.trim());
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

export function FreelancerCollaboration() {
  const [formOpen, setFormOpen] = useState(false);
  const [form, setForm] = useState<ApplicationFormState>(INITIAL_FORM);
  const [fieldErrors, setFieldErrors] = useState<Partial<Record<keyof ApplicationFormState, string>>>({});
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [submittedId, setSubmittedId] = useState<string | null>(null);
  const firstInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (formOpen && !submittedId) {
      const timer = window.setTimeout(() => {
        firstInputRef.current?.focus();
      }, 220);
      return () => window.clearTimeout(timer);
    }
  }, [formOpen, submittedId]);

  useEffect(() => {
    if (!formOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setFormOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [formOpen]);

  const updateField = (key: keyof ApplicationFormState, value: string) => {
    setForm((prev) => ({ ...prev, [key]: value }));
    if (fieldErrors[key]) {
      setFieldErrors((prev) => {
        const next = { ...prev };
        delete next[key];
        return next;
      });
    }
    if (submitError) setSubmitError(null);
  };

  const validateClient = (): boolean => {
    const nextErrors: Partial<Record<keyof ApplicationFormState, string>> = {};
    if (form.fullName.trim().length < 2) {
      nextErrors.fullName = 'Please enter your full name.';
    }
    if (!EMAIL_RE.test(form.email.trim())) {
      nextErrors.email = 'Please enter a valid email address.';
    }
    if (form.specialization.trim().length < 2) {
      nextErrors.specialization = 'Please tell us what you specialize in.';
    }
    if (form.experience.trim().length < 10) {
      nextErrors.experience = 'Please share a brief overview of your experience (at least 10 characters).';
    }
    if (!validateUrl(form.portfolioUrl)) {
      nextErrors.portfolioUrl = 'Please enter a valid https:// or http:// link.';
    }
    if (form.availability.trim().length < 2) {
      nextErrors.availability = 'Please select or specify your availability.';
    }
    if (form.motivation.trim().length < 10) {
      nextErrors.motivation = 'Please tell us why you would like to collaborate (at least 10 characters).';
    }
    setFieldErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submitting) return;
    setSubmitError(null);

    if (!validateClient()) return;

    setSubmitting(true);
    try {
      const response = await fetch('/api/freelancer-apply', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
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

      setSubmittedId(String(payload.applicationId || 'confirmed'));
      setForm(INITIAL_FORM);
    } catch {
      setSubmitError('Network error while submitting your application. Please check your connection and try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const inputBaseClass =
    'w-full rounded-lg bg-[#14171D] border border-white/[0.12] px-4 py-3 text-[14.5px] text-[#F3F2EE] placeholder:text-[#6E7685] transition-colors focus:outline-none focus:border-[#B9A078]/70 focus:ring-1 focus:ring-[#B9A078]/40';

  const labelBaseClass = 'block mb-2 text-[13.5px] font-medium text-[#E6E2D8]';

  return (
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
              <Eyebrow accentColor="#B9A078">COLLABORATE WITH US</Eyebrow>
              <h2
                id="freelancer-collab-heading"
                className="mt-4 mb-0 font-normal text-[#F5F2EB] tracking-[-0.025em]"
                style={{
                  fontFamily: "'Fraunces', serif",
                  fontSize: 'clamp(30px, 3.8vw, 48px)',
                  lineHeight: 1.12,
                }}
              >
                Want to Build Something With Us?
              </h2>
              <p
                className="mt-4 mb-0 text-[15.5px] sm:text-[16.5px] leading-[1.72] text-[#B7BECA] max-w-[640px]"
                style={{ fontFamily: "'Inter', sans-serif" }}
              >
                We&apos;re always interested in connecting with talented freelancers who bring fresh ideas, valuable skills and a passion for building meaningful digital experiences.
              </p>
            </div>

            <div className="lg:col-span-4 flex lg:justify-end">
              <button
                type="button"
                onClick={() => {
                  setSubmittedId(null);
                  setSubmitError(null);
                  setFormOpen((prev) => !prev);
                }}
                aria-expanded={formOpen}
                aria-controls="freelancer-application-panel"
                className="group inline-flex items-center gap-3 px-6 py-3.5 rounded-full bg-[#F6F2E9] hover:bg-white text-[#181715] text-[13.5px] font-medium tracking-[0.015em] transition-colors duration-200 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B9A078]"
                style={{ fontFamily: "'Inter', sans-serif" }}
              >
                <span>{formOpen ? 'Close Application' : 'Work With DuoKarma'}</span>
                <ArrowRight
                  size={15}
                  className={`transition-transform duration-200 ${
                    formOpen ? 'rotate-90' : 'group-hover:translate-x-0.5'
                  }`}
                />
              </button>
            </div>
          </div>
        </Reveal>

        <AnimatePresence initial={false}>
          {formOpen && (
            <motion.div
              id="freelancer-application-panel"
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
              className="overflow-hidden"
            >
              <div className="mt-12 pt-10 border-t border-white/[0.1]">
                <div className="rounded-2xl border border-white/[0.1] bg-[#15171C]/90 p-6 sm:p-8 lg:p-10">
                  <div className="flex items-start justify-between gap-4 pb-6 mb-8 border-b border-white/[0.08]">
                    <div>
                      <div
                        className="text-[11px] uppercase tracking-[0.18em] text-[#B9A078] mb-1.5"
                        style={{ fontFamily: "'IBM Plex Mono', monospace" }}
                      >
                        FREELANCER APPLICATION
                      </div>
                      <p
                        className="m-0 text-[14px] text-[#A2AAB7]"
                        style={{ fontFamily: "'Inter', sans-serif" }}
                      >
                        Share a few details below so our founding team can review your profile.
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setFormOpen(false)}
                      aria-label="Close application form"
                      className="p-2 rounded-full border border-white/[0.12] text-[#A2AAB7] hover:text-[#F5F2EB] hover:border-white/25 transition-colors cursor-pointer"
                    >
                      <X size={16} />
                    </button>
                  </div>

                  {submittedId ? (
                    <div className="py-8 text-center max-w-[520px] mx-auto">
                      <div className="mx-auto mb-5 w-11 h-11 rounded-full border border-[#B9A078]/40 bg-[#B9A078]/15 flex items-center justify-center text-[#DFC8A2]">
                        <Check size={20} />
                      </div>
                      <h3
                        className="m-0 mb-2.5 text-[24px] font-normal text-[#F5F2EB]"
                        style={{ fontFamily: "'Fraunces', serif" }}
                      >
                        Application received
                      </h3>
                      <p
                        className="m-0 mb-6 text-[14.5px] leading-[1.68] text-[#B7BECA]"
                        style={{ fontFamily: "'Inter', sans-serif" }}
                      >
                        Thank you for applying to collaborate with DuoKarma. Your submission has been recorded for review by our team.
                      </p>
                      <div
                        className="inline-block px-3 py-1 rounded-full border border-white/[0.1] bg-white/[0.04] text-[11px] text-[#A2AAB7]"
                        style={{ fontFamily: "'IBM Plex Mono', monospace" }}
                      >
                        REF · {submittedId.slice(0, 8).toUpperCase()}
                      </div>
                    </div>
                  ) : (
                    <form onSubmit={handleSubmit} noValidate className="space-y-6">
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div>
                          <label htmlFor="fl-full-name" className={labelBaseClass}>
                            1. What&apos;s your full name? <span className="text-[#B9A078]">*</span>
                          </label>
                          <input
                            ref={firstInputRef}
                            id="fl-full-name"
                            type="text"
                            required
                            maxLength={120}
                            value={form.fullName}
                            onChange={(e) => updateField('fullName', e.target.value)}
                            placeholder="e.g. Aarav Mehta"
                            className={inputBaseClass}
                          />
                          {fieldErrors.fullName && (
                            <p className="mt-1.5 text-[12.5px] text-[#E5989B]">{fieldErrors.fullName}</p>
                          )}
                        </div>

                        <div>
                          <label htmlFor="fl-email" className={labelBaseClass}>
                            2. What&apos;s your email address? <span className="text-[#B9A078]">*</span>
                          </label>
                          <input
                            id="fl-email"
                            type="email"
                            required
                            maxLength={254}
                            value={form.email}
                            onChange={(e) => updateField('email', e.target.value)}
                            placeholder="you@domain.com"
                            className={inputBaseClass}
                          />
                          {fieldErrors.email && (
                            <p className="mt-1.5 text-[12.5px] text-[#E5989B]">{fieldErrors.email}</p>
                          )}
                        </div>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div>
                          <label htmlFor="fl-specialization" className={labelBaseClass}>
                            3. What do you specialize in? <span className="text-[#B9A078]">*</span>
                          </label>
                          <input
                            id="fl-specialization"
                            type="text"
                            required
                            maxLength={120}
                            value={form.specialization}
                            onChange={(e) => updateField('specialization', e.target.value)}
                            placeholder="e.g. Full-Stack Engineering, UI/UX Design, AI Workflows"
                            className={inputBaseClass}
                          />
                          {fieldErrors.specialization && (
                            <p className="mt-1.5 text-[12.5px] text-[#E5989B]">{fieldErrors.specialization}</p>
                          )}
                        </div>

                        <div>
                          <label htmlFor="fl-portfolio" className={labelBaseClass}>
                            5. Share your portfolio, GitHub or LinkedIn profile. <span className="text-[#B9A078]">*</span>
                          </label>
                          <input
                            id="fl-portfolio"
                            type="url"
                            required
                            maxLength={500}
                            value={form.portfolioUrl}
                            onChange={(e) => updateField('portfolioUrl', e.target.value)}
                            placeholder="https://github.com/username"
                            className={inputBaseClass}
                          />
                          {fieldErrors.portfolioUrl && (
                            <p className="mt-1.5 text-[12.5px] text-[#E5989B]">{fieldErrors.portfolioUrl}</p>
                          )}
                        </div>
                      </div>

                      <div>
                        <label htmlFor="fl-experience" className={labelBaseClass}>
                          4. Tell us briefly about your experience. <span className="text-[#B9A078]">*</span>
                        </label>
                        <textarea
                          id="fl-experience"
                          rows={3}
                          required
                          maxLength={2000}
                          value={form.experience}
                          onChange={(e) => updateField('experience', e.target.value)}
                          placeholder="Projects shipped, core stack, and roles you've owned..."
                          className={inputBaseClass}
                        />
                        {fieldErrors.experience && (
                          <p className="mt-1.5 text-[12.5px] text-[#E5989B]">{fieldErrors.experience}</p>
                        )}
                      </div>

                      <div>
                        <label htmlFor="fl-availability" className={labelBaseClass}>
                          6. What&apos;s your availability? <span className="text-[#B9A078]">*</span>
                        </label>
                        <select
                          id="fl-availability"
                          required
                          value={form.availability}
                          onChange={(e) => updateField('availability', e.target.value)}
                          className={inputBaseClass}
                        >
                          <option value="">Select availability</option>
                          {AVAILABILITY_OPTIONS.map((opt) => (
                            <option key={opt} value={opt}>
                              {opt}
                            </option>
                          ))}
                        </select>
                        {fieldErrors.availability && (
                          <p className="mt-1.5 text-[12.5px] text-[#E5989B]">{fieldErrors.availability}</p>
                        )}
                      </div>

                      <div>
                        <label htmlFor="fl-motivation" className={labelBaseClass}>
                          7. Why would you like to collaborate with DuoKarma? <span className="text-[#B9A078]">*</span>
                        </label>
                        <textarea
                          id="fl-motivation"
                          rows={3}
                          required
                          maxLength={2000}
                          value={form.motivation}
                          onChange={(e) => updateField('motivation', e.target.value)}
                          placeholder="What draws you to our engineering approach or products?"
                          className={inputBaseClass}
                        />
                        {fieldErrors.motivation && (
                          <p className="mt-1.5 text-[12.5px] text-[#E5989B]">{fieldErrors.motivation}</p>
                        )}
                      </div>

                      {submitError && (
                        <div
                          role="alert"
                          className="rounded-lg border border-[#E5989B]/35 bg-[#E5989B]/10 px-4 py-3 text-[13.5px] text-[#F2C6C8]"
                        >
                          {submitError}
                        </div>
                      )}

                      <div className="pt-2 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                        <p
                          className="m-0 text-[12.5px] text-[#8E96A4]"
                          style={{ fontFamily: "'Inter', sans-serif" }}
                        >
                          Your details are kept private and used only to review your collaboration request.
                        </p>
                        <button
                          type="submit"
                          disabled={submitting}
                          className="inline-flex items-center justify-center gap-2.5 px-6 py-3 rounded-full bg-[#F6F2E9] hover:bg-white disabled:opacity-60 text-[#181715] text-[13.5px] font-medium tracking-[0.015em] transition-colors cursor-pointer disabled:cursor-not-allowed"
                        >
                          <span>{submitting ? 'Submitting...' : 'Submit Application'}</span>
                          <ArrowRight size={14} />
                        </button>
                      </div>
                    </form>
                  )}
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </section>
  );
}
