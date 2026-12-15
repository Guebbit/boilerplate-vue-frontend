---
source: tests/unit/app/router/router-prose-pages.spec.ts
generated_at: 2026-12-14T12:13:39.417317+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/app/router/router-prose-pages.spec.ts

## Purpose
A Vitest unit spec, split out of `router-core.spec.ts`, that checks the router resolves the static prose pages (terms, privacy, legal) to the expected route names. It exists because those names are computed (`'Static' + page[0].toUpperCase() + page.slice(1)`) and all navigation to them is by name. A typo in that expression, such as `StaticLegal` becoming `Staticlegal`, would pass TypeScript and only show up as a dead link.

## Key elements
- **`// requires-module: account, site` header**: declares that the file needs both modules. Terms is routed by `account` and privacy by `site`. The router-wiring tests need only notes.
- **Mocks**
  - `src/app/guards/authentications.ts` (imported as `@/app/guards/authentications.ts`): `tryRestoreAuth` resolves, and `enforceRouteAccess` returns `undefined`, so route enforcement is let through.
  - `src/infrastructure/observability/store.ts` (imported as `@/infrastructure/observability/store.ts`): `useObservabilityStore` returns a `captureException` stub.
- **`loadRouter()`**: calls `vi.resetModules()`, dynamically imports `@/app/router`, pushes `/`, waits for `isReady()`, and returns the router. Each test gets a fresh router, because the router holds navigation state and history is global.
- **`beforeAll`**: imports `@/app/router` once with a 60s timeout. This pays the module-graph cost (Vuetify included) outside any test's budget.
- **`beforeEach`**: sets a new Pinia, clears mocks, and resets `history` to `/`.
- **`describe('static prose pages')`**: an `it.each` over `terms → StaticTerms`, `privacy → StaticPrivacy` and `legal → StaticLegal`. Each case pushes `/en/<page>` and asserts `router.currentRoute.value.name` equals the expected name.

## Relationships
No graph neighbors. It imports `@/app/router` as the unit under test and mocks the auth guard and observability store modules by path. It uses `vitest` and `pinia` directly.

## Notes
- Routes are pushed under the `/en/` locale prefix.
- The terms and privacy routes come from their modules and are spliced into the router. That is why the `account` and `site` modules must be present.
- Only route names are asserted. Guard behaviour is bypassed by the mocks.
