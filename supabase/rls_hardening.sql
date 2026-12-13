-- =============================================================================
-- DuoKarma Business Hub — Comprehensive Least-Privilege RLS Hardening Migration
-- =============================================================================
-- REVIEW BEFORE APPLYING IN SUPABASE SQL EDITOR.
-- Do NOT weaken or bypass RLS. This script:
--   1. Defines a trusted `public.is_duokarma_partner()` function that checks
--      verified JWT `email` or server-controlled `app_metadata.role` (NEVER
--      `user_metadata`).
--   2. Drops ALL existing policies on every application table before creating
--      strict partner-only policies (preventing permissive OR-chaining).
--   3. Covers all 26 application tables, including `insta_reach_leads`,
--      `push_subscriptions`, `client_growth`, `lead_conversion`,
--      `expense_breakdown`, `portfolio_items`, `invoices`, and `team_members`.
--   4. Preserves intentional public `SELECT` on `portfolio_items` and
--      validated public `INSERT` on `website_inquiries`.
--   5. Locks `duokarma-files` storage bucket to private + partner-only access.
-- =============================================================================

-- 1. Trusted Partner Authorization Helper
CREATE OR REPLACE FUNCTION public.is_duokarma_partner()
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = ''
AS $$
  SELECT
    auth.role() = 'authenticated'
    AND (
      lower(coalesce(auth.jwt() ->> 'email', '')) IN (
        'hatimsuttar@gmail.com',
        'moizdhilawala99@gmail.com'
      )
      OR coalesce(auth.jwt() -> 'app_metadata' ->> 'role', '') IN ('admin', 'partner')
    );
$$;

REVOKE ALL ON FUNCTION public.is_duokarma_partner() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.is_duokarma_partner() TO authenticated, anon;

-- 2. Lock down all internal business, CRM, analytics, and dynamic tables
--    to verified DuoKarma partners ONLY.
DO $$
DECLARE
  protected_tables text[] := ARRAY[
    'clients',
    'leads',
    'projects',
    'invoices',
    'tasks',
    'team_members',
    'activities',
    'documents',
    'expenses',
    'financial_metrics',
    'client_growth',
    'lead_conversion',
    'expense_breakdown',
    'lead_files',
    'client_files',
    'security_checklist',
    'notes',
    'ecosystem_apps',
    'dynamic_schemas',
    'dynamic_schema_fields',
    'dynamic_records',
    'insta_reach_leads',
    'push_subscriptions'
  ];
  t text;
  pol record;
