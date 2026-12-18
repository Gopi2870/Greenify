# Greenify — Testing Strategy & Baseline

## 1. Baseline Verification (PR 001)
- `npm run lint`: Passed (0 errors, 7 fast-refresh warnings in `src/components/ui/*`).
- `npm run build`: Passed (`vite build` succeeded in 36.53s).
- Unit Tests: Not yet configured (planned in PR 010).

## 2. Testing Roadmap
- **PR 010:** Configure Vitest + React Testing Library + GitHub Actions CI.
- **PR 020:** RLS and authorization tests.
- **PR 094–095:** Integration and end-to-end tests across all four user roles.
