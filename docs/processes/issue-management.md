# Issue Management

> How GitHub issues are triaged and tracked for omf-therapie. For the dev workflow see `dev-process.md`.

## Issue lifecycle

```
Open → Triaged (label + priority) → In Progress (branch linked) → PR → Merged → Closed
```

Issues are the **source of truth for intent**. Every non-trivial change starts as an issue.

## Labels

omf-therapie uses GitHub labels for triage. Conventional categories:

| Label group | Examples | Purpose |
|-------------|----------|---------|
| Type | `bug`, `feature`, `enhancement`, `docs`, `chore`, `ci` | What kind of work |
| Priority | `P1` (urgent), `P2` (next), `P3` (backlog) | Scheduling |
| Size | `S`, `M`, `L` | Effort estimate |
| Scope | `admin`, `booking`, `payment`, `a11y`, `seo`, `infra` | Affected domain |
| Status | `blocked`, `needs-info`, `wontfix` | State beyond open/closed |

> If labels are missing in the repo, infer from issue title/body. Recent issues use the `#<N>` convention in titles (`#63`, `#67`, `#68`) and "Size: M" notation.

## Triage rules

- **New issue →** acknowledge within a session; assign type + priority + size.
- **`P1`** = production broken or security; preempts other work.
- **`P2`** = next up (planned for the current week/cycle).
- **`P3`** = backlog (valuable but not urgent).
- **`needs-info`** → ping the requester; don't start work until clarified.
- **`blocked`** → note the blocker in a comment; unblock before resuming.

## Linking issues to PRs

- Follow the [branch policy](dev-process.md). Link the issue in the PR. Use `Refs #N` when closure depends on deployment or migration checks. Reserve automatic closure for work complete at merge.

## Naming convention (observed)

Recent issues follow a structured title format:
- `#63` — annulation/report RDV + système d'avoir interne
- `#67` — fix(ci): add lint + typecheck + test + build pipeline with branch protection
- `#68` — Stripe payment confirmation reconciliation + idempotency

PR titles echo the issue but with a conventional prefix and the issue number in parentheses:
- `feat(#63): annulation/report RDV + système d'avoir interne (#66)`

## Work records

Link the [AIDD task](../../aidd_docs/tasks/README.md) in the PR. Keep older artifacts as evidence.

## Closing issues

- Use automatic closure only if merging completes all acceptance criteria.
- **Manual close** with a comment explaining why (if closed without a PR, e.g. `wontfix`).
- **Don't close** until the work is merged AND (if applicable) the migration/env vars are deployed.

## Stale issues

Review inactive issues with the maintainer. Record the decision before closing. Link relevant historical evidence when available.
