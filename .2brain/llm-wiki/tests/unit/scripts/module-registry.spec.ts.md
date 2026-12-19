---
source: tests/unit/scripts/module-registry.spec.ts
source_sha256: b5ba24bd75756e8f530fefa165435cdef7b715e2bfb84d13574d60724df37b9b
context_sha256: 706eba09fa261f31d2c720f3e08fa6261a6b2acf570579f68a9a7937b219ce8c
generated_at: 2026-12-19T04:46:14.398130+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/scripts/module-registry.spec.ts

## Purpose
Vitest unit tests for `scripts/module-registry.ts`, the generator logic behind the module registry file. It checks which module folders get listed, in what order, and how the registry text is rendered. The tests run against a scratch `src/modules` tree. Freshness of the real generated file is checked separately by `generate-module-registry.ts --check`, which is part of `npm run check:contracts`.

## Key elements
- `root`: path to a temp directory (`mkdtempSync` under the OS tmpdir). It is created in `beforeEach` and removed in `afterEach`.
- `addModule(name, options)`: test helper that creates `<root>/<name>/`.
  - It writes a `module.ts` (`export default {};`) unless `moduleTs: false`.
  - It always writes a per-module YAML metadata file with `tags: [tier:core]` and a `dependsOn` list taken from `options.dependsOn`.
- `describe('renderModuleRegistry')`:
  - Given `['admin-key', 'notes']`, the output imports `adminKey` from `@/modules/admin-key/module` and lists `adminKey, notes` in the array, in the order given.
  - Given an empty list, the output contains `enabledModules: AppModule[] = [];`.
- `describe('moduleRegistryFor')`:
  - A folder with a `module.ts` is listed.
  - A folder without a `module.ts` is left out.
  - Modules are listed alphabetically, ignoring their `dependsOn` values. For example, `site`, which depends on `api-keys`, still comes after `api-keys` and `notes`.

## Relationships
- Imports `moduleRegistryFor` and `renderModuleRegistry` from `scripts/module-registry.ts` and tests only those two exports.
- `renderModuleRegistry` is called with explicit name lists. `moduleRegistryFor` is called with the scratch root.

## Notes
- Folder names are converted to camelCase import identifiers (`admin-key` → `adminKey`, `api-keys` → `apiKeys`).
- The fixtures write the YAML metadata, but the tests only show that `dependsOn` does not affect ordering. The generated text itself is not tested here for staleness.
