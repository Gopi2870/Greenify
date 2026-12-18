-- PR 030: Citizen feedback and complaint escalation
CREATE TABLE IF NOT EXISTS public.citizen_feedback (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  report_id uuid REFERENCES public.waste_reports(id) ON DELETE SET NULL,
  type text NOT NULL CHECK (type IN ('feedback', 'complaint')),
  rating integer CHECK (rating BETWEEN 1 AND 5),
  message text NOT NULL,
  status text NOT NULL DEFAULT 'open' CHECK (status IN ('open', 'reviewed', 'resolved')),
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.citizen_feedback ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can submit own feedback"
  ON public.citizen_feedback
  FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can view own feedback"
  ON public.citizen_feedback
  FOR SELECT
  TO authenticated
  USING (
    auth.uid() = user_id
    OR public.has_role(auth.uid(), 'mediator')
    OR public.has_role(auth.uid(), 'admin')
  );
