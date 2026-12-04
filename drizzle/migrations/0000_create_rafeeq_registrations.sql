-- 1. Enable UUID generation if not already enabled
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- 2. Create the full 15-field rafeeq_registrations table
CREATE TABLE IF NOT EXISTS public.rafeeq_registrations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  full_name TEXT NOT NULL,
  email TEXT,
  dob DATE,
  phone TEXT NOT NULL,
  whatsapp_phone TEXT,
  state TEXT NOT NULL,
  city TEXT NOT NULL,
  pincode TEXT,
  area_name TEXT,
  street_name TEXT,
  nearest_mosque TEXT,
  is_existing_juh_member BOOLEAN NOT NULL DEFAULT FALSE,
  profession TEXT,
  qualification TEXT,
  willing_to_contribute BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 3. Ensure all columns exist if migrating from an older version of the table
ALTER TABLE public.rafeeq_registrations
  ADD COLUMN IF NOT EXISTS email TEXT,
  ADD COLUMN IF NOT EXISTS dob DATE,
  ADD COLUMN IF NOT EXISTS whatsapp_phone TEXT,
  ADD COLUMN IF NOT EXISTS pincode TEXT,
  ADD COLUMN IF NOT EXISTS area_name TEXT,
  ADD COLUMN IF NOT EXISTS street_name TEXT,
  ADD COLUMN IF NOT EXISTS nearest_mosque TEXT,
  ADD COLUMN IF NOT EXISTS is_existing_juh_member BOOLEAN NOT NULL DEFAULT FALSE,
  ADD COLUMN IF NOT EXISTS profession TEXT,
  ADD COLUMN IF NOT EXISTS qualification TEXT,
  ADD COLUMN IF NOT EXISTS willing_to_contribute BOOLEAN NOT NULL DEFAULT TRUE;

-- 4. Enable Row Level Security (RLS)
ALTER TABLE public.rafeeq_registrations ENABLE ROW LEVEL SECURITY;

-- 5. Allow anyone on the public landing page to submit a registration
DROP POLICY IF EXISTS "Allow public volunteer registration insert" ON public.rafeeq_registrations;
CREATE POLICY "Allow public volunteer registration insert"
  ON public.rafeeq_registrations
  FOR INSERT
  TO anon, authenticated
  WITH CHECK (true);

-- 6. Allow authenticated members to view registrations (when login is re-enabled)
DROP POLICY IF EXISTS "Allow authenticated read registrations" ON public.rafeeq_registrations;
CREATE POLICY "Allow authenticated read registrations"
  ON public.rafeeq_registrations
  FOR SELECT
  TO authenticated
  USING (true);