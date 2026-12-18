# Greenify — System Architecture & Technical Debt Audit

## 1. Current Repository State
- **Framework:** React 18 + Vite + TypeScript + Tailwind CSS + shadcn/ui + Radix UI
- **State & Data:** TanStack React Query v5, `@supabase/supabase-js`
- **Routing:** `react-router-dom` v6 in `src/App.tsx`
- **Maps & Charts:** `mapbox-gl`, `recharts`

## 2. Observed Technical Debt (PR 001 Audit)
1. **TypeScript Strictness:** `tsconfig.json` has `noImplicitAny: false`, `strictNullChecks: false`, `noUnusedLocals: false`, `noUnusedParameters: false`.
2. **Error Handling:** No application-wide React ErrorBoundary or centralized error normalization layer.
3. **Environment Validation:** No centralized runtime validation for `VITE_SUPABASE_*` or `VITE_MAPBOX_*` variables.
4. **Route Protection:** All routes (`/dashboard`, `/mediator`, `/vmc-worker`, `/admin`) are currently unprotected in `src/App.tsx`.
5. **Testing & CI:** No unit test runner (e.g., Vitest) or GitHub Actions CI workflow is configured in `package.json`.
6. **Legacy Static Files:** Root-level static HTML/JS/CSS files (`History.html`, `map.html`, `wallet.html`, `app.js`, `styles.css`) coexist with the Vite React app.
7. **Bundle Size:** Production build produces a single ~595 kB JS chunk (`dist/assets/index-*.js`), exceeding Vite's 500 kB warning threshold.

## 3. Target Architecture
- Four role-based portals: Citizen, Mediator, VMC Municipal Worker, Administrator.
- Supabase PostgreSQL with Row Level Security (RLS) as the source of truth.
- Shared Zod validation schemas, standardized service layer, and automated Vitest + CI checks.
