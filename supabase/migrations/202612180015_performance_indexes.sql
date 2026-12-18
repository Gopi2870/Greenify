-- PR 093: Database query performance indexes
CREATE INDEX IF NOT EXISTS idx_waste_reports_reporter_created
  ON public.waste_reports (reporter_id, created_at DESC);

CREATE INDEX IF NOT EXISTS idx_waste_reports_status_created
  ON public.waste_reports (status, created_at ASC);

CREATE INDEX IF NOT EXISTS idx_cleanup_tasks_worker_status
  ON public.cleanup_tasks (worker_id, status, assigned_at DESC);

CREATE INDEX IF NOT EXISTS idx_reward_transactions_user_created
  ON public.reward_transactions (user_id, created_at DESC);

CREATE INDEX IF NOT EXISTS idx_notifications_user_unread
  ON public.notifications (user_id, is_read, created_at DESC);
