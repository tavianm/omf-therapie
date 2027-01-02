# Codebase Map

```mermaid
flowchart TD
    Pages[src/pages] --> Components[src/components]
    Pages --> Lib[src/lib]
    Pages --> Emails[src/emails]
    Lib --> Database[supabase/migrations]
    Quality[tests, e2e, scripts] --> Pages
    Operations[netlify, docs, aidd_docs] --> Pages
```

## Areas

- `aidd_docs/memory/` holds shared project knowledge.
- `aidd_docs/tasks/` holds task-specific documentation and decisions.
- `tests/integration/` exercises database behavior against PostgreSQL.
- `src/pages`: Astro routes, including public pages and server-rendered APIs.
- `src/components`: Astro and React UI; `islands/` holds client-hydrated components and `admin/` holds protected UI.
- `src/lib`: server-side integrations and domain logic.
- `src/emails`: React Email templates and mail helpers.
- `supabase/migrations`: ordered PostgreSQL schema changes.
- `tests/unit` and `e2e`: Vitest and Playwright coverage.
- [Operational guides](../../docs/README.md) and [historical references](../../docs/archive/README.md) serve different purposes.

## Entry points

- `src/pages/` is the web and API routing entry point.
- `netlify/functions/` contains scheduled server jobs.
