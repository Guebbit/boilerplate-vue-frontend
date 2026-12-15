---
source: tests/unit/scripts/module-manifest.spec.ts
generated_at: 2026-12-14T12:39:37.776614+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/scripts/module-manifest.spec.ts

## Purpose
Unit tests for `scripts/module-manifest.ts`, which loads every module's tier and `dependsOn` and walks the dependency graph. The loader is tested against a scratch `src/modules` tree built in the OS temp dir, and the cycle check is tested against fixture graphs. The real module tree is asserted in a separate module-groups cross-cutting spec. Its graph is also walked at lint time by `eslint.config.ts`.

## Key elements
- **`root` / `addModule(name, yaml?)`**: a per-test scratch root made with `mkdtempSync`. `addModule` creates a module folder and writes that module's manifest YAML file only when `yaml` is given. `afterEach` removes the root.
- **`loadModuleManifest` tests**:
  - Reads `tiers` and `edges` from the manifest. A module with no `dependsOn` is left out of `edges`.
  - Accepts free-form tags beside the `tier:` tag. A non-string tag produces the problem `Module "cart" has a "tags" that is not a list of strings.`
  - Accepts `tier:empty`.
  - A folder with no manifest YAML file produces `Module "cart" has no module.yaml.` and no tier entry.
  - A parametrized `it.each` covers an unknown tier, no tier tag, no tags at all, and two tier tags. Each produces the same "must have exactly one tier tag … (tier:empty | tier:core | tier:shop)" problem and leaves `tiers` empty.
- **`assertAcyclicModuleEdges` tests**:
  - The real `moduleDependsOn` graph passes.
  - Direct cycles (`cart`↔`orders`) and longer cycles (`a→b→c→a`) throw `dependsOn has a cycle`.
  - A value that names no FE folder, such as a backend-only module (`account: ['addresses']`), is allowed.
  - A diamond (shared dependency) is not a cycle.

## Relationships
Imports `loadModuleManifest`, `assertAcyclicModuleEdges`, and `moduleDependsOn` from `scripts/module-manifest.ts`, which is the only module under test. The `moduleDependsOn` import is the real graph, so that one test checks production data.

## Notes
- `loadModuleManifest` takes the root directory as an argument, which is how the tests point it at the temp tree.
- `loadModuleManifest` reports bad modules in `manifest.problems` rather than throwing. The cycle check throws.
- Tests use `tier:` tags only from the set `empty`, `core` and `shop`.
