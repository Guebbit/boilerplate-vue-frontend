---
source: tests/support/e2e/e2e.ts
source_sha256: eac98d77c7d0c467d560406fb23ef8c712f6f22378d508853015d44f5838bb62
context_sha256: 8d929e7de378bb13dcf172b6829e23f7d3d7ff9b3a2b467bbf236373551bbe2a
generated_at: 2026-12-14T08:47:21.013623+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/support/e2e/e2e.ts

## Purpose
Cypress e2e support entry point. It loads plugins and the project's support modules, registers tag filtering, and sets global per-test defaults (uncaught-exception handling, clean cookies/storage, analytics consent denied) so every spec starts from the same neutral state.

## Key elements
- **Plugin imports**
  - `cypress-axe` adds accessibility checks.
  - `cypress-real-events` adds `cy.realPress()` and similar commands. They send keystrokes through the Chrome DevTools Protocol, so Tab moves focus like a real visitor's Tab. Cypress' simulated `.type('{tab}')` does not.
- **`registerCypressGrep()`** from `@cypress/grep` enables tag filtering such as `it('…', { tags: '@smoke' }, …)`. The config lives in `cypress.config.ts` under `expose`.
- **Support module imports** (side-effect only): `./scenario`, `./commands`, `./fixtures`, `./journey`, `./touch`, `./design-capture`, `./layout-checks`.
- **`Cypress.on('uncaught:exception', …)`** returns `false` only when the error message contains `ResizeObserver loop`, so Cypress does not fail the test on that error. Every other uncaught error still fails the test.
- **Global `beforeEach`**:
  - `cy.clearCookies()`
  - `cy.setCookie('analyticsConsent', 'denied')`
  - `cy.clearAllSessionStorage()`

## Relationships
- Imports `commands.ts`, `fixtures.ts`, `journey.ts`, `touch.ts`, `design-capture.ts`, `layout-checks.ts` and `scenario.ts` purely for their side effects, such as registering custom commands and helpers. Specs get all of them by loading this one file.
- The `analyticsConsent` cookie it sets is the default that consent-focused specs clear or override.

## Notes
- The ResizeObserver exception is ignored because Chromium raises it when a layout settles over two frames, for example a Vuetify menu opening inside a dialog. The platform treats it as harmless.
- Consent is set to `denied` in every test. This stops the Umami consent banner from shifting pages and visual baselines. With denial, no tracker runs and requests carry `Analytics-Consent: false`.
- The cookies are cleared first and the consent cookie is set afterwards, so a spec's own cookies set in its own hooks or tests run after this default.
- Import order is: plugins, then `./scenario`, then the other support modules, then `registerCypressGrep()`.
