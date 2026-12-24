---
source: tests/unit/app/route-permission-types.spec.ts
source_sha256: 467012222154e1dfeae6544c0ed976e15369300dc6c01222f6b6e6262f234b36
context_sha256: 1db6f1e92515af6467e76d17917651897685b578d8c480dda6db78731674b2a0
generated_at: 2026-12-24T04:21:50.021876+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/app/route-permission-types.spec.ts

## Purpose
A compile-time type test for the `RoutePermission` type exported from `@/app/guards/authentications`. It checks that the type accepts action/subject pairs that a declared rule carries and refuses pairs that no rule carries. The header comment also names `can()` as covered by this check, but the file contains no `can()` assertion.

## Key elements
- `describe('RoutePermission')` with a single test, `accepts a declared pair and refuses an undeclared one`.
- `declared`: `['readAll', 'Note']`, which must type-check.
- `wrongAction`: `['ban', 'Note']`, marked `@ts-expect-error` because `ban` is not an action any rule carries on `Note`.
- `wrongSubject`: `['read', 'Noet']`, marked `@ts-expect-error` because `Noet` is not a declared subject.
- The runtime `expect(...).toHaveLength(3)` only keeps the variables in use. It is not the real assertion.

## Relationships
- Imports only the type `RoutePermission` from `@/app/guards/authentications`. No other files in the graph interact with it.

## Notes
- The real assertions are the `@ts-expect-error` lines. `vue-tsc` fails if one of them stops producing an error, for example if the type is loosened to accept any string pair. Running vitest alone won't catch that.
- The `// requires-module: notes` header marks the test as depending on the `notes` module. The file doesn't say how that marker is used.
