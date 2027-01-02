# Deployment

## Pipeline

- GitHub Actions checks production dependencies, dependency deduplication, lint, unit tests, PostgreSQL integration, build, HTML regression and type safety.
- Netlify builds and deploys the Astro site, API routes, and scheduled functions from the repository.

```mermaid
flowchart LR
    Push[GitHub push or pull request] --> CI[Lint, test, build, typecheck]
    Push --> Netlify[Netlify build and deploy]
```

## Environments

- Local development uses Docker services and mocks.
- Netlify production and preview deployments must use separate Supabase projects to avoid patient-data contamination.

## Monitoring

- Sentry is optional at runtime and separates production from preview events.
- Netlify scheduled functions handle reminders, calendar-token health, and payment-confirmation reconciliation.

## Local V2

- Follow [the local runbook](../../docs/LOCAL_DEV.md). In the configured worktree, use the Node runtime from `.nvmrc`, then `docker compose up -d --wait` and `npm run dev -- --host 127.0.0.1 --port 4321`.
- Compose project `omf-v2-local` isolates PostgreSQL and Mailpit volumes. PostgREST and nginx provide the Supabase-compatible API on loopback. Never point local tests at hosted patient databases.
- Private `.env` selects `.local/compose.yaml` alongside the tracked Compose file. Both local files are ignored. Fresh clones need their own setup. Preserve existing volumes and check migration state before applying SQL.
- Keep Calendar simulated, route mail to Mailpit and use the local Stripe callback with a private `MOCK_WEBHOOK_TOKEN`. This setup does not validate Stripe sandbox access.
- Start Astro before seeding an empty account table. Use `node scripts/seed-admin.ts` only once. Keep credentials out of documentation and logs.
