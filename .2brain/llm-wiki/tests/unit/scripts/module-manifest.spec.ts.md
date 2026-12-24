---
source: tests/unit/scripts/module-manifest.spec.ts
source_sha256: 2e870840efe0b57fd104307ff2c6f43143cb9a941786a573f33e20601b0378fe
context_sha256: cdd0d50eb76a4e0476c87db72519f98a7b7f92a9d8767bb9efb753458ea4bf5d
generated_at: 2026-12-24T04:28:20.583632+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/scripts/module-manifest.spec.ts

## Purpose
Vitest unit spec for `scripts/module-manifest.ts`, which loads every module's tier and `dependsOn` and walks the dependency graph. The loader's refusals are exercised against a scratch `src/modules` tree built in the OS temp dir. The cycle check is exercised against fixture graphs. The real module tree is asserted elsewhere, in the module-groups cross-cutting spec. `eslint.config.ts` also walks the real graph at lint time.

## Key elements
- `root`, `addModule(name, yaml?)` — a fresh temp directory per case (`beforeEach` creates it with `mkdtempSync`, `afterEach` removes it). `addModule` creates a module folder and writes `module.yaml` only when `yaml` is given.
- `describe('loadModuleManifest')`:
  - Reads the tier and `dependsOn` into `manifest.tiers` and `manifest.edges`. A module with no `dependsOn` is left out of `edges`.
  - Accepts free-form tags beside the tier tag. A non-string tag produces a `"tags" that is not a list of strings` problem, and that module is left out of `tiers`.
  - Accepts `tier:empty`.
  - Reports `Module "<name>" has no module.yaml.` for a folder without one.
  - A parameterised case (`it.each`) covers four inputs: an unknown tier, no tier tag, no tags at all, and two tier tags. Each yields the same problem message, "must have exactly one tier tag … (tier:empty | tier:core | tier:shop)", and no `tiers` entry.
- `describe('assertAcyclicModuleEdges')`:
  - The real `moduleDependsOn` graph passes.
  - A direct cycle (`cart`↔`orders`) and a longer cycle (`a→b→c→a`) both throw `dependsOn has a cycle`.
  - A dependency value with no folder of its own is allowed, for example the backend-only `account: ['addresses']`.
  - A diamond (shared dependency) is not a cycle.

## Relationships
- Imports `loadModuleManifest`, `assertAcyclicModuleEdges` and `moduleDependsOn` from `scripts/module-manifest.ts`, which is the only unit under test.
- The `moduleDependsOn` import makes one test an assertion on the real graph's acyclicity.

## Notes
- `loadModuleManifest(root)` takes the modules root as an argument, which is why a temp tree can stand in for `src/modules`.
- Problems are returned in `manifest.problems` as strings rather than thrown. The cycle check throws.
