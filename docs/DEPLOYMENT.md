# Greenify — Production Deployment Guide

## 1. Environment Variables
Configure the following environment variables in your hosting provider (e.g., Vercel, Netlify, Cloudflare Pages):
- `VITE_SUPABASE_URL`
- `VITE_SUPABASE_PUBLISHABLE_KEY`
- `VITE_MAPBOX_TOKEN` (optional, for Mapbox map rendering)

Never expose `SUPABASE_SERVICE_ROLE_KEY` in frontend build variables.

## 2. Database Migrations
Apply all SQL migrations in `supabase/migrations/` in chronological order (`202612180001_user_roles.sql` through `202612180015_performance_indexes.sql`).

## 3. Build & Verification
```bash
npm ci
npm run typecheck
npm run lint
npm test
npm run build
```
