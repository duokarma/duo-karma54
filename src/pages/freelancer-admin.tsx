import React, { useState, useCallback } from 'react';
import { Download, Lock, RefreshCw, Search, ShieldCheck } from 'lucide-react';
import { useSeoMeta } from '@/lib/seo';

type ApplicationStatus = 'New' | 'Reviewing' | 'Shortlisted' | 'Rejected' | 'Accepted';

interface FreelancerApplication {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string | null;
  location: string;
  linkedinUrl: string | null;
  interests: string[];
  otherSpecialization: string | null;
  experienceLevel: string;
  primarySkills: string;
  introduction: string;
  portfolioUrl: string | null;
  githubUrl: string | null;
  preferredEngagement: string;
  cvKey: string | null;
  cvFilename: string | null;
  cvSizeBytes: number | null;
  status: ApplicationStatus;
  internalNotes: string;
  whatsappStatus?: 'pending' | 'sending' | 'sent' | 'failed' | 'permanent_failed' | 'unconfigured';
  whatsappMessageId?: string | null;
  whatsappError?: string | null;
  whatsappAttempts?: number;
  whatsappNextRetryAt?: string | null;
  submittedAt: string;
  updatedAt: string;
}

const STATUS_OPTIONS: ApplicationStatus[] = [
  'New',
  'Reviewing',
  'Shortlisted',
  'Rejected',
  'Accepted',
];

const SPECIALIZATIONS = [
  'All',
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
];

