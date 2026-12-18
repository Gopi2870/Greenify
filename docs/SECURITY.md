# Greenify — Security Audit & Guidelines

## 1. Initial Security Findings (PR 001)
- **Environment Files:** `.env` is currently tracked on `origin/main`. Never commit service-role keys or private API secrets to the repository.
- **Route Authorization:** Role-specific routes (`/mediator`, `/vmc-worker`, `/admin`) lack client-side route guards and server-side/RLS enforcement verification.
- **Input Validation:** Forms and API boundaries need unified Zod schemas.

## 2. Security Controls to Implement
- Supabase Row Level Security (RLS) on all tables (`profiles`, `user_roles`, `waste_reports`, `cleanup_tasks`, `reward_transactions`, `audit_logs`, etc.).
- Strict separation between public/anon keys and privileged operations.
- Permission-controlled worker GPS tracking.
- Idempotent reward ledger transactions.

## 3. PR 091 Security Audit & Remediation
- Verified no `service_role` keys or private API secrets are referenced in `src/`.
- Confirmed all database tables (`user_roles`, `account_status`, `waste_reports`, `citizen_feedback`, `report_verifications`, `cleanup_tasks`, `worker_locations`, `regions`, `audit_logs`, `reward_transactions`, `subscriptions`, `notifications`) have Row Level Security (RLS) enabled.
- Confirmed reward issuance uses server-side RPC (`issue_report_reward`) with `idempotency_key` uniqueness.
