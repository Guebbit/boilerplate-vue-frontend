---
source: scripts/module-registry.ts
source_sha256: 039ba0865093ea9e0390ff308cab31150c9aa0ffbb50124203b73e356cf73bd6
context_sha256: 56991033ca8835a2a4ecff364ff06894ffc01c77fb41c41b77ddce19a6eec6bc
generated_at: 2026-12-14T07:56:56.440326+00:00
model: claude-code:claude-sonnet-5-5
---

# scripts/module-registry.ts

## Purpose
Generates the text of `src/modules.ts`, the registry of enabled domain modules, from the folders under `src/modules/` rather than from a hand-maintained list. Adding a module is adding a folder, and removing one is deleting it, so nothing else needs to name the module.

## Key elements
- `renderModuleRegistry(names)`: takes alphabetical module folder names and returns the full file text. The output has a "GENERATED … do not edit" header and an `AppModule` type import from `@/kernel/registry`. It then has one default import per module from `@/modules/<name>/module`, and an exported `enabledModules: AppModule[]` array listing them. Folder names are converted to camelCase import identifiers (`admin-key` becomes `adminKey`).
- `moduleRegistryFor(modulesRoot)`: takes a `src/modules` directory, which can be the real one or a scratch copy. It loads the manifest folder list, keeps only folders that contain a `module.ts`, and passes them to `renderModuleRegistry`.

## Relationships
- `scripts/module-manifest.ts`: `moduleRegistryFor` calls `loadModuleManifest(modulesRoot)` and uses its `.folders` list as the candidate module names.
- `scripts/contracts/generate-module-registry.ts` and `tests/unit/scripts/module-registry.spec.ts`: neighbors in the dependency graph. This file's content doesn't show how they use it. Judging by their names, they are the generator that produces the file and the unit tests for it.

## Notes
- Order is alphabetical on purpose. An order derived from `dependsOn` would decide which of two modules splicing the same path prefix wins, and nothing else needs a particular order. The header comment says the same for `enabledModules`, which is the order routes are spliced in.
- With zero modules, the array renders as `[]`. With one or more, each entry goes on its own indented line.
- The header comment in the generated output names `npm run regenerate` as the command that produces it.
- This file only renders text. It does not write to disk.
