-- PR 074: Server-side reward issuance on verified cleanup
CREATE OR REPLACE FUNCTION public.issue_report_reward(_report_id uuid)
RETURNS uuid
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  _report record;
  _points integer;
  _tx_id uuid;
  _idem_key text;
BEGIN
  SELECT id, reporter_id, category, status INTO _report
  FROM public.waste_reports
  WHERE id = _report_id;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Report not found';
  END IF;

  IF _report.status <> 'verified' THEN
    RAISE EXCEPTION 'Report must be verified before issuing rewards';
  END IF;

  _points := CASE _report.category
    WHEN 'hazardous' THEN 50
    WHEN 'electronic' THEN 40
    WHEN 'construction' THEN 30
    WHEN 'plastic' THEN 25
    WHEN 'organic' THEN 20
    ELSE 15
  END;

  _idem_key := 'report_verified_' || _report.id::text;

  INSERT INTO public.reward_transactions (user_id, report_id, points, transaction_type, idempotency_key, description)
  VALUES (_report.reporter_id, _report.id, _points, 'earn', _idem_key, 'Verified waste report reward')
  ON CONFLICT (idempotency_key) DO NOTHING
  RETURNING id INTO _tx_id;

  RETURN _tx_id;
END;
$$;
