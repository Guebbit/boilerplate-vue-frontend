---
source: tests/unit/scripts/lighthouse/chrome.spec.ts
source_sha256: 1dee7f0049825cceb188edf7e9273220a9640f84bcce2bd1e670dbf6e198df98
context_sha256: bd2b5d742f1a5d8df1dbd18129bb99eea3af7d71b6876bc4361758729aaba9fb
generated_at: 2026-12-14T12:39:13.877302+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/scripts/lighthouse/chrome.spec.ts

## Purpose
Vitest unit tests for the Lighthouse runner's Chrome launch flags and Lighthouse settings. They check three things: Chrome's network egress stays locked, the sandbox is dropped only when running as root, and the phone screen-emulation profile matches Lighthouse's own mobile preset.

## Key elements
- **`describe('chromeFlags')`**
  - Runs for `{ root: true }` and `{ root: false }` and asserts the flags always contain `--proxy-server=127.0.0.1:9` and `--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE localhost, EXCLUDE 127.0.0.1`.
  - Asserts `--no-sandbox` is present only when `root` is true.
- **`describe('lighthouseFlags')`** (called with port `9222`)
  - `enableErrorReporting` is `false`.
  - `onlyCategories` equals `['performance', 'best-practices', 'seo']`.
  - `skipAudits` equals `['cache-insight']`.
  - `screenEmulation` equals Lighthouse's `screenEmulationMetrics.mobile`.

## Relationships
- Imports `chromeFlags` from `scripts/lighthouse/chrome.ts`. This is the code under test for the egress lock and sandbox behavior.
- Imports `lighthouseFlags` from `scripts/lighthouse/settings.ts`. This is the code under test for the category, audit and emulation settings.

## Notes
- The reference value for the emulation check, `screenEmulationMetrics`, is imported from Lighthouse's own config constants via a relative `node_modules` path. It is the profile Lighthouse's simulated throttling is calibrated to, so a mismatch fails the test.
- The `chromeFlags` and `lighthouseFlags` tests only assert that expected flags are present or equal. They don't launch Chrome or Lighthouse.
