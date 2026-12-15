---
source: tests/unit/app/route-permission-types.spec.ts
source_sha256: 0a84b24acc31d9f89dfe5cebc62824022474647713959360b49fbc5a2d307b86
context_sha256: 1db6f1e92515af6467e76d17917651897685b578d8c480dda6db78731674b2a0
generated_at: 2026-12-14T12:12:25.938865+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/app/route-permission-types.spec.ts

## Purpose
A compile-time type test for the `RoutePermission` type (and, per the header comment, the `can()` function) from `@/app/guards/authentications`. It checks that a permission pair no declared rule carries is rejected by the type system. The real assertions are the `@ts-expect-error` lines. `vue-tsc` fails if one of them stops producing an error, so the check runs at type-check time rather than in Vitest.

## Key elements
- `describe('RoutePermission')` with one test, `accepts a declared pair and refuses an undeclared one`.
- `declared: RoutePermission = ['display', 'Note']` is a valid action/subject pair and must compile.
- `wrongAction = ['ban', 'Note']` is marked `@ts-expect-error` because `ban` is not an action any rule carries on `Note`.
- `wrongSubject = ['read', 'Noet']` is marked `@ts-expect-error` because `Noet` is not a declared subject.
- The runtime `expect(...).toHaveLength(3)` only keeps the variables in use. It checks nothing about the types.

## Relationships
- Imports only the type `RoutePermission` from `@/app/guards/authentications`. The file has no graph neighbors.
- The header comment says `can()` is covered too, but the test body only exercises `RoutePermission`.

## Notes
- The file starts with a `// requires-module: notes` marker. It presumably ties the test to the `notes` module, but the file doesn't say how the marker is used.
- Because the checks are type-level, running Vitest alone won't catch a regression. `vue-tsc` has to include this file.
- If the declared rules change (for example `display` on `Note` is removed), the `declared` line will fail to compile and the test must be updated.
