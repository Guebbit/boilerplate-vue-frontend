---
source: tests/unit/kernel/route-link.spec.ts
source_sha256: 9aaad82ac454a15e219a71bde9425e8366fa76a030736f28e88ab8e833d03122
context_sha256: 1db6f1e92515af6467e76d17917651897685b578d8c480dda6db78731674b2a0
generated_at: 2026-12-14T12:28:21.886879+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/kernel/route-link.spec.ts

## Purpose
Vitest unit tests for `linkIfRouted` and `localizedLinkIfRouted` from `@/kernel/route-link` (`src/kernel/route-link.ts`). These helpers are described as the general form of `signInLocation`'s own guard, for route names that have no `dependsOn` coupling to back them. They return a router location only if the build actually ships the named route.

## Key elements
- `routerWith(names)` — local stub router exposing only `hasRoute(name)`, which returns true for the given names.
- `describe('linkIfRouted')` covers:
  - Returns `undefined` when the route is not registered.
  - Returns `{ name, params }` when the route resolves.
  - Omits `params` entirely when none are given.
  - Supports a `query` (4th argument) alongside or instead of `params`, e.g. `AuditLog` with `{ target: 'o1' }`, producing `{ name, query }`.
- `describe('localizedLinkIfRouted')` covers:
  - Returns `undefined` when the route is not registered.
  - Returns `{ name, params: { locale: <string> } }` when the route resolves. The test asserts only that `locale` is some string.

## Relationships
Imports only the module under test (`@/kernel/route-link`) and `vitest`. There are no other graph neighbors.

## Notes
- Signature as used: `linkIfRouted(router, name, params?, query?)` and `localizedLinkIfRouted(router, name)`.
- The router is a minimal stub, so the tests depend only on `hasRoute`, not on a real vue-router instance.
- The locale value is not pinned to a specific locale.
