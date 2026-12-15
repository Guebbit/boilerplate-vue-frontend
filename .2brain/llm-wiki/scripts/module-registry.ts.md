---
source: scripts/module-registry.ts
generated_at: 2026-12-14T09:44:50.450126+00:00
model: claude-code:claude-sonnet-5-5
---

# scripts/module-registry.ts

## Purpose
Generates the text of `src/modules.generated.ts`, the registry of enabled domain modules, from the folders under `src/modules/` instead of a hand-maintained list. Adding a module is adding a folder, and removing one is deleting it; nothing else names it. `src/modules.ts` is the public entry point and re-exports `enabledModules` from the generated file.

## Key elements
- `renderModuleRegistry(names)`: takes alphabetical module folder names and returns the full file text. It emits a "GENERATED, do not edit" header, an `AppModule` type import, one default import per module from `@/modules/<name>/module`, and an exported `enabledModules: AppModule[]` array. Kebab-case folder names become camelCase import identifiers (`admin-key` becomes `adminKey`).
- `moduleRegistryFor(modulesRoot)`: takes a `src/modules` directory, which may be a scratch copy. It gets the folder list from `loadModuleManifest(modulesRoot).folders`, keeps only folders containing `module.ts`, and passes them to `renderModuleRegistry`.

## Relationships
- `scripts/module-manifest.ts`: supplies `loadModuleManifest`, whose `folders` list is the input to `moduleRegistryFor`.
- `scripts/contracts/generate-module-registry.ts`: the neighbor in the dependency graph. It presumably calls these functions to write the generated file, but that is not visible in this file.
- `tests/unit/scripts/module-registry.spec.ts`: unit tests for this file, presumably covering the two exports.
- `src/modules.ts`: re-exports `enabledModules` from the generated `src/modules.generated.ts`, and its header points to this script as the source of the alphabetical order.

## Notes
- Order is alphabetical on purpose. The array order is the order routes are spliced in, and ordering by `dependsOn` would decide which of two modules splicing the same path prefix wins.
- The `module.ts` check uses `existsSync`, so folders without a `module.ts` are skipped.
- With zero modules, the array renders empty, with no inner newline.
- The generated header says to regenerate with `npm run regenerate`.
- Further docs: `docs/understand/modules-adding-and-deleting.md`.
