---
source: eslint.config.ts
source_sha256: 2e32d8b5d1be89e69c172cf6d587c1303dcecd11f60db1c07f0940b841b279c3
context_sha256: 78d5a3672e6c8ac7be98c4eee475948ed14018f2282bdefb00db3102475fdbdc
generated_at: 2026-12-19T04:19:27.811400+00:00
model: claude-code:claude-sonnet-5-5
---

# eslint.config.ts

## Purpose
The repository's ESLint flat config (TypeScript, Vue, Vitest, Cypress). Besides the usual plugin presets, it generates module-boundary and tier-ladder policies for `eslint-plugin-boundaries` from the module manifest, so adding a frontend module under `src/modules` needs no edit here. It also holds project-local rules and layout (blank-line) conventions.

## Key elements
- **Imports**: ESLint core, `typescript-eslint`, `@vue/eslint-config-typescript`, and the plugins vue, vuejs-accessibility, vitest, `@stylistic`, cypress, jsdoc, unicorn, regexp, eslint-comments and boundaries.
- **`OWNING_BODY`, `LAYOUT_LEVEL`, `LAYOUT_DECLARATION`, `LAYOUT_STATEMENT`, `LAYOUT_OVERLOAD`**: AST selector strings for a blank-line-between-declarations layout rule. They target the top level of a file, plus the bodies of composables (`useX`) and setup-style `defineStore` stores. Scoping by selector avoids applying `padding-line-between-statements` inside every block. Overload signatures are exempt.
- **`localPlugin`**: `{ rules: localRules }`, shared by every block that uses `local/*`. Flat config rejects two different objects under one plugin key.
- **`shopModuleNames`**: modules whose manifest tier is `shop`.
- **`assertAcyclicModuleEdges(moduleDependsOn)`**: called at load time, so a dependency cycle fails every lint run.
- **`moduleDependencyPolicies`**: per module folder:
  - It may import only the `index.ts` of its `dependsOn` siblings.
  - Its `spec` files may also reach those siblings' `tests/**`.
  - A `tier:core` module may not import any `shop` module.
  - `dependsOn` entries with no matching frontend folder are filtered out.
- **`boundariesElements`**: element descriptors by folder: `domain`, `module`, `kernel`, `ui`, `infrastructure`, `i18n`, `app`, `types`. They are anchored with `partialMatch: false`.
- **`boundariesFiles`**: named single files classified by category (`composition-root`, `registry`, `ambient`, `spec`, `infra-app-state`).
- **`layerDependencyPolicies`**: the `boundaries/dependencies` allow-list. It starts with external npm packages and `types` being allowed everywhere, then the `i18n` and `infrastructure` entries. The visible content stops partway through the `ui` entry.

## Relationships
- `scripts/module-manifest.ts` supplies `moduleDependsOn`, `moduleFolderNames`, `moduleTiers` and `assertAcyclicModuleEdges`. These drive the module policies.
- `scripts/eslint/index.ts` supplies the local rule set, wrapped as `localPlugin`.
- `scripts/e2e/cypress-spec-globs.ts` supplies `ALL_SPEC_GLOBS`, the spec file globs.
- `scripts/design-policy.ts` supplies `DESIGN_POLICY`, and `scripts/eslint/design-config.ts` supplies `designLintConfig`. Both are imported for the design lint configuration.
- `scripts/eslint/ui-guidelines-config.ts` supplies `uiGuidelinesConfig`, `bannedGluedTranslations` and `bannedLayoutReads`.

## Notes
- Order matters in two places:
  - In `boundariesElements`, the first matching descriptor wins, so `domain` must come before `module`.
  - In `layerDependencyPolicies`, the last matching policy wins. This is how `ui` can allow `infrastructure` and then exclude `session.ts` and `observability`.
- `boundaries/dependencies` runs with `default: 'disallow'`, so every permitted edge needs an explicit policy.
- The tier ladder, bottom to top, is `i18n → infrastructure → ui → kernel → modules(+domain) → app`. Nothing may import `app`.
- `boundariesFiles` lists files individually instead of using a wildcard, so a new file must be classified before it can import anything (`boundaries/no-unknown-files`).
- Imports that resolve outside `src/` (`@api`, `contracts/`, `tests/support/`) match no element, so this rule does not see them.