function isSafeHttpUrl(url: string | null | undefined): boolean {
  if (!url) return false;
  try {
    const parsed = new URL(url);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

export function FreelancerAdminPage() {
  useSeoMeta({
    title: 'Freelancer Applications | DuoKarma Admin',
    description: 'Private administrator review portal for DuoKarma freelancer applications.',
    robots: 'noindex, nofollow',
  });

  const [token, setToken] = useState('');
  const [authenticated, setAuthenticated] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const [applications, setApplications] = useState<FreelancerApplication[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [specFilter, setSpecFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');

  const [notesDraft, setNotesDraft] = useState('');
  const [statusDraft, setStatusDraft] = useState<ApplicationStatus>('New');
  const [saving, setSaving] = useState(false);
  const [saveMessage, setSaveMessage] = useState<string | null>(null);
  const [retryingWa, setRetryingWa] = useState(false);
  const [waFeedback, setWaFeedback] = useState<string | null>(null);

  const fetchApplications = useCallback(
    async (bearer: string, spec = specFilter, st = statusFilter) => {
      setLoading(true);
      setAuthError(null);
      try {
        const params = new URLSearchParams();
        if (spec && spec !== 'All') params.set('specialization', spec);
        if (st && st !== 'All') params.set('status', st);

        const res = await fetch(`/api/freelancer-admin?${params.toString()}`, {
          headers: { Authorization: `Bearer ${bearer}` },
        });
        const data = await res.json().catch(() => ({}));
        if (!res.ok) {
          setAuthenticated(false);
          if (res.status === 401 || res.status === 403) {
            setToken('');
          }
          setAuthError(data?.error || 'Authentication failed.');
          return;
        }
        const list: FreelancerApplication[] = Array.isArray(data.applications)
          ? data.applications
          : [];
        setApplications(list);
        setAuthenticated(true);
        if (list.length > 0 && (!selectedId || !list.some((a) => a.id === selectedId))) {
          setSelectedId(list[0].id);
          setStatusDraft(list[0].status);
          setNotesDraft(list[0].internalNotes || '');
        }
      } catch {
        setAuthError('Unable to reach server.');
      } finally {
        setLoading(false);
      }
    },
    [specFilter, statusFilter, selectedId]
  );

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token.trim()) {
      setAuthError('Administrator token is required.');
      return;
    }
    await fetchApplications(token.trim());
  };

  const selected = applications.find((a) => a.id === selectedId) || null;

  const visibleApps = applications.filter((a) => {
    if (!searchQuery.trim()) return true;
    const q = searchQuery.trim().toLowerCase();
    return (
      `${a.firstName} ${a.lastName}`.toLowerCase().includes(q) ||
      a.email.toLowerCase().includes(q) ||
      a.primarySkills.toLowerCase().includes(q) ||
      a.location.toLowerCase().includes(q)
    );
  });

  const handleSelect = (app: FreelancerApplication) => {
    setSelectedId(app.id);
    setStatusDraft(app.status);
    setNotesDraft(app.internalNotes || '');
    setSaveMessage(null);
    setWaFeedback(null);
  };

  const handleRetryWhatsApp = async (app: FreelancerApplication) => {
    if (retryingWa) return;
    setRetryingWa(true);
    setWaFeedback(null);
    try {
      const res = await fetch('/api/freelancer-admin', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${token.trim()}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ action: 'retry-whatsapp', id: app.id }),
      });
      const data = await res.json().catch(() => ({}));
      if (data?.application) {
        setApplications((prev) =>
          prev.map((a) => (a.id === app.id ? data.application : a))
        );
      }
      if (res.ok && data?.success) {
        setWaFeedback('WhatsApp notification delivered.');
      } else {
        setWaFeedback(data?.error || 'WhatsApp retry failed.');
      }
    } catch {
      setWaFeedback('Network error while retrying WhatsApp notification.');
    } finally {
      setRetryingWa(false);
    }
  };

  const handleSaveReview = async () => {
    if (!selected || saving) return;
    setSaving(true);
    setSaveMessage(null);
    try {
      const res = await fetch('/api/freelancer-admin', {
        method: 'PATCH',
        headers: {
          Authorization: `Bearer ${token.trim()}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          id: selected.id,
          status: statusDraft,
          internalNotes: notesDraft,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data?.application) {
        setSaveMessage(data?.error || 'Failed to update application.');
        return;
      }
      setApplications((prev) =>
        prev.map((a) => (a.id === selected.id ? data.application : a))
      );
      setSaveMessage('Saved.');
    } catch {
      setSaveMessage('Network error while saving.');
    } finally {
      setSaving(false);
    }
  };

  const handleDownloadCv = async (app: FreelancerApplication) => {
    try {
      const res = await fetch(
        `/api/freelancer-admin?action=download-cv&id=${encodeURIComponent(app.id)}`,
        {
          headers: { Authorization: `Bearer ${token.trim()}` },
        }
      );
      if (!res.ok) return;
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = app.cvFilename || 'resume.pdf';
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
    } catch {
      // ignore
    }
  };

  if (!authenticated) {
    return (
      <main className="min-h-screen bg-[#111318] text-[#F5F2EB] flex items-center justify-center px-4 py-16">
        <form
          onSubmit={handleLogin}
          className="w-full max-w-[420px] rounded-xl border border-white/[0.12] bg-[#161920] p-7 space-y-5"
        >
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full border border-[#B9A078]/40 bg-[#B9A078]/15 flex items-center justify-center text-[#DFC8A2]">
              <Lock size={18} />
            </div>
            <div>
              <div
                className="text-[10.5px] uppercase tracking-[0.2em] text-[#B9A078]"
                style={{ fontFamily: "'IBM Plex Mono', monospace" }}
              >
                DUOKARMA ADMIN
              </div>
              <h1
                className="m-0 text-[20px] font-normal text-[#F5F2EB]"
                style={{ fontFamily: "'Fraunces', serif" }}
              >
                Freelancer Applications
              </h1>
            </div>
          </div>

          <div>
            <label
              htmlFor="admin-token"
              className="block mb-2 text-[13px] text-[#C2C9D6]"
            >
              Administrator Access Token
            </label>
            <input
              id="admin-token"
              type="password"
              autoComplete="off"
              spellCheck={false}
              value={token}
              onChange={(e) => setToken(e.target.value)}
              placeholder="Enter administrator token"
              className="w-full rounded-md bg-[#111318] border border-white/[0.14] px-3.5 py-2.5 text-[14px] text-[#F5F2EB] focus:outline-none focus:border-[#B9A078]"
            />
          </div>

          {authError && (
            <p className="m-0 text-[13px] text-[#E5989B]" role="alert">
              {authError}
            </p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full py-2.5 rounded-full bg-[#F6F2E9] hover:bg-white text-[#181715] text-[13.5px] font-medium transition-colors cursor-pointer disabled:opacity-60"
          >
            {loading ? 'Verifying...' : 'Unlock Review Portal'}
          </button>
        </form>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#111318] text-[#F5F2EB] px-[4%] py-10">
      <div className="max-w-[1320px] mx-auto space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4 pb-5 border-b border-white/[0.1]">
          <div>
            <div
              className="inline-flex items-center gap-2 text-[10.5px] uppercase tracking-[0.2em] text-[#B9A078]"
              style={{ fontFamily: "'IBM Plex Mono', monospace" }}
            >
              <ShieldCheck size={14} />
              <span>ADMIN REVIEW PORTAL</span>
            </div>
            <h1
              className="mt-1 mb-0 text-[28px] font-normal text-[#F5F2EB]"
              style={{ fontFamily: "'Fraunces', serif" }}
            >
              Freelancer Applications ({visibleApps.length})
            </h1>
          </div>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => fetchApplications(token.trim(), specFilter, statusFilter)}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-full border border-white/[0.14] text-[13px] text-[#E6E2D8] hover:border-white/30 transition-colors cursor-pointer"
            >
              <RefreshCw size={14} className={loading ? 'animate-spin' : ''} />
              <span>Refresh</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setAuthenticated(false);
                setToken('');
                setApplications([]);
                setSelectedId(null);
              }}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-full border border-white/[0.14] text-[13px] text-[#C2C9D6] hover:border-[#E5989B]/60 hover:text-[#E5989B] transition-colors cursor-pointer"
            >
              <Lock size={14} />
              <span>Lock</span>
            </button>
          </div>
        </div>

        {/* Filters */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div className="relative">
            <Search size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#6E7685]" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search name, email, skills, location..."
              className="w-full rounded-md bg-[#161920] border border-white/[0.12] pl-9 pr-3.5 py-2.5 text-[13.5px] text-[#F5F2EB] focus:outline-none focus:border-[#B9A078]"
            />
          </div>

          <select
            value={specFilter}
            onChange={(e) => {
              const next = e.target.value;
              setSpecFilter(next);
              fetchApplications(token.trim(), next, statusFilter);
            }}
            className="rounded-md bg-[#161920] border border-white/[0.12] px-3.5 py-2.5 text-[13.5px] text-[#F5F2EB] focus:outline-none focus:border-[#B9A078]"
          >
            {SPECIALIZATIONS.map((sp) => (
              <option key={sp} value={sp}>
                {sp === 'All' ? 'All Specializations' : sp}
              </option>
            ))}
          </select>

          <select
            value={statusFilter}
            onChange={(e) => {
              const next = e.target.value;
              setStatusFilter(next);
              fetchApplications(token.trim(), specFilter, next);
            }}
            className="rounded-md bg-[#161920] border border-white/[0.12] px-3.5 py-2.5 text-[13.5px] text-[#F5F2EB] focus:outline-none focus:border-[#B9A078]"
          >
            <option value="All">All Statuses</option>
            {STATUS_OPTIONS.map((st) => (
              <option key={st} value={st}>
                {st}
              </option>
            ))}
          </select>
        </div>

        {/* Master-Detail View */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-5 space-y-2.5">
            {visibleApps.length === 0 ? (
              <div className="rounded-xl border border-white/[0.1] bg-[#161920] p-8 text-center text-[14px] text-[#8E96A4]">
                No applications match the current filters.
              </div>
            ) : (
              visibleApps.map((app) => {
                const isSelected = selected?.id === app.id;
                return (
                  <button
                    key={app.id}
                    type="button"
                    onClick={() => handleSelect(app)}
                    className={`w-full text-left rounded-xl border p-4 transition-colors cursor-pointer ${
                      isSelected
                        ? 'border-[#B9A078]/65 bg-[#1B1E26]'
                        : 'border-white/[0.1] bg-[#161920] hover:border-white/25'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <div className="text-[15px] font-medium text-[#F5F2EB]">
                          {app.firstName} {app.lastName}
                        </div>
                        <div className="text-[12.5px] text-[#9AA3B2] mt-0.5">
                          {app.location} · {app.experienceLevel}
                        </div>
                      </div>
                      <span
                        className="px-2.5 py-0.5 rounded-full border border-white/[0.14] bg-white/[0.04] text-[10.5px] text-[#DFC8A2]"
                        style={{ fontFamily: "'IBM Plex Mono', monospace" }}
                      >
                        {app.status}
                      </span>
                    </div>
                    <div className="mt-2.5 flex items-center justify-between gap-2 text-[11.5px]">
                      <span className="text-[#B7BECA] truncate">{app.interests.join(' · ')}</span>
                      <span
                        className="shrink-0 text-[10px] uppercase tracking-[0.12em] text-[#8E96A4]"
                        style={{ fontFamily: "'IBM Plex Mono', monospace" }}
                      >
                        WA: {app.whatsappStatus || 'pending'}
                      </span>
                    </div>
                  </button>
                );
              })
            )}
          </div>

          <div className="lg:col-span-7">
            {selected ? (
              <div className="rounded-xl border border-white/[0.12] bg-[#161920] p-6 sm:p-7 space-y-6">
                <div className="flex flex-wrap items-start justify-between gap-4 pb-5 border-b border-white/[0.08]">
                  <div>
                    <h2
                      className="m-0 text-[24px] font-normal text-[#F5F2EB]"
                      style={{ fontFamily: "'Fraunces', serif" }}
                    >
                      {selected.firstName} {selected.lastName}
                    </h2>
                    <div className="mt-1 text-[13.5px] text-[#A2AAB7]">
                      {selected.email}
                      {selected.phone ? ` · ${selected.phone}` : ''} · {selected.location}
                    </div>
                    <div
                      className="mt-1.5 text-[11px] text-[#6E7685]"
                      style={{ fontFamily: "'IBM Plex Mono', monospace" }}
                    >
                      SUBMITTED {new Date(selected.submittedAt).toLocaleString()} · ID {selected.id}
                    </div>
                  </div>

                  {selected.cvKey && selected.cvFilename && (
                    <button
                      type="button"
                      onClick={() => handleDownloadCv(selected)}
                      className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[#F6F2E9] hover:bg-white text-[#181715] text-[12.5px] font-medium transition-colors cursor-pointer"
                    >
                      <Download size={14} />
                      <span>Download CV</span>
                    </button>
                  )}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-[13.5px]">
                  <div>
                    <div className="text-[#7D8696] text-[12px] mb-1">Areas of Interest</div>
                    <div className="text-[#F5F2EB]">
                      {selected.interests.join(', ')}
                      {selected.otherSpecialization ? ` (${selected.otherSpecialization})` : ''}
                    </div>
                  </div>
                  <div>
                    <div className="text-[#7D8696] text-[12px] mb-1">Experience &amp; Engagement</div>
                    <div className="text-[#F5F2EB]">
                      {selected.experienceLevel} · {selected.preferredEngagement}
                    </div>
                  </div>
                </div>

                <div className="text-[13.5px]">
                  <div className="text-[#7D8696] text-[12px] mb-1">Primary Skills</div>
                  <div className="text-[#F5F2EB]">{selected.primarySkills}</div>
                </div>

                <div className="text-[13.5px]">
                  <div className="text-[#7D8696] text-[12px] mb-1">Professional Introduction</div>
                  <p className="m-0 text-[#D3D8D4] leading-[1.68] whitespace-pre-wrap">
                    {selected.introduction}
                  </p>
                </div>

                <div className="flex flex-wrap gap-3 text-[12.5px]">
                  {isSafeHttpUrl(selected.linkedinUrl) && (
                    <a
                      href={selected.linkedinUrl!}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="px-3 py-1.5 rounded-md border border-white/[0.14] text-[#DFC8A2] hover:border-[#B9A078]"
                    >
                      LinkedIn Profile
                    </a>
                  )}
                  {isSafeHttpUrl(selected.portfolioUrl) && (
                    <a
                      href={selected.portfolioUrl!}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="px-3 py-1.5 rounded-md border border-white/[0.14] text-[#DFC8A2] hover:border-[#B9A078]"
                    >
                      Portfolio Website
                    </a>
                  )}
                  {isSafeHttpUrl(selected.githubUrl) && (
                    <a
                      href={selected.githubUrl!}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="px-3 py-1.5 rounded-md border border-white/[0.14] text-[#DFC8A2] hover:border-[#B9A078]"
                    >
                      GitHub Profile
                    </a>
                  )}
                </div>

                {/* WhatsApp Delivery Status & Manual Retry */}
                <div className="rounded-lg border border-white/[0.08] bg-[#121419] p-4 flex flex-wrap items-center justify-between gap-4">
                  <div className="space-y-1 text-[12.5px]">
                    <div className="flex items-center gap-2.5">
                      <span
                        className="text-[10.5px] uppercase tracking-[0.16em] text-[#B9A078]"
                        style={{ fontFamily: "'IBM Plex Mono', monospace" }}
                      >
                        WHATSAPP NOTIFICATION
                      </span>
                      <span
                        className="px-2 py-0.5 rounded-full border border-white/[0.12] bg-white/[0.04] text-[10.5px] text-[#F5F2EB]"
                        style={{ fontFamily: "'IBM Plex Mono', monospace" }}
                      >
                        {selected.whatsappStatus || 'pending'} · {selected.whatsappAttempts ?? 0} attempt(s)
                      </span>
                    </div>
                    {selected.whatsappError && (
                      <div className="text-[#E5989B] text-[12px]">{selected.whatsappError}</div>
                    )}
                    {waFeedback && (
                      <div className="text-[#DFC8A2] text-[12px]">{waFeedback}</div>
                    )}
                  </div>

                  {selected.whatsappStatus !== 'sent' && (
                    <button
                      type="button"
                      disabled={retryingWa || selected.whatsappStatus === 'sending'}
                      onClick={() => handleRetryWhatsApp(selected)}
                      className="px-4 py-2 rounded-full border border-[#B9A078]/50 text-[12px] text-[#DFC8A2] hover:bg-[#B9A078]/15 transition-colors cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      {retryingWa ? 'Retrying...' : 'Retry WhatsApp'}
                    </button>
                  )}
                </div>

                {/* Status & Internal Notes */}
                <div className="pt-5 border-t border-white/[0.08] space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-end">
                    <div>
                      <label htmlFor="admin-status" className="block mb-1.5 text-[12.5px] text-[#C2C9D6]">
                        Application Status
                      </label>
                      <select
                        id="admin-status"
                        value={statusDraft}
                        onChange={(e) => setStatusDraft(e.target.value as ApplicationStatus)}
                        className="w-full rounded-md bg-[#111318] border border-white/[0.14] px-3.5 py-2.5 text-[13.5px] text-[#F5F2EB] focus:outline-none focus:border-[#B9A078]"
                      >
                        {STATUS_OPTIONS.map((st) => (
                          <option key={st} value={st}>
                            {st}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className="flex items-center gap-3">
                      <button
                        type="button"
                        disabled={saving}
                        onClick={handleSaveReview}
                        className="px-5 py-2.5 rounded-full bg-[#F6F2E9] hover:bg-white text-[#181715] text-[13px] font-medium transition-colors cursor-pointer disabled:opacity-60"
                      >
                        {saving ? 'Saving...' : 'Save Review'}
                      </button>
                      {saveMessage && (
                        <span className="text-[12.5px] text-[#DFC8A2]">{saveMessage}</span>
                      )}
                    </div>
                  </div>

                  <div>
                    <label htmlFor="admin-notes" className="block mb-1.5 text-[12.5px] text-[#C2C9D6]">
                      Internal Notes
                    </label>
                    <textarea
                      id="admin-notes"
                      rows={3}
                      value={notesDraft}
                      onChange={(e) => setNotesDraft(e.target.value)}
                      placeholder="Interview notes, fit assessment, rate expectations..."
                      className="w-full rounded-md bg-[#111318] border border-white/[0.14] px-3.5 py-2.5 text-[13.5px] text-[#F5F2EB] focus:outline-none focus:border-[#B9A078]"
                    />
                  </div>
                </div>
              </div>
            ) : (
              <div className="rounded-xl border border-white/[0.1] bg-[#161920] p-10 text-center text-[14px] text-[#8E96A4]">
                Select an application to inspect details.
              </div>
            )}
          </div>
        </div>
      </div>
    </main>
  );
}
