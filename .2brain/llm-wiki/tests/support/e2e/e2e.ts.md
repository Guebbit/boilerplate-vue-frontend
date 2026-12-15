---
source: tests/support/e2e/e2e.ts
source_sha256: eac98d77c7d0c467d560406fb23ef8c712f6f22378d508853015d44f5838bb62
context_sha256: 8d929e7de378bb13dcf172b6829e23f7d3d7ff9b3a2b467bbf236373551bbe2a
generated_at: 2026-12-14T11:56:45.848643+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/support/e2e/e2e.ts

## Purpose
Cypress E2E support entry point. It loads the plugins and support modules every spec needs, registers tag filtering, and installs global hooks: an exception filter and a per-test reset of cookies and session storage.

## Key elements
- **Plugin imports**
  - `cypress-axe` adds accessibility checks.
  - `cypress-real-events` adds `cy.realPress()` and related commands, which send keystrokes through the Chrome DevTools Protocol. A real Tab moves focus the way a visitor's Tab does. Cypress' simulated `.type('{tab}')` does not, and `keyboard.cy.ts` depends on this.
- **`registerCypressGrep()`** (from `@cypress/grep`) enables tag filtering such as `it('…', { tags: '@smoke' }, …)`. The comment points to `cypress.config.ts` `expose` for the setup.
- **Side-effect imports** of `./scenario`, `./commands`, `./fixtures`, `./journey`, `./touch`, `./design-capture` and `./layout-checks`. They register the project's custom commands and helpers.
- **`Cypress.on('uncaught:exception')`** returns `false` only when the error message contains `ResizeObserver loop`. This is Chromium's harmless "undelivered notifications" error, which can appear when a Vuetify menu opens inside a dialog. All other uncaught errors still fail the test.
- **Global `beforeEach`**:
  - clears cookies;
  - sets `analyticsConsent=denied`;
  - clears all session storage.

## Relationships
- It imports each of `scenario.ts`, `commands.ts`, `fixtures.ts`, `journey.ts`, `touch.ts`, `design-capture.ts` and `layout-checks.ts` for side effects, so those modules load before any spec runs. It exports nothing and holds no logic from them.

## Notes
- The `analyticsConsent=denied` cookie keeps the Umami consent banner from shifting pages and visual baselines. The comment says it means no tracker and `Analytics-Consent: false` on every request. A spec that tests consent must clear or override the cookie itself.
- The ResizeObserver exemption is deliberately narrow, so don't broaden it.
