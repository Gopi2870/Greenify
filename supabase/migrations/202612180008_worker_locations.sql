-- PR 046: Permission-controlled worker location updates
CREATE TABLE IF NOT EXISTS public.worker_locations (
  worker_id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  task_id uuid REFERENCES public.cleanup_tasks(id) ON DELETE SET NULL,
  latitude double precision NOT NULL,
  longitude double precision NOT NULL,
  accuracy_meters double precision,
  sharing_enabled boolean NOT NULL DEFAULT false,
  updated_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.worker_locations ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Workers manage own location sharing"
  ON public.worker_locations
  FOR ALL
  TO authenticated
  USING (auth.uid() = worker_id)
  WITH CHECK (auth.uid() = worker_id);

CREATE POLICY "Mediators and admins can view active worker locations"
  ON public.worker_locations
  FOR SELECT
  TO authenticated
  USING (
    sharing_enabled = true
    AND (
      public.has_role(auth.uid(), 'mediator')
      OR public.has_role(auth.uid(), 'admin')
    )
  );
