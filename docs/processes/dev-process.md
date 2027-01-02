# Development process

## Branch selection

V2 work continues in `codex/v2-vitrine-statique`, including the local worktree changes. Use `git status -sb` and `git worktree list` first. Only compare with `main` when needed. Never automatically pull, rebase or switch an edited worktree. The [V2 register](../../aidd_docs/tasks/2026_12/2026_12_30_refonte-omf-v2/README.md) records the exception to the usual main-based workflow.

Outside V2, start independent work from a verified main revision. Codex uses `codex/<short-description>` for new branches unless directed otherwise. A merge to main triggers production deployment.

## Delivery

1. Confirm scope and acceptance criteria in the issue or task. Record alternatives, decisions and evidence in [AIDD tasks](../../aidd_docs/tasks/README.md). Historical dev-core files in artifacts remain available.
2. Follow [local setup](../LOCAL_DEV.md) and [contribution rules](../contributing.md) for checks and French present-tense commits. Keep each change focused.
3. On authorization, open a PR against the agreed target. Include the issue, user impact, checks, known gaps, screenshots for UI and migration or rollback requirements.
4. Review the diff, CI results and [deployment checklist](../guides/deployment.md) before merging. Verify the deployment before closing work that depends on remote state. See [issue management](issue-management.md).
