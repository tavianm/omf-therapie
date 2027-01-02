# Coding Assertions

Follow the [PR checklist](../../docs/contributing.md) and [review standards](../../docs/standards/code-review.md). The workflow in `.github/workflows/ci.yml` defines automated checks.

- In WSL, run gates sequentially using the limits in [testing](testing.md). Report skipped PostgreSQL tests separately from passes.
- Confirm the HTML comparison and its failure-mode tests after a production build.
- For UI changes run `npm run audit:a11y` with the dev server running before opening a PR. WCAG 2.1 AA is required.
