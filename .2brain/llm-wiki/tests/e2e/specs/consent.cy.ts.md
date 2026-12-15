---
source: tests/e2e/specs/consent.cy.ts
source_sha256: d02d0b58536922a10c2a3998bca31cf20adb617154f52e4103988e4dbadc8dde
context_sha256: 1db6f1e92515af6467e76d17917651897685b578d8c480dda6db78731674b2a0
generated_at: 2026-12-14T11:43:02.253980+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/e2e/specs/consent.cy.ts

## Purpose
Cypress end-to-end spec for the analytics consent banner. It checks that Umami's tracker script is not loaded before the visitor says yes, that declining keeps it out, and that the footer's "Privacy choices" link lets a visitor change their mind. It only means something in a build where Umami is configured. Otherwise the banner never appears and each test skips itself.

## Key elements
- `TRACKER` is the selector `script[data-website-id]`. It matches the tag Umami's loader injects, identified by an attribute only that tag sets.
- `beforeEach` clears cookies and visits `/en`. It waits for `#home-page`, then calls `this.skip()` if `[data-test=analytics-consent-banner]` is absent. A comment says the global hook answers "denied" for every spec, so this spec overrides that and starts as a first-time visitor.
- Tests in `describe('Analytics consent')`:
  - **asks first and loads no tracker before an answer**: the banner is visible and `TRACKER` does not exist.
  - **loads the tracker after Accept**: clicking `analytics-consent-accept` removes the banner and `TRACKER` appears.
  - **keeps the tracker out after Decline, across a reload**: after clicking `analytics-consent-decline` and reloading, there is no banner and no `TRACKER`.
  - **lets a visitor who accepted withdraw through "Privacy choices"**: after Accept, clicking `privacy-choices-link` shows the banner again. Declining then sets `localStorage['umami.disabled']` to `'1'`, and after a reload `TRACKER` is gone.

## Relationships
No graph neighbors. The spec relies on `data-test` hooks in the app (`analytics-consent-banner`, `-accept`, `-decline`, `privacy-choices-link`) and on a global hook, defined elsewhere, that pre-answers consent as denied. The file header declares `requires-module: none`.

## Notes
- The skip uses `function () { ... this.skip() }` rather than an arrow function, so Mocha's `this` context is available.
- The skip check looks only at the banner's presence in the DOM. A build without Umami therefore skips these tests instead of failing them.
- The withdraw test relies on the `umami.disabled` localStorage key as the opt-out signal.
