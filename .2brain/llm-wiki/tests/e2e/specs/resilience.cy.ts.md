---
source: tests/e2e/specs/resilience.cy.ts
source_sha256: 10838c2b7d20e578ee46b2416590951079dcdad104378ffeeab0ce87dd8e2bd0
context_sha256: b16aed7059b08b112c54efd3bf21ba0f56b1376d27ca88139961362ec28725fa
generated_at: 2026-12-14T08:45:05.031768+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/e2e/specs/resilience.cy.ts

## Purpose

A Cypress spec holding the dataset-agnostic assertions for core pages. It names no counts, titles or prices. It checks that each core route renders its page, logs nothing unexpected to the console, and does not scroll sideways. Exact-value specs can miss broken images, logged TypeErrors and overflowing tables, and this spec exists to catch those. The `cart`, `orders` and `products` modules carry the same two assertions in their own `src/modules/<name>/tests/e2e/resilience.cy.ts`, alongside dataset-specific cases.

## Key elements

- `describe('Resilience')`: top-level suite. Its `beforeEach` runs `cy.visit('/en')` and then `cy.restore()` to reset the demo backend, so every case starts from a rendered app.
- `describe('every route renders, quietly, inside the viewport')`: the nested suite with three cases:
  - Public routes: `/en` (`#home-page`) and `/en/notes/published/65e1a0000000000000000e04` (`#note-published-page`).
  - Guest-only route: `/en/login` (`#admin-key-page`).
  - Authenticated route: `cy.loginAs('admin')`, then `/en/notes` (`#notes-list-page`).
- `assertRouteIsHealthy(route, selector)`: imported helper that performs each per-route check.
- The `// requires-module: none` header marks the spec as needing no optional module.

## Relationships

- Imports `assertRouteIsHealthy` from `tests/support/e2e/resilience.ts`. That is the only direct dependency, and the spec delegates all per-route assertions to it.
- The helper's code is not shown here, so this page doesn't say how it implements the console and sideways-scroll checks.

## Notes

- The route list is hand-written, not discovered from the router. Parameterised routes such as `products/:id/edit` and `error/:status/:message` need fixtures, so they are left out. The list covers only routes reachable by clicking.
- The published-note ID is seeded by the paired backend's demo scenario (a `welcome` entry in its notes scenario). The test depends on that seed.
- Cypress already fails a test on an uncaught application exception. The helper adds checks for caught-and-logged errors and for layout overflow.
- The spec deliberately avoids randomised data, because a failure on generated data could not be reproduced.
