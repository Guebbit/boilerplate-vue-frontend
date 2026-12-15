---
source: eslint.config.ts
source_sha256: 980fab762721a2e6ce14f67b8fa81ace9ba7b32fa6948eaaf5276d8ce8255192
context_sha256: 78d5a3672e6c8ac7be98c4eee475948ed14018f2282bdefb00db3102475fdbdc
generated_at: 2026-12-14T09:23:43.704608+00:00
model: claude-code:claude-sonnet-5-5
---

# eslint.config.ts

## Purpose
The ESLint flat config for the repository's front end (Vue + TypeScript). It assembles the plugin stack and the project-local rules. It also encodes the architecture as lint rules: tiered module boundaries, blank-line layout conventions, design policy and UI guidelines. The visible part of the file builds the module and layer dependency policies for `eslint-plugin-boundaries`.

## Key elements
- **Imports**: `@eslint/js`, `typescript-eslint`, `@vue/eslint-config-typescript`, Vue, Vue a11y, Vitest, Cypress, JSDoc, unicorn, regexp, stylistic, eslint-comments and boundaries plugins, plus `globals`.
- **`OWNING_BODY`, `LAYOUT_LEVEL`, `LAYOUT_DECLARATION`, `LAYOUT_STATEMENT`, `LAYOUT_OVERLOAD`**: AST selector strings for a blank-line layout rule, for use with `padding-line-between-statements`. They target declarations at the file's top level and inside composable (`useX`) or setup-style `defineStore` bodies. Function overload signatures are exempt.
- **`localPlugin`**: a single `{ rules: localRules }` object shared by every block that uses `local/*`. Flat config refuses two different objects under one plugin key.
- **`shopModuleNames`**: the modules whose tier in `moduleTiers` is `shop`.
- **`assertAcyclicModuleEdges(moduleDependsOn)`**: called at config load, so a dependency cycle fails every lint run.
- **`moduleDependencyPolicies`**: per-module `boundaries` policies, built from `moduleFolderNames`.
  - A module may import only the `index.ts` of its `dependsOn` siblings.
  - A module's `spec`-category files may also import those siblings' `tests/**`.
  - A `core` module is explicitly disallowed from importing any `shop` module.
  - `dependsOn` values with no matching front-end folder are filtered out.
- **`boundariesElements`**: `boundaries/elements` descriptors for `domain`, `module`, `kernel`, `ui`, `infrastructure`, `i18n`, `app` and `types`. `module` and `domain` capture the module name.
- **`boundariesFiles`**: `boundaries/files` categories for individual files, such as `composition-root`, `registry`, `ambient`, `spec` and `infra-app-state`.
- **`layerDependencyPolicies`**: the tier ladder as `boundaries/dependencies` policies, starting from a default-disallow stance. Visible entries allow:
  - external packages;
  - `types` for every tier;
  - `i18n` to reach only itself;
  - `infrastructure` to reach `infrastructure` and `i18n`.
  
  The rest of the array, and the rest of the config, are not shown here.

## Relationships
- `scripts/module-manifest.ts` supplies `moduleDependsOn`, `moduleFolderNames`, `moduleTiers` and `assertAcyclicModuleEdges`. These drive the module policies and the shop/core rule.
- `scripts/eslint/index.ts` provides the project-local rules, which are registered as `localPlugin`.
- `scripts/e2e/cypress-spec-globs.ts` provides `ALL_SPEC_GLOBS`, imported for the Cypress/spec file globs.
- `scripts/design-policy.ts` provides `DESIGN_POLICY`.
- `scripts/eslint/design-config.ts` provides `designLintConfig`.
- `scripts/eslint/ui-guidelines-config.ts` provides `uiGuidelinesConfig`, `bannedGluedTranslations` and `bannedLayoutReads`.

  The last three are imported for the design and UI-guideline rules, but their wiring is outside the visible portion.

## Notes
- **Module-driven policies**: they are read from the module manifest, so adding a module folder does not require editing this file.
- **Order matters in two places**:
  - In `boundariesElements`, the first matching descriptor wins, so `domain` must precede `module`.
  - In `layerDependencyPolicies`, the last matching policy wins, so narrower overrides must come after broader allows.
- **Anchored patterns**: element patterns use `partialMatch: false`, anchored at the repo root.
- **Explicit file classification**: `boundariesFiles` lists files one by one, with no wildcards, so a new file must be classified before it can import anything (`boundaries/no-unknown-files`).
- **Backend module names**: `dependsOn` values are backend module names. Ones like `addresses`, `audit-logs` and `invoicing` have no front-end folder and are dropped.
- **Imports outside `src/`**: `@api`, `contracts/` and `tests/support/` match no element and are invisible to the boundaries rule.
