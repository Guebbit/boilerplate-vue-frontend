---
source: tests/unit/scripts/module-registry.spec.ts
source_sha256: 181e9ab5f9ae92e5170e45b39e6d7e181bff82093a90c2cc567bce34d58b5484
context_sha256: 706eba09fa261f31d2c720f3e08fa6261a6b2acf570579f68a9a7937b219ce8c
generated_at: 2026-12-14T09:23:38.413657+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/scripts/module-registry.spec.ts

## Purpose
Vitest unit tests for `scripts/module-registry.ts`, which generates the module registry file: which module folders it lists, in what order, and what it excludes. The tests run against a scratch `src/modules` tree in a temp directory. Freshness of the real generated file is not checked here. That is done by `generate-module-registry.ts --check`, which runs as part of `npm run check`.

## Key elements
- `root` — path of a per-test temp directory, created in `beforeEach` with `mkdtempSync` and removed in `afterEach`.
- `addModule(name, { moduleTs?, dependsOn? })` — helper that creates `<root>/<name>/`. It writes a `module.ts` unless `moduleTs: false`. It always writes a per-module YAML file (in the scratch tree only) with `tags: [tier:core]` and the given `dependsOn` list.
- `describe('renderModuleRegistry')` — pure rendering tests:
  - Each module name gets an import of the form `import adminKey from '@/modules/admin-key/module';`. The list is rendered in the given order, with kebab-case names converted to camelCase identifiers.
  - An empty input renders `enabledModules: AppModule[] = [];`.
- `describe('moduleRegistryFor')` — filesystem-driven tests:
  - A folder containing `module.ts` is listed.
  - A folder without `module.ts` is omitted.
  - Modules are listed alphabetically, regardless of what their `dependsOn` declare.

## Relationships
Imports `moduleRegistryFor` (scans a modules root and returns the registry text) and `renderModuleRegistry` (renders registry text from a list of folder names) from `scripts/module-registry.ts`. That file is the only unit under test.

## Notes
- Ordering is purely alphabetical. A test sets up `site → api-keys → notes` dependencies and still expects `apiKeys, notes, site`.
- The YAML content written by the helper is not otherwise asserted on, apart from the `dependsOn` ordering case.
