---
source: tests/e2e/specs/resilience.cy.ts
source_sha256: b48aa931056542905e1cec45238b6763349919089a4465c3d9c7e2f0bcd0bbc3
context_sha256: b16aed7059b08b112c54efd3bf21ba0f56b1376d27ca88139961362ec28725fa
generated_at: 2026-12-14T11:53:48.426165+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/e2e/specs/resilience.cy.ts

## Purpose
A Cypress spec holding the dataset-agnostic assertions for core pages. It names no counts, titles or prices. It checks that every core route renders its page, logs nothing unexpected, and doesn't scroll sideways. Value-based specs can't catch a broken image, a logged TypeError, or an overflowing table, so this spec covers them. It needs no random data, because a console spy and `document.body.scrollWidth` work against any dataset.

## Key elements
- `describe('Resilience')` – top-level suite. Its `beforeEach` runs `cy.visit('/en')` and then `cy.restore()`, which resets the demo backend with a plain request.
- `describe('every route renders, quietly, inside the viewport')` – groups four cases, one per access level:
  - **Public:** `/en` with `#home-page`, and the published note `/en/notes/published/65e1a0000000000000000e04` with `#note-published-page`. The note is seeded by the backend's demo scenario.
  - **Guest-only:** `/en/login` with `#login-page`, and `/en/signup` with `#signup-page`.
  - **Authenticated:** after `cy.loginAs('editor')`, `/en/profile` with `#profile-page` and `/en/notes` with `#notes-list-page`.
  - **Admin-only:** after `cy.loginAs('admin')`, `/en/admin` with `#admin-page` and `/en/users` with `#users-list-page`.
- `assertRouteIsHealthy(route, selector)` – imported helper that runs the per-route check.

## Relationships
- Imports `assertRouteIsHealthy` from `tests/support/e2e/resilience.ts`. Every case delegates to it, passing a route and its page-root selector.

## Notes
- The file is marked `// requires-module: none`. It covers only core routes, so it doesn't depend on the shop module being present.
- The route list is hand-written, not discovered from the router. Parameterised routes such as `products/:id/edit` and `error/:status/:message` are left out because they need parameters and a fixture. The list covers only routes reachable by clicking.
- Cypress already fails a test on an uncaught application exception, which covers "nothing threw". The helper adds the quieter failures: logged errors and layout overflow.
- The beforeEach and the login steps use the custom Cypress commands `cy.restore()` and `cy.loginAs(role)`, and the seeded note comes from the paired backend's demo scenario.
- The `cart`, `orders` and `products` modules carry the same two assertions in their own per-module `resilience.cy.ts` files, plus dataset-shaped cases such as empty lists, pagination and sparse records. The file also names `inventory` and `tasks` as having their own equivalent cases.
