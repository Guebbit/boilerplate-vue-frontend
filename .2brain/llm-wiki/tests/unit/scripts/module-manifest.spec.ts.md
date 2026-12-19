---
source: tests/unit/scripts/module-manifest.spec.ts
generated_at: 2026-12-19T06:45:03.412813+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/scripts/module-manifest.spec.ts

## Purpose
Vitest unit spec for `scripts/module-manifest.ts`, which loads every module's tier and `dependsOn` and walks the dependency graph. A scratch `src/modules` tree in the OS temp dir drives the loader's refusals, and fixture graphs drive the cycle check. The real module tree is asserted elsewhere, in the module-groups cross-cutting spec, and `eslint.config.ts` walks its graph at lint time.

## Key elements
- `root` / `addModule(name, yaml?)`: the scratch root and a helper that creates a module folder. It writes the module's YAML manifest file only when `yaml` is given.
- `beforeEach` / `afterEach`: create a fresh `mkdtempSync` directory (`module-manifest-` prefix) per case and remove it afterwards.
- `describe('loadModuleManifest')` covers these cases:
  - It reads `tier` and `dependsOn` into `manifest.tiers` and `manifest.edges`. A module with no `dependsOn` is left out of `edges`.
  - It accepts free-form tags beside the tier tag. A non-string tag produces the problem `Module "cart" has a "tags" that is not a list of strings.`
  - It accepts `tier:empty`.
  - A module folder with no YAML manifest produces `Module "cart" has no module.yaml.` and no tier entry.
  - A parameterized `it.each` covers four bad inputs: an unknown tier, no tier tag, no tags at all, and two tier tags. Each yields the same problem: `must have exactly one tier tag ... (tier:empty | tier:core | tier:shop)`. The module is left out of `tiers`.
- `describe('assertAcyclicModuleEdges')` covers these cases:
  - The real `moduleDependsOn` graph passes.
  - A direct cycle (`cart`↔`orders`) throws `dependsOn has a cycle`, and so does a longer cycle (`a→b→c→a`).
  - A value naming no folder of its own is allowed (backend-only module, e.g. `account: ['addresses']`).
  - A diamond (shared dependency) is not a cycle.

## Relationships
- Imports `assertAcyclicModuleEdges`, `loadModuleManifest` and `moduleDependsOn` from `scripts/module-manifest.ts`, the only module under test.
- The returned manifest shape asserted here is `{ tiers, edges, problems }`.

## Notes
- The loader reports bad modules as strings in `manifest.problems`. It does not throw.
- The "passes the real graph" test uses the actual exported `moduleDependsOn`, so it fails if the real module graph ever gains a cycle.
