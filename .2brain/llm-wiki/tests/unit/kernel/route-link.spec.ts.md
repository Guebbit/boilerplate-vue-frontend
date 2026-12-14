---
source: tests/unit/kernel/route-link.spec.ts
source_sha256: 9aaad82ac454a15e219a71bde9425e8366fa76a030736f28e88ab8e833d03122
context_sha256: 1db6f1e92515af6467e76d17917651897685b578d8c480dda6db78731674b2a0
generated_at: 2026-12-14T09:12:55.726591+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/kernel/route-link.spec.ts

## Purpose
Vitest unit tests for `linkIfRouted` and `localizedLinkIfRouted` from `@/kernel/route-link`. These helpers build a named router location only when the route exists in the current build, and are described as the general form of `signInLocation`'s own guard for route names that have no `dependsOn` coupling.

## Key elements
- `routerWith(names)` — test stub exposing only `hasRoute(name)`, which returns true for the given names.
- `describe('linkIfRouted')` covers four cases:
  - Returns `undefined` when the route is not present.
  - Returns `{ name, params }` when the route resolves.
  - Omits `params` entirely when none are passed.
  - Supports a `query` with no params, as in `AuditLog`, giving `{ name, query }`.
- `describe('localizedLinkIfRouted')` covers two cases:
  - Returns `undefined` when the route is not present.
  - Returns `{ name, params: { locale: <string> } }` when the route resolves. The test asserts only that `locale` is a string.

## Relationships
This file has no graph neighbors. Its only import under test is `@/kernel/route-link`, and the router is replaced by the minimal `hasRoute` stub, so no real router is involved.

## Notes
- The locale test does not check a specific locale value, only `expect.any(String)`.
- Route names in the tests (`OrderTarget`, `ProductsList`, `AuditLog`, `StaticPrivacy`) are only strings checked against the stub, so the tests do not depend on those routes existing.
