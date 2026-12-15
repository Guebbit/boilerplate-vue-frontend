---
source: tests/unit/scripts/module-manifest.spec.ts
generated_at: 2026-12-15T05:39:31.798422+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/scripts/module-manifest.spec.ts

## Purpose
Vitest unit spec for `scripts/module-manifest.ts`, which loads each module's tier and `dependsOn` and walks the dependency graph. It uses a scratch `src/modules` tree to test the loader's refusals and fixture graphs to test the cycle check. The real module tree is asserted in the module-groups cross-cutting spec. `eslint.config.ts` walks the real graph at lint time.

## Key elements
- `root` and `addModule(name, yaml?)` — a temp directory created per case in `beforeEach` and removed in `afterEach`. `addModule` creates a module folder and writes the module's manifest YAML file only when `yaml` is given.
- `describe('loadModuleManifest')` — checks that:
  - It reads the tier and `dependsOn`. A module with no `dependsOn` is left out of `edges`.
  - Free-form tags are accepted beside the tier tag. A non-string tag gives the problem `Module "cart" has a "tags" that is not a list of strings.`
  - `tier:empty` is accepted.
  - A module folder with no manifest YAML file gives the problem `Module "cart" has no module.yaml.` and no tier.
  - A table-driven (`it.each`) case covers an unknown tier, no tier tag, no tags at all, and two tier tags. Each gives the same "must have exactly one tier tag … (tier:empty | tier:core | tier:shop)" problem and no tier entry.
- `describe('assertAcyclicModuleEdges')` — checks that:
  - The real `moduleDependsOn` graph passes.
  - Direct cycles and longer cycles (a→b→c→a) throw `dependsOn has a cycle`.
  - A value that names no FE folder (a backend-only module, e.g. `account: ['addresses']`) is allowed.
  - A diamond (a shared dependency) is not a cycle.

## Relationships
- Imports `assertAcyclicModuleEdges`, `loadModuleManifest` and `moduleDependsOn` from `scripts/module-manifest.ts`, and exercises all three.
- `loadModuleManifest(root)` returns `{ tiers, edges, problems }`, which the tests assert on.
- The `moduleDependsOn` test runs against the real graph, so a real cycle in that graph fails this spec.

## Notes
- Loader problems are collected in `manifest.problems` as messages. They are not thrown. A module with a tier problem is omitted from `tiers`.
- Cycle detection throws, and the tests match only the `dependsOn has a cycle` message text.
