ALTER TABLE public.rafeeq_registrations
  ADD COLUMN IF NOT EXISTS dob DATE,
  ADD COLUMN IF NOT EXISTS whatsapp_phone TEXT,
  ADD COLUMN IF NOT EXISTS pincode TEXT,
  ADD COLUMN IF NOT EXISTS area_name TEXT,
  ADD COLUMN IF NOT EXISTS street_name TEXT,
  ADD COLUMN IF NOT EXISTS nearest_mosque TEXT,
  ADD COLUMN IF NOT EXISTS is_existing_juh_member BOOLEAN NOT NULL DEFAULT false,
  ADD COLUMN IF NOT EXISTS profession TEXT,
  ADD COLUMN IF NOT EXISTS qualification TEXT,
  ADD COLUMN IF NOT EXISTS willing_to_contribute BOOLEAN NOT NULL DEFAULT true;

ALTER TABLE public.rafeeq_registrations
  ALTER COLUMN service_area DROP NOT NULL;

GRANT SELECT ON public.rafeeq_registrations TO authenticated;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies
    WHERE schemaname = 'public'
      AND tablename = 'rafeeq_registrations'
      AND policyname = 'Authenticated members can view registrations'
  ) THEN
    CREATE POLICY "Authenticated members can view registrations"
    ON public.rafeeq_registrations
    FOR SELECT
    TO authenticated
    USING (true);
  END IF;
END $$;