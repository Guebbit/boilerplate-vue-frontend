---
source: tests/unit/app/route-permission-types.spec.ts
source_sha256: 467012222154e1dfeae6544c0ed976e15369300dc6c01222f6b6e6262f234b36
context_sha256: 1db6f1e92515af6467e76d17917651897685b578d8c480dda6db78731674b2a0
generated_at: 2026-12-24T23:50:54.775844+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/app/route-permission-types.spec.ts

## Purpose
A compile-time type test for the `RoutePermission` type, which `can()` also uses according to the header comment. It checks that a (action, subject) pair no declared rule carries is rejected by the type system. The assertions are the `@ts-expect-error` lines. If one of them stops producing an error, `vue-tsc` fails. The runtime `expect` only confirms the array has three entries.

## Key elements
- `describe('RoutePermission')` with one test, `accepts a declared pair and refuses an undeclared one`.
- `declared: RoutePermission = ['readAll', 'Note']` is a valid pair and must compile.
- `wrongAction = ['ban', 'Note']` is marked `@ts-expect-error` because `ban` is not an action any rule carries on `Note`.
- `wrongSubject = ['read', 'Noet']` is marked `@ts-expect-error` because `Noet` is not a declared subject.
- `expect([...]).toHaveLength(3)` gives vitest a runtime assertion. It does not test the types.

## Relationships
- It imports the type `RoutePermission` from `@/app/guards/authentications`. This is the only dependency, and it is type-only.
- The graph lists no other neighbors.

## Notes
- The real checking happens in the type-check step (`vue-tsc`), not in vitest. Vitest passing alone does not prove the types are correct.
- The `// requires-module: notes` header marks the file as depending on the `notes` module. The content does not say how this marker is used.
- The `@ts-expect-error` comments must stay directly above the lines they cover.
