# Browser checks

Use Codex browser tools for interactive inspection or Playwright for repeatable checks in WSL. Prefer a local, isolated browser profile without network debugging listeners.

- Start the [local site](../../docs/LOCAL_DEV.md) and check the URL in `playwright.config.ts`.
- Choose an installed browser with `PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH` when the default executable is unavailable.
- Use synthetic data for booking and authentication checks. Keep screenshots, traces, session cookies and temporary credentials private.
- Record the viewport, route, expected result and observed behavior. Keep the WSL concurrency limits from `AGENTS.md`.
- Browser checks complement unit tests, integration tests and accessibility audits.
