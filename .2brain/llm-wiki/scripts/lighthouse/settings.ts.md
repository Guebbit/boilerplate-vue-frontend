---
source: scripts/lighthouse/settings.ts
source_sha256: e25ea6d0e303025ba6cf79618fc06d88b2bca85c962db65fed2eb140222d679b
context_sha256: ca31e2aa02b75a9999e06434744d3ef55215fe3cbd88c74902b0fd060d216247
generated_at: 2026-12-14T09:43:57.571128+00:00
model: claude-code:claude-sonnet-5-5
---

# scripts/lighthouse/settings.ts

## Purpose
Pure-data module that defines what Lighthouse is told to run: the mobile phone profile, the audited categories, skipped audits, and the flags that keep it quiet. It is kept free of side effects so a unit test can pin the profile against Lighthouse's own preset. The module header cites the reasoning (decisions D2 and D4) in a separate docs page.

## Key elements
- `CATEGORIES` – `['performance', 'best-practices', 'seo']` (as const). Accessibility is deliberately excluded because the axe-core sweep already covers it more thoroughly.
- `SKIPPED_AUDITS` – `['cache-insight']` (as const). Skipped because it would grade the preview server's caching rather than the app's; nginx owns cache headers (`docker/nginx.conf`).
- `lighthouseFlags(port)` – builds the flags object for one `lighthouse(url, flags, config, page)` call, typed as `Flags & Pick<CliFlags, 'enableErrorReporting'>`. `port` is the DevTools port of the Chrome the runner launched. It sets:
  - `output: 'html'`, `logLevel: 'error'`, `enableErrorReporting: false` (explicitly disables Sentry reporting)
  - `formFactor: 'mobile'`, `throttlingMethod: 'simulate'`
  - `screenEmulation`: mobile, `disabled: false`, `deviceScaleFactor: 1.75` (Lighthouse's Moto G Power ratio, which `image-size-responsive` is calibrated to), with width and height from `REPORT_VIEWPORTS['lighthouse-mobile']`
  - `onlyCategories` and `skipAudits` copied from the constants above

## Relationships
- `scripts/e2e/viewports.ts` – supplies `REPORT_VIEWPORTS['lighthouse-mobile']`, the only source of the screen width and height.
- `scripts/lighthouse/collect.ts` – the runner side; it launches Chrome and passes its DevTools port to `lighthouseFlags`.
- `tests/unit/scripts/lighthouse/chrome.spec.ts` – the unit test that can pin this profile to Lighthouse's own preset.

## Notes
- Throttling (`mobileSlow4G`) and user agent come from Lighthouse's own mobile defaults; only the screen size is overridden here.
- The `as const` arrays are spread into new arrays in `lighthouseFlags`, so the returned flags hold mutable copies.
