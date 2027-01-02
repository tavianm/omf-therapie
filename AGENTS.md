# AGENTS.md

OMF Thérapie, French website for Oriane Montabonnet. Work in `codex/v2-vitrine-statique` with its local changes. Check `git status -sb` before editing. Compare only with main when needed. Do not commit, push or deploy without a request.

## Project rules

- Read [AIDD guidance](aidd_docs/GUIDELINES.md) and follow [local setup](docs/LOCAL_DEV.md). Protect existing volumes and private files. Never reset a database for troubleshooting.
- Use Astro static pages and hydrate React only where interactive. Keep `src/lib/` server-only. Require session and authorization checks for admin endpoints. End client URLs, redirects and API requests with a slash.
- Code, comments and types in English. UI, validation, emails and present-tense commits in French. Strict TypeScript, no `any`. Match adjacent imports. Use Tailwind utilities and reserve custom CSS for base styles in `src/index.css`. Inline styles only for dynamic values.
- Keep legacy redirects in Netlify. Do not restore SPA dependencies. For hydration and motion, follow [frontend standards](docs/standards/frontend-patterns.md). Use Tailwind for continuous animations.
- Follow project Prettier settings on touched files only. Do not globally reformat the repository.
- [PR checks](docs/contributing.md) run sequentially under WSL. Only the lead runs full gates. Parallel workers run targeted Vitest files with `--maxWorkers=1`. Run Pa11y before any visual PR. WCAG 2.1 AA is mandatory.

## Before editing sensitive areas

| Area | Read first |
| --- | --- |
| Booking lifecycle | [Architecture](docs/architecture/index.md), [eligibility](src/lib/appointment-eligibility.ts) and [tests](tests/unit/appointment-eligibility.test.ts) |
| Payments and credits | [Payment rules](docs/architecture/patterns.md), [credits](src/lib/credits.ts), [Stripe](src/lib/stripe.ts). Video only, no double billing, no automatic refund. |
| Authentication | [Better Auth](src/lib/auth.server.ts), [authorization](src/lib/authz.ts) |
| Schema | [Ordered migrations](supabase/migrations/) and [rollout](docs/guides/deployment.md) |
| SEO | [Schema](src/utils/schema.ts) and [sitemap settings](astro.config.mjs) |
| CI and delivery | [CI](.github/workflows/ci.yml), [Netlify](netlify.toml) and [infrastructure](docs/INFRA.md) |

## Memory Management

Codex is the only AI assistant used for V2. Wire AIDD project memory only through `AGENTS.md`. Historical tool files do not indicate active use.

Project docs, memory, specs, and plans live in `aidd_docs/`.

### Project memory

<!-- aidd_project_memory:start -->

@aidd_docs/memory/api.md
@aidd_docs/memory/architecture.md
@aidd_docs/memory/auth.md
@aidd_docs/memory/backlog.md
@aidd_docs/memory/browser-automation.md
@aidd_docs/memory/codebase-map.md
@aidd_docs/memory/coding-assertions.md
@aidd_docs/memory/database.md
@aidd_docs/memory/deployment.md
@aidd_docs/memory/design.md
@aidd_docs/memory/ecosystem.md
@aidd_docs/memory/forms.md
@aidd_docs/memory/integration.md
@aidd_docs/memory/navigation.md
@aidd_docs/memory/project-brief.md
@aidd_docs/memory/testing.md
@aidd_docs/memory/vcs.md

<!-- aidd_project_memory:end -->

- Load `aidd_docs/memory/external/*` when the user asks.
- Load `aidd_docs/memory/internal/*` when the task needs it.
