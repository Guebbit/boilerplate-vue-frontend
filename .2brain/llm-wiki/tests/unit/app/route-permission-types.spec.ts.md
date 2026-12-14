---
source: tests/unit/app/route-permission-types.spec.ts
source_sha256: 0a84b24acc31d9f89dfe5cebc62824022474647713959360b49fbc5a2d307b86
context_sha256: 1db6f1e92515af6467e76d17917651897685b578d8c480dda6db78731674b2a0
generated_at: 2026-12-14T08:58:10.600026+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/app/route-permission-types.spec.ts

## Purpose
A compile-time type test for the `RoutePermission` type (and, per the header comment, the `can()` function) from the app's authentication guards. It checks that a `[action, subject]` pair no declared rule carries is rejected by the type system. The real assertions are the `@ts-expect-error` comments: `vue-tsc` fails if one of those lines stops producing a type error.

## Key elements
- `describe('RoutePermission')` / `it('accepts a declared pair and refuses an undeclared one')`: the only test.
- `declared`: `['display', 'Note']`, a valid `RoutePermission` that must compile without error.
- `wrongAction`: `['ban', 'Note']`, marked `@ts-expect-error` because `ban` is not an action any rule carries on `Note`.
- `wrongSubject`: `['read', 'Noet']`, marked `@ts-expect-error` because `Noet` is not a declared subject.
- The runtime `expect(...).toHaveLength(3)` only keeps the variables in use. It checks nothing about permissions.

## Relationships
- Imports the type `RoutePermission` from `@/app/guards/authentications`. This is a type-only import, so nothing from that module runs at test time.
- No other graph neighbors.

## Notes
- The checking happens in `vue-tsc`, not in the Vitest run. Vitest passes regardless of the types.
- If the permission rules change so that `ban` on `Note`, or the subject `Noet`, becomes valid, the `@ts-expect-error` lines become unused and the type check fails. Update or remove them in that case.
- The `// requires-module: notes` header marks the file as depending on the `notes` module. The file doesn't show how this marker is consumed.
- The header comment says `can()` is covered too, but this file only exercises the `RoutePermission` type.
