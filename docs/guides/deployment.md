# Deployment Guide

> How omf-therapie ships to production. For local dev setup see `docs/LOCAL_DEV.md`; for infra/env vars see `docs/INFRA.md`.

## Platform

- **Netlify** — auto-deploys from `main` on push.
- **Build command:** `npm run build` (`astro build` → `dist/`)
- **Publish directory:** `dist/`
- **Node version:** [.nvmrc](../../.nvmrc)
- **Custom domain:** omf-therapie.fr (CNAME in `public/`)
- **Adapter:** `@astrojs/netlify` — generates `_redirects` + edge functions for SSR API routes.

## Pre-deploy checklist

- [ ] Follow the [PR checks](../contributing.md). Verify the intended release branch and deployment context.
- [ ] Check scoped server secrets and OAuth callbacks against [INFRA](../INFRA.md). DATABASE_URL is the PostgreSQL connection. SUPABASE_DATABASE_URL is the API URL.
- [ ] Verify schema compatibility with the deployed release and its rollback target.

## Database migrations (manual)

Netlify does not apply SQL. Inventory [all versioned migrations](../../supabase/migrations/) in numeric order. Compare with verified application records per environment. Never infer deployment from a merged PR.

1. Review the SQL and backup/restore procedure. Stop if target or history is uncertain. Exclude local compatibility stubs.
2. Apply pending files to staging in order, one transaction per compatible migration. Migration 016 requires a transaction for its lock. Check the resulting constraints, credit idempotency (021) and execution grants (022).
3. After staging validation and release authorization, apply backward-compatible prerequisites in production **before** merging code that depends on them. Split incompatible changes across releases. Retain the old schema until rollback is safe.
4. Record target, migration, result and verification in the task. Reverting a Netlify deploy does not revert SQL.

## Stripe webhook (prod)

- **Endpoint:** `https://omf-therapie.fr/api/stripe-webhook/`
- **Events:** payment confirmation → status `payment_received`.
- Configure in Stripe Dashboard → Webhooks → Add endpoint with the live URL + `STRIPE_WEBHOOK_SECRET`.

## DNS / redirects

- Legacy SPA paths (`/Tarifs`, `/Services`, `/About`, `/Process`, `/Formations`) redirected via `[[redirects]]` in `netlify.toml`.
- Sitemap (`@astrojs/sitemap`) auto-generated at build, filtered to exclude legacy paths.

## Post-deploy verification

After a deploy:

1. Visit `https://omf-therapie.fr/` — homepage loads, no console errors.
2. Check `/rendez-vous/` without submitting a live request. Run transactional tests with synthetic data in the isolated test environment.
3. If auth-related: log in at `/login/` → `/mes-rdvs/` loads.
4. If Stripe-related: confirm webhook receives events (Stripe Dashboard → Webhooks → logs).
5. If migration applied: smoke-test the affected flow.

## Rollback

- Netlify keeps deploy history — **Deploys** tab → "Publish" a previous deploy to roll back instantly.
- For DB changes: have a down-migration or backup ready before applying prod migrations.
