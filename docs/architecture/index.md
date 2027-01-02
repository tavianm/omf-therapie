# Architecture

> See [ADR-001](adr/001-domain-as-primary-axis-of-decomposition.mdx) and the [historical decision map](../archive/README.md).

## Overview

OMF Therapie is a **single-app Astro website** (not a monorepo) for a one-person therapy practice. It is statically generated (SSG) by default, with **SSR API routes** (`src/pages/api/**`) hosted on Netlify for booking, auth, payments, and email. React is hydrated client-side only where interactivity is required (Astro Islands Architecture).

The system is **decomposed by domain, not by layer** (ADR-001): every business capability — appointment, payment, calendar, email, auth, patient/admin, blog, contact — lands as one slice composed of a `lib/*` module + `types/*` + `pages/api/*` endpoint + `components/*`. Cross-cutting concerns (auth, rate-limit, secure-links, analytics) live as infrastructure-shaped libs that domains import rather than re-implement.

## Layers (Astro strata, fixed by framework)

| Layer | Path | Role |
|-------|------|------|
| Pages (SSG) | `src/pages/**.astro` | One file = one URL. Server-rendered to static HTML at build. |
| Pages (SSR API) | `src/pages/api/**.ts` | Hybrid endpoints — patient booking, admin actions, webhooks. |
| Components | `src/components/{domain}/` | Astro components (static) + React islands (hydrated). |
| Islands | `src/components/islands/` | React components receiving `client:*` directives. |
| Server libs | `src/lib/**.ts` | **Server-only.** Domain primitives + infra concerns. Never imported from client. |
| Hooks | `src/hooks/` | React hooks — islands only. |
| Emails | `src/emails/` | React Email templates → Nodemailer (dev) / Resend (prod). |
| Types | `src/types/` | Domain-partitioned type definitions. |
| Content | `src/content/blog/` | Markdown posts via Content Collections (Zod-validated). |
| Config | `src/config/` | Site metadata, footer links. |
| Layouts | `src/layouts/` | `Layout.astro` (base), `ServiceLayout.astro`. |
| Utils | `src/utils/` | Helpers (schema.ts, date.ts, blogApi.ts). |

## Domains (the multiplying axis)

**Business domains** (grow over time — each new capability lands here):

| Domain | Lib(s) | API endpoint(s) | Notes |
|--------|--------|-----------------|-------|
| appointment/booking | `appointment-conflicts.ts`, `appointment-eligibility.ts`, `manual-slots.ts` | `api/appointments/`, `api/admin/appointments/`, `api/availability.ts` | Status flow: `pending → confirmed \| declined \| rescheduled → payment_pending → payment_received \| cancelled` |
| payment | `stripe.ts`, `pricing.ts`, `credits.ts` | `api/stripe-webhook.ts` | Stripe video-only; `payment_received` = paid (Stripe **or** avoir); no real refunds |
| calendar | `google-calendar.ts`, `calendar-cache.ts`, `ics.ts` | `api/admin/google-oauth/`, `api/calendar/invite/` | Google Calendar API + Meet; `GOOGLE_CALENDAR_MOCK=true` in dev |
| email | `resend.ts`, `emails/*` | (composed into other endpoints) | Resend (prod) / Mailpit (dev) |
| patient / admin | `authz.ts` | `api/admin/patients.ts` | Admin-only operations |
| blog | (Content Collections) | `blog/[slug].astro`, `blog/index.astro` | Static pre-rendered |
| contact | `useContactForm.ts` → server validation → `resend.ts` | `api/contact.ts` | No backend persistence |
| services | (static) | `services/*.astro` | Marketing pages |

**Infrastructure domains** (must stay concern-shaped, free of business logic):

| Domain | Lib | Role |
|--------|-----|------|
| auth | `auth.server.ts`, `auth.ts`, `auth.client.ts`, `authz.ts` | BetterAuth (monocompte) + session checks |
| persistence | `supabase.ts` | PostgREST / Supabase client |
| rate-limit | `rate-limit.ts` | API rate limiting |
| secure-links | `secure-links.ts` | Signed tokens for patient actions |
| analytics | `analytics.ts` | GA4 (partytown) |

## Request lifecycle (booking example)

```
Patient → /rendez-vous/ (Astro SSG wizard)
       → POST /api/appointments/         (status=pending)
       → PostgreSQL + email (admin notif)
       → Admin acts at /mes-rdvs/        (BetterAuth session)
       → PATCH /api/appointments/[id]/   (confirm | decline | reschedule | cancel | reschedule_paid)
       → Cabinet → règlement sur place
       → Vidéo déjà réglée → reschedule_paid sans refacturation
       → Vidéo à régler → déduire les avoirs consommés en FIFO
          → solde nul → payment_received sans lien Stripe
          → solde positif → payment_pending → webhook Stripe → payment_received
```

Exemple de report en vidéo sur 65 € dont 20 € couverts par un avoir. Seuls 45 € restent dus. Vérifier tout ancien lien avant relance. La correction du solde ne désactive pas automatiquement les liens existants (issue #209).

## Continuité du service

- `src/config/booking.config.ts` pilote la pause des nouvelles demandes côté page et API. Vérifier ensemble les deux surfaces et préserver les liens patients existants.
- Pour les courriels, préserver les fils et les en-têtes In-Reply-To et References de `src/lib/resend.ts`. Vérifier la réconciliation des confirmations avant de renvoyer un message.
- Le blog s’appuie sur les collections Astro. Conserver les URL, ancres et redirections existantes. La navigation V2 est rendue par `src/components/layout/Navbar.astro`.

## Deployment

- **Platform:** Netlify (auto-deploy from `main`)
- **Build:** `npm run build` → `dist/`
Follow [PR checks](../contributing.md) and the [deployment guide](../guides/deployment.md). Node follows [.nvmrc](../../.nvmrc).

## Key decisions

See `docs/architecture/adr/` and [historical ADRs](../archive/README.md). Highlights:

- **ADR-001:** Domain is the primary axis of decomposition (not layer, not adapter).
- **ADR-013:** client URLs end with `/` even when Astro accepts both forms.
- **ADR-014:** Stripe only for `appointment_mode = 'video'`.
- **ADR-015:** Internal avoirs (credits) instead of Stripe refunds.
- **ADR-016:** historical CI decision; current workflow also blocks on typecheck and the HTML regression gate.
