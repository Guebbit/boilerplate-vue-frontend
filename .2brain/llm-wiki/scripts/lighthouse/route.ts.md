---
source: scripts/lighthouse/route.ts
source_sha256: dae3a31cb0ac9a7b32cd8c6b23c69566f85f0a91fdc44824bad17360a06865d2
context_sha256: 5fcbf1bd067daf98ba55bd819f1dd8e3ca0d26c6fe55c66fd81369e848706aa1
generated_at: 2026-12-14T09:43:27.897921+00:00
model: claude-code:claude-sonnet-5-5
---

# scripts/lighthouse/route.ts

## Purpose
Resolves a Lighthouse case's route by replacing `{subject:<name>}` placeholders with row ids that the backend publishes at `/__test/scenario`. For example, `{subject:product.rich}` becomes that row's id. The module is pure: it does no I/O and only transforms strings.

## Key elements
- `PLACEHOLDER` (internal): the regex `/\{subject:([^}]+)\}/g`. It matches `{subject:<guarantee name>}` and captures the name.
- `resolveRoute(route, subjects)` (exported): replaces every placeholder in `route` using `subjects`, a read-only map from guarantee name to row id. It returns the filled route.
  - It throws an `Error` if a placeholder names a subject missing from `subjects`. The message includes the route, the missing name, and the published names (or `none`).

## Relationships
- `scripts/lighthouse/collect.ts` is a graph neighbor. The file content doesn't show how the two interact, but this module's doc comment says it exists to resolve a case's route from the backend's `/__test/scenario` subjects.
- `tests/unit/scripts/lighthouse/route.spec.ts` is the unit test for this module. It is practical to test because the module is pure.

## Notes
- Every placeholder in the route is replaced, not just the first, because `replaceAll` is used with a global regex.
- A route with no placeholders is returned unchanged.
- The lookup treats `subjects` as a `Partial<Record<string, string>>`, so a missing key is detected as `undefined` rather than silently typed as a string.
