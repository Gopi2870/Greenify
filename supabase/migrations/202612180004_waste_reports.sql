-- PR 021: Waste reports schema and RLS policies
DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'report_status') THEN
    CREATE TYPE public.report_status AS ENUM (
      'submitted',
      'under_review',
      'approved',
      'rejected',
      'assigned',
      'in_progress',
      'cleaned',
      'verified',
      'cancelled'
    );
  END IF;
END
$$;

CREATE TABLE IF NOT EXISTS public.waste_reports (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  reporter_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  title text NOT NULL,
  description text NOT NULL,
  category text NOT NULL,
  address text NOT NULL,
  latitude double precision,
  longitude double precision,
  photo_urls text[] NOT NULL DEFAULT '{}',
  status public.report_status NOT NULL DEFAULT 'submitted',
  priority text NOT NULL DEFAULT 'medium',
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.waste_reports ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Citizens can insert own reports"
  ON public.waste_reports
  FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = reporter_id);

CREATE POLICY "Citizens can view own reports"
  ON public.waste_reports
  FOR SELECT
  TO authenticated
  USING (
    auth.uid() = reporter_id
    OR public.has_role(auth.uid(), 'mediator')
    OR public.has_role(auth.uid(), 'worker')
    OR public.has_role(auth.uid(), 'admin')
  );
