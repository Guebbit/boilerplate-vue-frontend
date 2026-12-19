---
source: tests/cross-cutting/record-targets.spec.ts
generated_at: 2026-12-19T06:28:00.781889+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/cross-cutting/record-targets.spec.ts

## Purpose
A Vitest spec that checks every staff-page route name that a module declares for a record (`auditTargets` and `eventTargets`) is a route the full build actually registers. It guards against modules pointing at routes that don't exist. The module doc also states the aim that no route is missing for the record types the backend can send. The test only checks the declared names, not backend type coverage.

## Key elements
- **`router`**: a real vue-router instance on memory history. It has a `/:locale` parent using `RouterView`, and its children come from `collectModuleRoutes(enabledModules)`. This makes `hasRoute` behave as it does at runtime.
- **`DECLARED`**: a constant of `[fieldName, [type, routeName][]]` pairs for `auditTargets` and `eventTargets`. It is built with `collectModuleAuditTargets` and `collectModuleEventTargets` over `enabledModules`. Event-target entries whose value is `false` are filtered out.
- **`finds targets to check`**: a canary test asserting that at least one target is declared overall. The kernel's own modules always declare targets, so an empty result means collection broke rather than that the build is small.
- **`%s each name a route the build ships`**: an `it.each` over `DECLARED`. For each `type → routeName` it asserts `router.hasRoute(routeName)` is `true`.

## Relationships
- It has no related files in the dependency graph.
- It imports `collectModuleAuditTargets`, `collectModuleEventTargets` and `collectModuleRoutes` from `@/kernel/registry.ts`, and `enabledModules` from `@/modules`. The module set `enabledModules` is the current build's modules.

## Notes
- The tests run against whichever modules are enabled in the current build. A field that only one module declares can legitimately be empty in a stripped build, so the per-field check can pass with no entries. The canary only requires at least one target across both fields.
- Targets set to `false` in `eventTargets` are skipped, since that value means no route is declared.
