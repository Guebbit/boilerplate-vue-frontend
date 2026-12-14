---
source: tests/unit/scripts/lighthouse/chrome.spec.ts
source_sha256: 1dee7f0049825cceb188edf7e9273220a9640f84bcce2bd1e670dbf6e198df98
context_sha256: bd2b5d742f1a5d8df1dbd18129bb99eea3af7d71b6876bc4361758729aaba9fb
generated_at: 2026-12-14T09:23:05.092955+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/scripts/lighthouse/chrome.spec.ts

## Purpose
Vitest unit tests for the Lighthouse runner's Chrome and Lighthouse configuration. They pin three guarantees: network egress is always locked, the sandbox is dropped only for root, and the phone emulation profile matches Lighthouse's own mobile preset.

## Key elements
- **`chromeFlags` tests**
  - Parameterised over `{ root: true }` and `{ root: false }`. In both cases the flags must include `--proxy-server=127.0.0.1:9` and `--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE localhost, EXCLUDE 127.0.0.1`.
  - `--no-sandbox` must be present when `root` is true and absent when it is false.
- **`lighthouseFlags(9222)` tests**
  - `enableErrorReporting` is `false`.
  - `onlyCategories` equals `['performance', 'best-practices', 'seo']`.
  - `skipAudits` equals `['cache-insight']`.
  - `screenEmulation` deep-equals Lighthouse's `screenEmulationMetrics.mobile`.

## Relationships
- Imports `chromeFlags` from `scripts/lighthouse/chrome.ts`. That is the function under test for the egress lock and sandbox flags.
- Imports `lighthouseFlags` from `scripts/lighthouse/settings.ts`. That is the function under test for error reporting, categories, skipped audits, and screen emulation.

## Notes
- The last test's description says it keeps `viewports.ts`'s phone profile equal to Lighthouse's mobile preset. The test itself only compares `lighthouseFlags(...).screenEmulation` to the preset, and `viewports.ts` is not imported here.
- The reference preset, `screenEmulationMetrics`, is imported by a relative path into `node_modules/lighthouse/core/config/constants.js`, not through the package entry point.
- `9222` is passed as the argument to `lighthouseFlags`. The tests don't assert anything about it.
