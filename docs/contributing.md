# Contributing

> How to work on omf-therapie: local setup, branch flow, commit conventions, and the gates a PR must pass before merge.

## Working on V2

Follow the [development workflow](processes/dev-process.md) and [local setup](LOCAL_DEV.md). Protect local changes before changing worktrees. Never copy production credentials into a development environment.

## Checks before a PR

The [workflow](../.github/workflows/ci.yml) defines blocking CI. Check the dependency audit and google-auth-library deduplication, lint, unit tests, real PostgreSQL integration, build, HTML comparison, HTML gate failure cases and the separate typecheck job.

Under WSL, use the Node runtime in [.nvmrc](../.nvmrc). With local PostgreSQL running, run one command at a time and stop on failure.

```bash
npm run test:low
npm run test:integration
npm run lint
npm run typecheck
npm run build
npm run diff:html-170
npm run test:html-diff-170
```

An unavailable database can skip the integration suite. Record actual results, including skips. CI uses `npm run test` for the unit step. Never run multiple full suites or builds concurrently in WSL.

For UI changes start the dev server and run `npm run audit:a11y` before the PR. Verify keyboard interaction, focus and WCAG 2.1 AA. Run affected Playwright scenarios. Report the results in the PR and link the decision record. See [review standards](standards/code-review.md).

## Commit conventions

- **Language: French, present tense** — « Ajoute » not « Ajouté », « Corrige » not « Correction de ».
- Conventional-commit style prefixes as used in history: `feat`, `fix`, `refactor`, `docs`, `chore`, with optional scope — e.g. `fix(email): conditionner message paiement sur mode vidéo`.
- One logical change per commit; the subject line finishes the sentence "this commit…".

## Language conventions

| What | Language |
|------|----------|
| Code, types, comments | English |
| User-facing text (UI labels, error messages, emails) | **French** |
| Commit messages | French, present tense |

## Code standards

Read the relevant standards before editing:

- `docs/standards/backend-patterns.md` — API routes and server modules
- `docs/standards/frontend-patterns.md` — Astro/React components, islands hydration
- `docs/standards/testing.md` — Vitest unit tests, Playwright e2e
- `docs/standards/code-review.md` — what reviewers look for
- `docs/standards/configuration.md` — env vars, secrets, migrations

Formatting is Prettier (`npm run format`), linting is ESLint (`npm run lint`). Don't reintroduce `react-router-dom` / `react-helmet-async` (aliased out) or framer-motion animations on touch devices (see `AGENTS.md` gotchas).

## Release & deploy

There is no versioned release train: every merge to `main` deploys to production via Netlify. `release:` in `.dev/stack.yml` reflects this (`model: trunk`, `class: NONE`). Rollbacks are done through the Netlify UI (previous deploy).
