-- PR 038: Cleanup tasks and worker assignments
CREATE TABLE IF NOT EXISTS public.cleanup_tasks (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  report_id uuid NOT NULL REFERENCES public.waste_reports(id) ON DELETE CASCADE,
  worker_id uuid NOT NULL REFERENCES auth.users(id),
  assigned_by uuid NOT NULL REFERENCES auth.users(id),
  priority text NOT NULL DEFAULT 'medium',
  status text NOT NULL DEFAULT 'assigned' CHECK (status IN ('assigned', 'accepted', 'in_progress', 'completed', 'missed')),
  before_photo_url text,
  after_photo_url text,
  notes text,
  assigned_at timestamptz NOT NULL DEFAULT now(),
  completed_at timestamptz
);

ALTER TABLE public.cleanup_tasks ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Mediators and admins can assign tasks"
  ON public.cleanup_tasks
  FOR INSERT
  TO authenticated
  WITH CHECK (
    public.has_role(auth.uid(), 'mediator')
    OR public.has_role(auth.uid(), 'admin')
  );

CREATE POLICY "Assigned workers, mediators, and admins can view tasks"
  ON public.cleanup_tasks
  FOR SELECT
  TO authenticated
  USING (
    auth.uid() = worker_id
    OR public.has_role(auth.uid(), 'mediator')
    OR public.has_role(auth.uid(), 'admin')
  );
