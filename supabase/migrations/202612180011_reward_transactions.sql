-- PR 071: Secure citizen reward points ledger (non-monetary eco-points)
CREATE TABLE IF NOT EXISTS public.reward_transactions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  report_id uuid REFERENCES public.waste_reports(id) ON DELETE SET NULL,
  points integer NOT NULL CHECK (points <> 0),
  transaction_type text NOT NULL CHECK (transaction_type IN ('earn', 'redeem', 'adjustment')),
  idempotency_key text UNIQUE,
  description text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.reward_transactions ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own reward transactions"
  ON public.reward_transactions
  FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id OR public.has_role(auth.uid(), 'admin'));
