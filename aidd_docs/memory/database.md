# Database

## Setup

- PostgreSQL persists the application. Production uses Supabase; local development uses Docker plus PostgREST compatibility services.

## Main entities

```mermaid
flowchart LR
    Appointment --> Credit[Internal credit]
    Credit --> CreditUsage[Credit usage]
    Appointment --> Auth[Better Auth session and user]
```

## Conventions

- Credit consumption is idempotent per appointment until restoration.
- Credit consumption, restoration and atomic cancellation are restricted to server-side database roles.
- Apply migrations in numeric order from `supabase/migrations/`.
- The credits migration introduces FIFO, transactional use and restoration of internal credits.
- The local reset command only reapplies the initial migration; apply later migrations manually when needed.
