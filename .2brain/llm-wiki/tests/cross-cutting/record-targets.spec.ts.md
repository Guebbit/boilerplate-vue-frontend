---
source: tests/cross-cutting/record-targets.spec.ts
source_sha256: a858116f2518ae4656178f80e2195acf80663066539db0934c838bbc1bcfaa7b
context_sha256: 1db6f1e92515af6467e76d17917651897685b578d8c480dda6db78731674b2a0
generated_at: 2026-12-14T08:41:40.900116+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/cross-cutting/record-targets.spec.ts

## Purpose
A Vitest spec that checks every staff page a module declares for a record, via `auditTargets` and `eventTargets`, is a route the full build actually ships. It builds the real app router, so `hasRoute` answers as it does at runtime. This catches a declared target that points at a route name which doesn't exist.

## Key elements
- `router`: a `vue-router` router on `createMemoryHistory()`. It has one `/:locale` route (component `RouterView`) whose children come from `collectModuleRoutes(enabledModules)`.
- `DECLARED`: a constant of `[fieldName, entries]` pairs for `auditTargets` and `eventTargets`.
  - Entries come from `collectModuleAuditTargets` and `collectModuleEventTargets`, each applied to `enabledModules`.
  - For `eventTargets`, entries whose value is `false` are filtered out.
  - Each entry is `[type, routeName]`.
- `describe('declared record targets')` contains two tests:
  - `finds targets to check`: a canary asserting at least one target is declared overall. The kernel's own modules always declare targets, so zero would mean the collection is broken, not that the build is small.
  - `%s each name a route the build ships` (`it.each(DECLARED)`): for each field, asserts `router.hasRoute(routeName)` is true for every declared entry. The failure message reads `type → routeName`.

## Relationships
No graph neighbors are listed, so no dependency-graph interactions are documented. The file imports `collectModuleAuditTargets`, `collectModuleEventTargets` and `collectModuleRoutes` from the kernel registry, and `enabledModules` from the modules index, but these are not graph neighbors.

## Notes
- The test only checks that declared targets resolve to routes. The module doc's claim that none is missing for backend-sendable types isn't asserted by anything visible here.
- Because the check runs against `enabledModules`, a stripped build can legitimately have an empty list for a field that only one module declares. The canary therefore checks the combined total, not each field.
