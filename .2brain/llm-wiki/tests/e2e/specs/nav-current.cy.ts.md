---
source: tests/e2e/specs/nav-current.cy.ts
source_sha256: 691f00265bee09a36d2cd0544556a85154566f2f9e9cc8f4dec63ba0fffc8dfb
context_sha256: 69d719a4084c9d96dae574ec0da73f3d5e619960f4af08226b5b62f4594273fc
generated_at: 2026-12-14T11:53:34.436527+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/e2e/specs/nav-current.cy.ts

## Purpose
A Cypress end-to-end spec that checks the main navigation bar marks exactly one entry as the current page (`aria-current="page"`) on every route the bar lists. It guards against two regressions. Vuetify matches `v-btn` `to` links by prefix unless `exact` is set, so entries with nested paths could both claim the attribute. An entry rebuilt as a plain element would claim nothing. It runs for a guest and for staff (who see the most entries), at the desktop size where the bar shows its links.

## Key elements
- `NAV_LINKS`: the selector `nav[data-tour="nav-main"] a[href]`, which matches the desktop bar's links.
- `eachEntryIsTheOnlyCurrent()`: visits `/en` and collects the `href` of every nav link, asserting there is at least one. It then visits each `href` and asserts that exactly one link has `aria-current="page"` and that its `href` equals the visited route.
- `describe('navigation: the current page')`: sets the `desktop` viewport in `beforeEach` and contains two tests:
  - the guest test runs the check directly.
  - the staff test first calls `cy.loginAsFast('admin')`, then runs the check.

## Relationships
- Imports `applyViewport` from `tests/support/e2e/apply-viewport.ts` and calls `applyViewport('desktop')` before each test, so the bar renders its links.

## Notes
- The list of routes is read from the rendered bar at `/en`, so the test follows whatever entries the page shows and has no hardcoded route list.
- The staff test logs in after `beforeEach` has set the viewport. It visits `/en` again inside the shared helper, so the bar it reads is the one staff see.
