---
source: tests/e2e/specs/nav-current.cy.ts
source_sha256: 691f00265bee09a36d2cd0544556a85154566f2f9e9cc8f4dec63ba0fffc8dfb
context_sha256: 69d719a4084c9d96dae574ec0da73f3d5e619960f4af08226b5b62f4594273fc
generated_at: 2026-12-14T08:44:54.276936+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/e2e/specs/nav-current.cy.ts

## Purpose
Cypress end-to-end spec verifying that the main navigation bar marks exactly one entry as the current page (`aria-current="page"`) on every route it lists. This guards against two regressions: entries with nested paths both claiming the attribute (Vuetify's `v-btn` with `to` matches by prefix unless `exact` is set), and entries rebuilt as plain elements that claim nothing. It runs for a guest and for staff (who see the most entries) at the desktop viewport, where the bar shows its links.

## Key elements
- `NAV_LINKS` — selector `nav[data-tour="nav-main"] a[href]` for the desktop bar's links.
- `eachEntryIsTheOnlyCurrent()` — visits `/en`, collects the `href` of every nav link (requiring at least one), then visits each `href` and asserts that exactly one `NAV_LINKS` element has `aria-current="page"` and that its `href` equals the visited one.
- `describe('navigation: the current page')` — sets the desktop viewport in `beforeEach` and contains two tests:
  - Guest: runs `eachEntryIsTheOnlyCurrent()` directly.
  - Staff: calls `cy.loginAsFast('admin')` first, then runs the same check.

## Relationships
- `tests/support/e2e/apply-viewport.ts` — imports `applyViewport`, called as `applyViewport('desktop')` before each test so the nav links are rendered.

## Notes
- The link list is read from the `/en` page, so the check only covers routes visible there for the given role.
- Matching on `href` equality means a link's `href` must exactly equal the route visited.
- `cy.loginAsFast` is a custom Cypress command not defined in this file.
