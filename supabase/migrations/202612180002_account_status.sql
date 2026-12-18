-- PR 019: Account suspension and activation controls
DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'account_status_type') THEN
    CREATE TYPE public.account_status_type AS ENUM ('active', 'suspended');
  END IF;
END
$$;

CREATE TABLE IF NOT EXISTS public.account_status (
  user_id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  status public.account_status_type NOT NULL DEFAULT 'active',
  reason text,
  updated_by uuid REFERENCES auth.users(id),
  updated_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.account_status ENABLE ROW LEVEL SECURITY;

CREATE OR REPLACE FUNCTION public.is_account_active(_user_id uuid)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT COALESCE(
    (SELECT status = 'active' FROM public.account_status WHERE user_id = _user_id),
    true
  );
$$;
