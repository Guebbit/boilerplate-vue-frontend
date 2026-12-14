---
source: eslint.config.ts
source_sha256: 980fab762721a2e6ce14f67b8fa81ace9ba7b32fa6948eaaf5276d8ce8255192
context_sha256: 78d5a3672e6c8ac7be98c4eee475948ed14018f2282bdefb00db3102475fdbdc
generated_at: 2026-12-14T07:35:55.747537+00:00
model: claude-code:claude-sonnet-5-5
---

# eslint.config.ts

## Purpose
The flat ESLint configuration for the repository's frontend (Vue + TypeScript). It assembles shared plugin presets, project-local rules, and architectural boundary policies. Module boundaries and the tier ladder are derived from each module's manifest metadata (read via `scripts/module-manifest.ts`) rather than hand-listed, so adding a module does not require editing this file.

## Key elements
- **Imports of plugins**: `@eslint/js`, `typescript-eslint`, `@vue/eslint-config-typescript`, `eslint-plugin-vue`, vuejs-accessibility, unicorn, regexp, vitest, `@stylistic`, cypress, jsdoc, eslint-comments, and `eslint-plugin-boundaries`.
- **`OWNING_BODY`, `LAYOUT_LEVEL`, `LAYOUT_DECLARATION`, `LAYOUT_STATEMENT`, `LAYOUT_OVERLOAD`**: AST selector strings used by the blank-line layout rule (via `padding-line-between-statements`). They scope the rule to top-level declarations and to the bodies of composables (`useX`) and setup-style `defineStore` stores. Overload signatures are exempt from needing a blank line.
- **`localPlugin`**: wraps `localRules` as `{ rules }`. All `local/*` blocks share this single object, because flat config rejects two different objects under one plugin key.
- **`shopModuleNames`**: every module whose tier is `shop`, computed once from `moduleTiers`.
- **`assertAcyclicModuleEdges(moduleDependsOn)`**: called at load time, so a cycle in the module graph fails every lint run.
- **`moduleDependencyPolicies`**: per-module `boundaries/dependencies` policies. A module may import only the `index.ts` of its `dependsOn` siblings. Its own spec files may also reach those siblings' `tests/**`. A `core` module may not import any `shop` module.
- **`boundariesElements`**: tier descriptors (`domain`, `module`, `kernel`, `ui`, `infrastructure`, `i18n`, `app`, `types`). `module` and `domain` capture the module name from the path.
- **`boundariesFiles`**: individually named files with categories (`composition-root`, `registry`, `ambient`, `spec`, `infra-app-state`).
- **`layerDependencyPolicies`**: the tier-ladder policies for `boundaries/dependencies`. They cover external packages, `types`, `i18n`, `infrastructure` and `ui`. The rest of the array is not shown here.

## Relationships
- `scripts/module-manifest.ts`: supplies `moduleDependsOn`, `moduleFolderNames`, `moduleTiers` and `assertAcyclicModuleEdges`. These drive the module policies and the cycle check.
- `scripts/eslint/index.ts`: its default export is the project's local rules, registered as `localPlugin`.
- `scripts/eslint/design-config.ts`: provides `designLintConfig`, imported alongside `DESIGN_POLICY` from `scripts/design-policy.ts`.
- `scripts/eslint/ui-guidelines-config.ts`: provides `uiGuidelinesConfig`, `bannedGluedTranslations` and `bannedLayoutReads`.
- `scripts/e2e/cypress-spec-globs.ts`: provides `ALL_SPEC_GLOBS`, the Cypress spec file globs.

## Notes
- Descriptor order in `boundariesElements` matters: the first match wins, so `domain` must come before `module`.
- Policy order in `layerDependencyPolicies` matters: with `default: 'disallow'`, the last matching policy wins. Later, narrower entries override earlier broader ones, such as the `ui` carve-out for `session.ts` and `observability`.
- `dependsOn` values are backend module names. Those with no matching frontend folder (e.g. `addresses`, `audit-logs`, `invoicing`) are filtered out.
- Files are classified one by one rather than by wildcard, so `boundaries/no-unknown-files` forces new files to be classified.
- Imports from outside `src/` are invisible to these boundary rules.
