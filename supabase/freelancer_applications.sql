-- =============================================================================
-- DuoKarma — Freelancer Applications Schema & Private Storage
-- Safe to run on fresh OR existing installations (preserves all records).
-- =============================================================================

CREATE TABLE IF NOT EXISTS public.freelancer_applications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  first_name TEXT NOT NULL,
  last_name TEXT NOT NULL,
  email TEXT NOT NULL,
  phone TEXT,
  location TEXT NOT NULL,
  linkedin_url TEXT,
  interests TEXT[] NOT NULL DEFAULT '{}',
  other_specialization TEXT,
  experience_level TEXT NOT NULL,
  primary_skills TEXT NOT NULL,
  introduction TEXT NOT NULL,
  portfolio_url TEXT,
  github_url TEXT,
  preferred_engagement TEXT NOT NULL,
  cv_key TEXT,
  cv_filename TEXT,
  cv_size_bytes INTEGER,
  consent_accepted BOOLEAN NOT NULL DEFAULT false,
  status TEXT NOT NULL DEFAULT 'New',
  internal_notes TEXT NOT NULL DEFAULT '',
  whatsapp_status TEXT NOT NULL DEFAULT 'pending',
  whatsapp_message_id TEXT,
  whatsapp_error TEXT,
  whatsapp_notified_at TIMESTAMPTZ,
  whatsapp_attempts INTEGER NOT NULL DEFAULT 0,
  whatsapp_next_retry_at TIMESTAMPTZ,
  whatsapp_lock_until TIMESTAMPTZ,
  whatsapp_lock_owner TEXT,
  idempotency_key TEXT,
  submitted_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Safe additive columns for existing installations
ALTER TABLE public.freelancer_applications
  ADD COLUMN IF NOT EXISTS whatsapp_status TEXT NOT NULL DEFAULT 'pending',
  ADD COLUMN IF NOT EXISTS whatsapp_message_id TEXT,
  ADD COLUMN IF NOT EXISTS whatsapp_error TEXT,
  ADD COLUMN IF NOT EXISTS whatsapp_notified_at TIMESTAMPTZ,
  ADD COLUMN IF NOT EXISTS whatsapp_attempts INTEGER NOT NULL DEFAULT 0,
  ADD COLUMN IF NOT EXISTS whatsapp_next_retry_at TIMESTAMPTZ,
  ADD COLUMN IF NOT EXISTS whatsapp_lock_until TIMESTAMPTZ,
  ADD COLUMN IF NOT EXISTS whatsapp_lock_owner TEXT,
  ADD COLUMN IF NOT EXISTS idempotency_key TEXT;

-- Refresh status constraints safely
ALTER TABLE public.freelancer_applications
  DROP CONSTRAINT IF EXISTS freelancer_applications_status_check;
ALTER TABLE public.freelancer_applications
  ADD CONSTRAINT freelancer_applications_status_check
  CHECK (status IN ('New', 'Reviewing', 'Shortlisted', 'Rejected', 'Accepted'));

ALTER TABLE public.freelancer_applications
  DROP CONSTRAINT IF EXISTS freelancer_applications_whatsapp_status_check;
ALTER TABLE public.freelancer_applications
  ADD CONSTRAINT freelancer_applications_whatsapp_status_check
  CHECK (whatsapp_status IN ('pending', 'sending', 'sent', 'failed', 'permanent_failed', 'unconfigured'));

CREATE INDEX IF NOT EXISTS idx_freelancer_applications_submitted_at
  ON public.freelancer_applications (submitted_at DESC);

CREATE INDEX IF NOT EXISTS idx_freelancer_applications_status
  ON public.freelancer_applications (status);

CREATE INDEX IF NOT EXISTS idx_freelancer_applications_wa_retry
  ON public.freelancer_applications (whatsapp_status, whatsapp_next_retry_at)
  WHERE whatsapp_status IN ('pending', 'failed');

CREATE UNIQUE INDEX IF NOT EXISTS idx_freelancer_applications_idempotency
  ON public.freelancer_applications (idempotency_key)
  WHERE idempotency_key IS NOT NULL;

-- Lock down table: no anonymous or public client access (server service_role only)
ALTER TABLE public.freelancer_applications ENABLE ROW LEVEL SECURITY;

DO $$
DECLARE pol record;
BEGIN
  FOR pol IN
    SELECT policyname FROM pg_policies
    WHERE schemaname = 'public' AND tablename = 'freelancer_applications'
  LOOP
    EXECUTE format('DROP POLICY IF EXISTS %I ON public.freelancer_applications;', pol.policyname);
  END LOOP;
END $$;

-- Private storage bucket for uploaded CVs (never public)
INSERT INTO storage.buckets (id, name, public)
VALUES ('freelancer-cvs', 'freelancer-cvs', false)
ON CONFLICT (id) DO UPDATE SET public = false;
