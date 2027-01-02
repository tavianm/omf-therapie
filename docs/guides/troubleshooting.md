# Troubleshooting

> Common issues and fixes. For local dev setup see `docs/LOCAL_DEV.md`; for prod infra see `docs/INFRA.md`.

## Local dev

### `Unexpected token '<'` in a fetch response

**Cause:** missing trailing slash on the URL (ADR-013). Astro returns an HTML redirect page instead of JSON.

**Fix:** ensure every `fetch()` and `window.location.href` ends with `/`:
```ts
fetch("/api/appointments/", { ... })              // ✅
fetch(`/api/appointments/${id}/`, { ... })        // ✅
```

> Note: `astro.config.mjs` has `trailingSlash: 'ignore'` but ADR-013 + the codebase enforce `'always'`. Follow the convention.

### BetterAuth `INVALID_ORIGIN` at login

**Symptom:** `{"message":"Invalid origin","code":"INVALID_ORIGIN"}`.

**Cause:** browser connects via `http://localhost:4321` but `BETTER_AUTH_URL=http://127.0.0.1:4321` (different origins).

**Fix:** both origins are in `trustedOrigins` (`src/lib/auth.server.ts`). Set `BETTER_AUTH_URL=http://localhost:4321` in `.env`.

### Local services

Use the [local runbook](../LOCAL_DEV.md) for a failed startup, missing migrations, SMTP, availability or simulated Stripe. Inspect logs before attempting recovery. Never erase a volume to diagnose an error. For an auth 500, verify PostgreSQL health, the local origin and the Better Auth tables. A mock payment returning 403 requires checking loopback, development mode, calendar simulation and the private callback token.

## CI

### Typecheck fails

`npm run typecheck` is a blocking CI gate. Fix the diagnostic before pushing; the historical residual errors tracked by #68 were cleared before this policy changed.

### `.nvmrc` or `.github/workflows/ci.yml` missing locally

Check `git status -sb` and `git worktree list` before assuming drift. Preserve local V2 work. Compare with main only when needed. For install failures, verify the pinned Node runtime and reproduce with `npm ci` in a clean worktree.

## Build

### `astro build` fails on `react-router-dom` / `react-helmet-async`

These legacy deps are no longer installed but referenced by old components. `astro.config.mjs` aliases them to `/dev/null` to suppress errors. Don't reintroduce them — if you hit this, you've likely imported a legacy component that should be migrated.

### `framer-motion` SSR/hydration race (opacity:0 content stuck invisible)

Use `client:idle` instead of `client:load` for below-fold motion sections. The race: `opacity:0` initial state becomes visible before JS hydrates. `client:idle` avoids this.

## Production

### Deploy succeeded but page 404s

Check `netlify.toml` redirects — legacy SPA paths (`/Tarifs`, `/Services`, etc.) are redirected. If you created a new page at one of these paths, the redirect wins. Use a different URL.

### Stripe webhook not updating status

1. Stripe Dashboard → Webhooks → check if events are being delivered (200 response).
2. Verify `STRIPE_WEBHOOK_SECRET` matches the live endpoint's signing secret.
3. Check Netlify function logs for `/api/stripe-webhook` errors.

If Google Calendar contains the event but `appointments.google_calendar_event_id`
is empty, treat the webhook delivery as failed: the event cannot be deleted on
cancellation. The webhook now removes the just-created event and returns `500`
to Stripe when it cannot persist this identifier, so Stripe can retry safely.

### Google Calendar sync broken (prod)

Check [the persisted OAuth connection](../INFRA.md) and reconnect through the authenticated administration flow if revoked.
