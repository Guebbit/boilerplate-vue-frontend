---
source: tests/cross-cutting/record-targets.spec.ts
source_sha256: a858116f2518ae4656178f80e2195acf80663066539db0934c838bbc1bcfaa7b
context_sha256: 1db6f1e92515af6467e76d17917651897685b578d8c480dda6db78731674b2a0
generated_at: 2026-12-24T23:45:21.587446+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/cross-cutting/record-targets.spec.ts

## Purpose
A Vitest spec that checks every staff-page route name that modules declare for records (`auditTargets` and `eventTargets`) is a route the full build actually registers. It builds the real app router from the enabled modules and asserts that `router.hasRoute` is true for each declared target.

## Key elements
- `router`: a memory-history `createRouter` with a single `/:locale` route (component `RouterView`). Its children are `collectModuleRoutes(enabledModules)`, so `hasRoute` answers as it does at runtime.
- `DECLARED`: a list of `[fieldName, [type, routeName][]]` pairs.
  - `auditTargets` comes from `collectModuleAuditTargets(enabledModules)`.
  - `eventTargets` comes from `collectModuleEventTargets(enabledModules)`, with entries whose value is `false` filtered out.
- Test `finds targets to check`: a canary that expects at least one declared target across both fields. Zero would mean the collection broke, because the kernel's own modules declare targets in every build.
- Test `%s each name a route the build ships` (`it.each(DECLARED)`): for each `[type, routeName]`, expects `router.hasRoute(routeName)` to be `true`. The failure message is `type → routeName`.

## Relationships
- The graph lists no neighbors for this file, so it has no tracked dependency-graph relationships.
- Its only inputs are imports: the `collect*` helpers from `@/kernel/registry.ts` and `enabledModules` from `@/modules`. These are not graph neighbors.

## Notes
- Because the test uses `enabledModules`, it covers whichever modules the build includes. A field that only one module declares can be empty in a stripped build, and the canary only requires one target in total.
- The module doc comment also says no route should be missing for the types the backend can send. The test only checks that declared targets resolve to routes. It doesn't compare them against backend types.
