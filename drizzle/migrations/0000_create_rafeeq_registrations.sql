CREATE TABLE public.rafeeq_registrations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  full_name TEXT NOT NULL,
  phone TEXT NOT NULL,
  email TEXT,
  city TEXT NOT NULL,
  state TEXT NOT NULL,
  service_area TEXT NOT NULL,
  notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

GRANT ALL ON public.rafeeq_registrations TO service_role;

ALTER TABLE public.rafeeq_registrations ENABLE ROW LEVEL SECURITY;