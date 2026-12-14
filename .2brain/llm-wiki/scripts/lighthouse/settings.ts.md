---
source: scripts/lighthouse/settings.ts
source_sha256: e25ea6d0e303025ba6cf79618fc06d88b2bca85c962db65fed2eb140222d679b
context_sha256: ca31e2aa02b75a9999e06434744d3ef55215fe3cbd88c74902b0fd060d216247
generated_at: 2026-12-14T07:56:15.688165+00:00
model: claude-code:claude-sonnet-5-5
---

# scripts/lighthouse/settings.ts

## Purpose
Pure-data module defining what Lighthouse is told when auditing the app: the mobile phone profile, which categories to run, which audits to skip, and the flags that keep it quiet. Kept free of side effects so a unit test can pin the profile to Lighthouse's own preset. Reasoning is documented in `docs/understand/tours.md`.

## Key elements
- `CATEGORIES` — `['performance', 'best-practices', 'seo']` (as const). Accessibility is deliberately excluded because the same axe-core runs in the e2e sweep, which covers more.
- `SKIPPED_AUDITS` — `['cache-insight']` (as const). Skipped because it would grade the preview server's caching rather than the app's; nginx owns cache headers (`docker/nginx.conf`).
- `lighthouseFlags(port)` — builds the flags object for one `lighthouse(url, flags, config, page)` call. `port` is the DevTools port of the Chrome the runner launched. Returns `Flags & Pick<CliFlags, 'enableErrorReporting'>` with:
  - `output: 'html'`, `logLevel: 'error'`
  - `enableErrorReporting: false` (explicit; the Node API never asks Sentry)
  - `formFactor: 'mobile'`, `throttlingMethod: 'simulate'`
  - `screenEmulation`: mobile, width/height from `REPORT_VIEWPORTS['lighthouse-mobile']`, `deviceScaleFactor: 1.75`, `disabled: false`
  - `onlyCategories` and `skipAudits` spread from the constants above

## Relationships
- Imports `REPORT_VIEWPORTS` from `scripts/e2e/viewports.ts`; only the screen width and height come from there.
- `scripts/lighthouse/collect.ts` is a graph neighbor; this file's exports (the flags builder and constants) are the settings it would consume when running Lighthouse.
- `tests/unit/scripts/lighthouse/chrome.spec.ts` is a graph neighbor; the module's pure-data design is meant to allow a unit test to pin the profile against Lighthouse's preset.

## Notes
- Throttling (`mobileSlow4G`, `simulate`) and the user agent come from Lighthouse's own mobile defaults; only the screen size is overridden.
- `deviceScaleFactor: 1.75` is Lighthouse's Moto G Power ratio; the `image-size-responsive` audit is calibrated to it, so changing it would skew that audit.
