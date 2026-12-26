---
source: tests/unit/scripts/module-manifest.spec.ts
source_sha256: 2e870840efe0b57fd104307ff2c6f43143cb9a941786a573f33e20601b0378fe
context_sha256: cdd0d50eb76a4e0476c87db72519f98a7b7f92a9d8767bb9efb753458ea4bf5d
generated_at: 2026-12-25T00:00:18.508665+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/scripts/module-manifest.spec.ts

## Purpose
Unit tests for `scripts/module-manifest.ts`, which loads each module's tier and `dependsOn` from its per-module YAML manifest and checks the dependency graph for cycles. The loader is tested against a scratch `src/modules` tree built in the OS temp directory, and the cycle check against small fixture graphs. The real module tree is asserted elsewhere, in the module-groups cross-cutting spec. `eslint.config.ts` walks its graph at lint time.

## Key elements
- `root`, `addModule(name, yaml?)` — helpers. `root` is a fresh temp directory per test, created in `beforeEach` and removed in `afterEach`. `addModule` creates a module folder and writes its manifest YAML file only when `yaml` is given.
- `describe('loadModuleManifest')` covers these cases:
  - Reads `tier:*` tags into `tiers` and `dependsOn` into `edges`. A module with no `dependsOn` is left out of `edges`.
  - Accepts free-form tags beside the tier tag. A non-string tag produces the problem `Module "cart" has a "tags" that is not a list of strings.`
  - Accepts `tier:empty`.
  - A module folder with no manifest file produces `Module "cart" has no module.yaml.`
  - A parameterized (`it.each`) check of the "exactly one tier tag" problem message. It covers an unknown tier, no tier tag, no `tags` key, and two tier tags. In each case the module is left out of `tiers`.
- `describe('assertAcyclicModuleEdges')` covers these cases:
  - The real `moduleDependsOn` graph passes.
  - Direct (`cart` ↔ `orders`) and longer (`a→b→c→a`) cycles throw `dependsOn has a cycle`.
  - A dependency that names no FE folder, such as `account: ['addresses']`, is allowed. `addresses` is a backend-only module.
  - A diamond, where two modules share a dependency, is not a cycle.

## Relationships
- Imports `loadModuleManifest`, `assertAcyclicModuleEdges` and `moduleDependsOn` from `scripts/module-manifest.ts`. This is the only module under test.
- The `assertAcyclicModuleEdges` "real graph" test reads the actual `moduleDependsOn` export, so it also checks the production data.

## Notes
- The loader returns `{ tiers, edges, problems }`. Invalid modules are reported in `problems` rather than thrown, and are left out of `tiers`.
- The valid tiers named in the error message are `tier:empty | tier:core | tier:shop`.