BEGIN
  FOREACH t IN ARRAY protected_tables
  LOOP
    IF EXISTS (
      SELECT 1 FROM information_schema.tables
      WHERE table_schema = 'public' AND table_name = t
    ) THEN
      EXECUTE format('ALTER TABLE public.%I ENABLE ROW LEVEL SECURITY;', t);

      -- Drop EVERY existing policy so no legacy USING (true) policy remains OR'd
      FOR pol IN
        SELECT policyname FROM pg_policies
        WHERE schemaname = 'public' AND tablename = t
      LOOP
        EXECUTE format('DROP POLICY IF EXISTS %I ON public.%I;', pol.policyname, t);
      END LOOP;

      EXECUTE format('
        CREATE POLICY "Partner full access"
        ON public.%I
        AS PERMISSIVE
        FOR ALL
        TO authenticated
        USING (public.is_duokarma_partner())
        WITH CHECK (public.is_duokarma_partner());
      ', t);
    END IF;
  END LOOP;
END $$;

-- 3. portfolio_items: public read-only showcase, partner-only mutations
DO $$
DECLARE pol record;
BEGIN
  IF EXISTS (
    SELECT 1 FROM information_schema.tables
    WHERE table_schema = 'public' AND table_name = 'portfolio_items'
  ) THEN
    ALTER TABLE public.portfolio_items ENABLE ROW LEVEL SECURITY;

    FOR pol IN
      SELECT policyname FROM pg_policies
      WHERE schemaname = 'public' AND tablename = 'portfolio_items'
    LOOP
      EXECUTE format('DROP POLICY IF EXISTS %I ON public.portfolio_items;', pol.policyname);
    END LOOP;

    CREATE POLICY "Public portfolio read"
      ON public.portfolio_items
      FOR SELECT
      TO anon, authenticated
      USING (true);

    CREATE POLICY "Partner portfolio write"
      ON public.portfolio_items
      FOR ALL
      TO authenticated
      USING (public.is_duokarma_partner())
      WITH CHECK (public.is_duokarma_partner());
  END IF;
END $$;

-- 4. website_inquiries: validated anonymous lead submission only;
--    only verified DuoKarma partners can read, update, or delete inquiries.
DO $$
DECLARE pol record;
BEGIN
  IF EXISTS (
    SELECT 1 FROM information_schema.tables
    WHERE table_schema = 'public' AND table_name = 'website_inquiries'
  ) THEN
    ALTER TABLE public.website_inquiries ENABLE ROW LEVEL SECURITY;

    FOR pol IN
      SELECT policyname FROM pg_policies
      WHERE schemaname = 'public' AND tablename = 'website_inquiries'
    LOOP
      EXECUTE format('DROP POLICY IF EXISTS %I ON public.website_inquiries;', pol.policyname);
    END LOOP;

    CREATE POLICY "Public inquiry submission only"
      ON public.website_inquiries
      FOR INSERT
      TO anon, authenticated
      WITH CHECK (
        length(trim(coalesce(name, ''))) BETWEEN 1 AND 200
        AND length(trim(coalesce(email, ''))) BETWEEN 3 AND 254
        AND position('@' IN coalesce(email, '')) > 1
        AND length(trim(coalesce(phone, ''))) BETWEEN 3 AND 40
      );

    CREATE POLICY "Partner inquiry management"
      ON public.website_inquiries
      FOR SELECT
      TO authenticated
      USING (public.is_duokarma_partner());

    CREATE POLICY "Partner inquiry update"
      ON public.website_inquiries
      FOR UPDATE
      TO authenticated
      USING (public.is_duokarma_partner())
      WITH CHECK (public.is_duokarma_partner());

    CREATE POLICY "Partner inquiry delete"
      ON public.website_inquiries
      FOR DELETE
      TO authenticated
      USING (public.is_duokarma_partner());
  END IF;
END $$;

-- 5. partner_profiles: purge any legacy cred_* rows; partners can read profiles
--    and only insert/update/delete their own profile row.
DO $$
DECLARE pol record;
BEGIN
  IF EXISTS (
    SELECT 1 FROM information_schema.tables
    WHERE table_schema = 'public' AND table_name = 'partner_profiles'
  ) THEN
    ALTER TABLE public.partner_profiles ENABLE ROW LEVEL SECURITY;
    DELETE FROM public.partner_profiles WHERE id LIKE 'cred_%';

    FOR pol IN
      SELECT policyname FROM pg_policies
      WHERE schemaname = 'public' AND tablename = 'partner_profiles'
    LOOP
      EXECUTE format('DROP POLICY IF EXISTS %I ON public.partner_profiles;', pol.policyname);
    END LOOP;

    CREATE POLICY "Partner read partner profiles"
      ON public.partner_profiles
      FOR SELECT
      TO authenticated
      USING (public.is_duokarma_partner());

    CREATE POLICY "Partners manage own profile only"
      ON public.partner_profiles
      FOR ALL
      TO authenticated
      USING (
        public.is_duokarma_partner()
        AND lower(email) = lower(coalesce(auth.jwt() ->> 'email', ''))
      )
      WITH CHECK (
        public.is_duokarma_partner()
        AND lower(email) = lower(coalesce(auth.jwt() ->> 'email', ''))
      );
  END IF;
END $$;

-- 6. Supabase Storage: private bucket + partner-only object access
UPDATE storage.buckets SET public = false WHERE id = 'duokarma-files';

DROP POLICY IF EXISTS "Public access to duokarma-files" ON storage.objects;
DROP POLICY IF EXISTS "Allow uploads to duokarma-files" ON storage.objects;
DROP POLICY IF EXISTS "Allow updates to duokarma-files" ON storage.objects;
DROP POLICY IF EXISTS "Allow deletes from duokarma-files" ON storage.objects;
DROP POLICY IF EXISTS "Authenticated storage access" ON storage.objects;
DROP POLICY IF EXISTS "Partner-only storage access" ON storage.objects;

CREATE POLICY "Partner-only storage access"
  ON storage.objects
  FOR ALL
  TO authenticated
  USING (bucket_id = 'duokarma-files' AND public.is_duokarma_partner())
  WITH CHECK (bucket_id = 'duokarma-files' AND public.is_duokarma_partner());
