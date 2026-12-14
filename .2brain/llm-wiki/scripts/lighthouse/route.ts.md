---
source: scripts/lighthouse/route.ts
source_sha256: dae3a31cb0ac9a7b32cd8c6b23c69566f85f0a91fdc44824bad17360a06865d2
context_sha256: 5fcbf1bd067daf98ba55bd819f1dd8e3ca0d26c6fe55c66fd81369e848706aa1
generated_at: 2026-12-14T07:55:46.040279+00:00
model: claude-code:claude-sonnet-5-5
---

# scripts/lighthouse/route.ts

## Purpose
Resolves a Lighthouse case's route by replacing `{subject:<name>}` placeholders with row ids that the backend publishes at `/__test/scenario`. For example, `{subject:product.rich}` becomes that row's id. The module is pure: it does no I/O and only transforms strings.

## Key elements
- `PLACEHOLDER` (private): the regex `/\{subject:([^}]+)\}/g`. It matches `{subject:<guarantee name>}` and captures the name.
- `resolveRoute(route, subjects)` (exported): replaces every placeholder in `route` with `subjects[name]`.
  - `subjects` is a read-only map from guarantee name to row id.
  - It throws an `Error` if a placeholder names a subject missing from `subjects`. The message includes the route, the missing name, and the published names (or `none` if there are none).

## Relationships
- `scripts/lighthouse/collect.ts` is a graph neighbor. The file doesn't show how the two interact, but the doc comment describes a case's route being resolved against the backend's subjects.
- `tests/unit/scripts/lighthouse/route.spec.ts` is the unit test for this module.

## Notes
- A route with no placeholders is returned unchanged.
- The lookup casts `subjects` to `Partial<Record<string, string>>` so a missing key is detected as `undefined`.
- The error lists the published subject names, which makes a typo in a case's route easy to spot.
