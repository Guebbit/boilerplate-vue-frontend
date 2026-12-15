---
source: tests/cross-cutting/record-targets.spec.ts
generated_at: 2026-12-14T11:40:28.737001+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/cross-cutting/record-targets.spec.ts

## Purpose
A Vitest cross-cutting test that checks every staff page a module declares for a record points to a route the full build actually ships. The declarations are `auditTargets` and `eventTargets`. It guards against modules declaring targets that have no matching route.

## Key elements
- `router`: a real `vue-router` instance on memory history. It mounts `collectModuleRoutes(enabledModules)` as children of `/:locale` (with `RouterView`), so `hasRoute` answers as it does at runtime.
- `DECLARED`: a list of `[field, [type, routeName][]]` pairs.
  - `auditTargets` comes from `collectModuleAuditTargets(enabledModules)`.
  - `eventTargets` comes from `collectModuleEventTargets(enabledModules)`, with entries whose value is `false` filtered out.
- Test `finds targets to check`: a canary that asserts at least one target is declared overall. Kernel modules declare targets in every build, so zero means collection broke, not that the build is small.
- Test `%s each name a route the build ships`: runs once per field via `it.each`. For each `[type, routeName]` it asserts `router.hasRoute(routeName)` is `true`, with the message `type → routeName`.

## Relationships
This file has no dependency-graph neighbors. It is a standalone test that imports `collectModuleAuditTargets`, `collectModuleEventTargets` and `collectModuleRoutes` from `@/kernel/registry.ts` and `enabledModules` from `@/modules`, so it covers whichever modules the current build enables.

## Notes
- The module doc comment also says no route is missing for the record types the backend can send. The assertions only check that each declared target resolves to a route. They do not compare against backend types.
- A field declared by only one module can be empty in a stripped build. That is why the per-field test can pass with nothing to check, and the combined canary is the only non-emptiness check.
- Targets set to `false` in `eventTargets` are skipped.
