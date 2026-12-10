-- =============================================================================
-- DuoKarma Business Hub — Hardened Least-Privilege RLS Policies
-- Replaces legacy USING (true) public policies with strict authenticated-only
-- access controls and removes anonymous write/delete access on storage.
-- =============================================================================

-- 1. Lock down all internal business tables to authenticated users ONLY
DO $$
DECLARE
  protected_tables text[] := ARRAY[
    'clients', 'leads', 'projects', 'tasks', 'expenses', 'documents',
    'financial_metrics', 'lead_files', 'client_files', 'security_checklist',
    'notes', 'ecosystem_apps', 'activities',
    'dynamic_schemas', 'dynamic_schema_fields', 'dynamic_records'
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
      FOR pol IN
        SELECT policyname FROM pg_policies
        WHERE schemaname = 'public' AND tablename = t
      LOOP
        EXECUTE format('DROP POLICY IF EXISTS %I ON public.%I;', pol.policyname, t);
      END LOOP;

      EXECUTE format('
        CREATE POLICY "Authenticated full access"
        ON public.%I
        AS PERMISSIVE
        FOR ALL
        TO authenticated
        USING (auth.role() = ''authenticated'')
        WITH CHECK (auth.role() = ''authenticated'');
      ', t);
    END IF;
  END LOOP;
END $$;

-- 2. website_inquiries: anonymous visitors may submit enquiries (INSERT),
--    but ONLY authenticated partners can read, update, or delete them.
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
      WITH CHECK (true);

    CREATE POLICY "Authenticated inquiry management"
      ON public.website_inquiries
      FOR SELECT
      TO authenticated
      USING (auth.role() = 'authenticated');

    CREATE POLICY "Authenticated inquiry update"
      ON public.website_inquiries
      FOR UPDATE
      TO authenticated
      USING (auth.role() = 'authenticated')
      WITH CHECK (auth.role() = 'authenticated');

    CREATE POLICY "Authenticated inquiry delete"
      ON public.website_inquiries
      FOR DELETE
      TO authenticated
      USING (auth.role() = 'authenticated');
  END IF;
END $$;

-- 3. partner_profiles: purge legacy cred_* plaintext rows and restrict writes
--    strictly to the owning authenticated user; never readable by anon.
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

    CREATE POLICY "Authenticated read partner profiles"
      ON public.partner_profiles
      FOR SELECT
      TO authenticated
      USING (auth.role() = 'authenticated');

    CREATE POLICY "Partners update own profile only"
      ON public.partner_profiles
      FOR ALL
      TO authenticated
      USING (lower(email) = lower(auth.jwt() ->> 'email'))
      WITH CHECK (lower(email) = lower(auth.jwt() ->> 'email'));
  END IF;
END $$;

-- 4. Supabase Storage: remove public write/update/delete on duokarma-files
UPDATE storage.buckets SET public = false WHERE id = 'duokarma-files';

DROP POLICY IF EXISTS "Public access to duokarma-files" ON storage.objects;
DROP POLICY IF EXISTS "Allow uploads to duokarma-files" ON storage.objects;
DROP POLICY IF EXISTS "Allow updates to duokarma-files" ON storage.objects;
DROP POLICY IF EXISTS "Allow deletes from duokarma-files" ON storage.objects;
DROP POLICY IF EXISTS "Authenticated storage access" ON storage.objects;

CREATE POLICY "Authenticated storage access"
  ON storage.objects
  FOR ALL
  TO authenticated
  USING (bucket_id = 'duokarma-files' AND auth.role() = 'authenticated')
  WITH CHECK (bucket_id = 'duokarma-files' AND auth.role() = 'authenticated');
