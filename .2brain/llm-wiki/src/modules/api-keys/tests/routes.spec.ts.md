---
source: src/modules/api-keys/tests/routes.spec.ts
source_sha256: 2a9191185323eb7106a7e1c2404c3d313b013438d41f67e0b99116c19008851a
context_sha256: 05ae96fc1c7f192e1f716d955bce836c81625352afe2a6f9bf6ed70ad2207e46
generated_at: 2026-12-14T10:40:24.558805+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/api-keys/tests/routes.spec.ts

## Purpose
A Vitest spec that pins the `meta.access` and `meta.can` values declared by each api-keys route. It checks the module's raw route records directly, so it needs neither a resolved router, the locale prefix, nor the rest of the app. The expected values are written out literally instead of derived, because a route that quietly loses `meta.access` looks the same as a public one. It lives with the module because it records facts about this domain.

## Key elements
- `byName(name)`: helper that finds a `RouteRecordRaw` in the imported `routes` array by its `name`. It returns `undefined` if none matches.
- `describe('api-keys route access')`: the single test suite.
- Parameterised `it.each` test: for each `[name, access, action, subject]` row, it asserts the route exists, `meta.access` equals the expected value, and `meta.can` equals `[action, subject]`. The rows are:
  - `ApiKeysList`: `auth`, `read`, `ApiKey`
  - `ApiKeyCreate`: `auth`, `create`, `ApiKey`
- Exhaustiveness test: asserts the sorted list of all route names equals exactly `['ApiKeysList', 'ApiKeyCreate']`. A new route added without an access decision therefore fails the test.

## Relationships
- Imports the default export (the route record array) from `../routes` (`src/modules/api-keys/routes.ts`). That array is the only code under test.
- Imports only the `RouteRecordRaw` type from `vue-router`, for typing, and does not create a router.

## Notes
- Adding a route to `routes.ts` requires adding a row to the `it.each` table. Otherwise the exhaustiveness test fails.
- The tests look routes up by `name`, so renaming a route also breaks them.
- The module header points to `docs/understand/modules.md` for the convention of keeping such tests inside the module.
