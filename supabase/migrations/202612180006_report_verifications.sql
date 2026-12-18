-- PR 035: Report verification notes and rejection reasons
CREATE TABLE IF NOT EXISTS public.report_verifications (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  report_id uuid NOT NULL REFERENCES public.waste_reports(id) ON DELETE CASCADE,
  mediator_id uuid NOT NULL REFERENCES auth.users(id),
  decision text NOT NULL CHECK (decision IN ('approved', 'rejected')),
  rejection_reason text,
  notes text,
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.report_verifications ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Mediators and admins can insert verifications"
  ON public.report_verifications
  FOR INSERT
  TO authenticated
  WITH CHECK (
    public.has_role(auth.uid(), 'mediator')
    OR public.has_role(auth.uid(), 'admin')
  );

CREATE POLICY "Authorized users can view verifications"
  ON public.report_verifications
  FOR SELECT
  TO authenticated
  USING (
    public.has_role(auth.uid(), 'mediator')
    OR public.has_role(auth.uid(), 'admin')
    OR EXISTS (
      SELECT 1 FROM public.waste_reports r
      WHERE r.id = report_id AND r.reporter_id = auth.uid()
    )
  );
