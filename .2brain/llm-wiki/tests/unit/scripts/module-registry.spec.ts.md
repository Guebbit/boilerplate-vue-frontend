---
source: tests/unit/scripts/module-registry.spec.ts
source_sha256: 181e9ab5f9ae92e5170e45b39e6d7e181bff82093a90c2cc567bce34d58b5484
context_sha256: 706eba09fa261f31d2c720f3e08fa6261a6b2acf570579f68a9a7937b219ce8c
generated_at: 2026-12-14T12:39:46.982579+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/scripts/module-registry.spec.ts

## Purpose
Unit tests for `scripts/module-registry.ts`, which produces the generated module registry: which module folders it lists, in what order, and what it excludes. Tests run against a scratch `src/modules` tree created in the OS temp directory. Freshness of the real generated file is checked separately by `generate-module-registry.ts --check`, which is part of `npm run check`.

## Key elements
- `root` — path of the scratch `src/modules` directory. `beforeEach` creates it with `mkdtempSync`, and `afterEach` removes it.
- `addModule(name, { moduleTs?, dependsOn? })` — test helper that creates a module folder. It writes a `module.ts` unless `moduleTs: false`. It also writes a second metadata file in the folder containing `tags: [tier:core]` and the given `dependsOn` list.
- `describe('renderModuleRegistry')` — pure rendering tests:
  - Each module gets a default import from `@/modules/<name>/module`, with a camelCase identifier (`admin-key` → `adminKey`).
  - Identifiers are listed in the order given.
  - An empty input renders `enabledModules: AppModule[] = [];`.
- `describe('moduleRegistryFor')` — tests that scan the scratch directory:
  - A folder with `module.ts` is listed.
  - A folder without `module.ts` is left out.
  - Modules are listed alphabetically, regardless of their `dependsOn`.

## Relationships
- Imports `moduleRegistryFor` and `renderModuleRegistry` from `scripts/module-registry.ts`, the only module under test.
- `renderModuleRegistry` is called directly with name arrays. `moduleRegistryFor` is called with the scratch root.

## Notes
- The `dependsOn` values written by `addModule` exist only to show that they don't affect the listing order. Order is alphabetical.
- This spec does not test the real `src/modules` tree. The `--check` mode of the generator covers that.
