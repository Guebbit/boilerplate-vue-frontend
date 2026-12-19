---
source: tests/unit/scripts/module-registry.spec.ts
source_sha256: b5ba24bd75756e8f530fefa165435cdef7b715e2bfb84d13574d60724df37b9b
context_sha256: 706eba09fa261f31d2c720f3e08fa6261a6b2acf570579f68a9a7937b219ce8c
generated_at: 2026-12-19T06:45:13.776230+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/scripts/module-registry.spec.ts

## Purpose
Vitest unit tests for `scripts/module-registry.ts`, the generator logic behind the module registry file. The tests check which module folders get listed, in what order, and how the output is rendered. They run against a scratch `src/modules` tree. Freshness of the real generated file is checked separately by `generate-module-registry.ts --check`, which is part of `npm run check:contracts`.

## Key elements
- `root`: path of a temp directory made with `mkdtempSync` in `beforeEach` and removed in `afterEach`. Each test gets a fresh tree.
- `addModule(name, { moduleTs?, dependsOn? })`: creates `<root>/<name>/`. It writes a `module.ts` unless `moduleTs: false`. It always writes a per-module YAML descriptor file with `tags: [tier:core]` and the given `dependsOn` list.
- `describe('renderModuleRegistry')`: pure rendering tests.
  - Each name gets an import such as `import adminKey from '@/modules/admin-key/module';`. Kebab-case names become camelCase identifiers.
  - The identifiers are listed in order in the array literal.
  - An empty input renders `enabledModules: AppModule[] = [];`.
- `describe('moduleRegistryFor')`: tests discovery against the scratch root.
  - A folder with a `module.ts` is listed.
  - A folder without a `module.ts` is left out.
  - Modules are listed alphabetically, even when their `dependsOn` values imply a different order.

## Relationships
- Imports `moduleRegistryFor` and `renderModuleRegistry` from `scripts/module-registry.ts`, the only unit under test. `moduleRegistryFor` takes a modules root directory and returns the rendered text. `renderModuleRegistry` takes a list of folder names.
- It does not cover the on-disk generated registry or the `--check` CLI.

## Notes
- The `dependsOn` field is written into the fixtures, but the ordering test asserts that it has no effect on the output order.
- The header comment says the registry "refuses" things, but this file only tests that folders without a `module.ts` are omitted. It has no error or rejection cases.
