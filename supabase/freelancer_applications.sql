-- =============================================================================
-- DuoKarma — Freelancer Applications Schema & Private Storage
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
  status TEXT NOT NULL DEFAULT 'New' CHECK (
    status IN ('New', 'Reviewing', 'Shortlisted', 'Rejected', 'Accepted')
  ),
  internal_notes TEXT NOT NULL DEFAULT '',
  submitted_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_freelancer_applications_submitted_at
  ON public.freelancer_applications (submitted_at DESC);

CREATE INDEX IF NOT EXISTS idx_freelancer_applications_status
  ON public.freelancer_applications (status);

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
