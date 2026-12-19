---
source: eslint.config.ts
source_sha256: 2e32d8b5d1be89e69c172cf6d587c1303dcecd11f60db1c07f0940b841b279c3
context_sha256: 78d5a3672e6c8ac7be98c4eee475948ed14018f2282bdefb00db3102475fdbdc
generated_at: 2026-12-19T05:57:26.346502+00:00
model: claude-code:claude-sonnet-5-5
---

# eslint.config.ts

## Purpose
The flat ESLint configuration for the frontend. It combines the standard plugins (Vue, TypeScript, Vitest, Cypress, a11y, JSDoc, unicorn, regexp, stylistic) with this repo's own rules. Its main job is enforcing architectural boundaries between `src/` tiers and between feature modules, using `eslint-plugin-boundaries`. Those boundaries are computed from the module manifest, so adding a module doesn't require editing this file.

## Key elements
- **`OWNING_BODY`, `LAYOUT_LEVEL`, `LAYOUT_DECLARATION`, `LAYOUT_STATEMENT`, `LAYOUT_OVERLOAD`**: AST selector strings for a blank-line layout rule (`padding-line-between-statements`). They target declarations at file level and directly inside composable (`useX`) or `defineStore` setup bodies. Function overload signatures are excluded. The comments in the file cite a code-layout convention document.
- **`localPlugin`**: wraps the project's local rules (`localRules`) as one plugin object, so every `local/*` block shares it. Flat config rejects two different objects under the same plugin key.
- **`shopModuleNames`**: the modules tagged `tier:shop` in their module manifest, taken from `moduleTiers`.
- **`assertAcyclicModuleEdges(moduleDependsOn)`**: runs at load time, so a module dependency cycle fails every lint run.
- **`moduleDependencyPolicies`**: per-module `boundaries/dependencies` policies, generated from `moduleFolderNames`.
  - A module may import only the `index.ts` of the siblings in its `dependsOn`.
  - A module's `spec` files may also reach those siblings' `tests/**`.
  - A `core` module may not import any `shop` module.
- **`boundariesElements`**: element descriptors for the tiers `domain`, `module`, `kernel`, `ui`, `infrastructure`, `i18n`, `app` and `types`. `module` and `domain` capture the module name from the path.
- **`boundariesFiles`**: individually named files with categories (`composition-root`, `registry`, `ambient`, `spec`, `infra-app-state`).
- **`layerDependencyPolicies`**: the tier-ladder policies. The visible part allows external npm packages and `types` for everyone. It also limits `i18n` to itself and `infrastructure` to itself plus `i18n`. The rest of the array is not visible in the content I was given.

## Relationships
- `scripts/module-manifest.ts` supplies `assertAcyclicModuleEdges`, `moduleDependsOn`, `moduleFolderNames` and `moduleTiers`. They drive the generated module policies.
- `scripts/eslint/index.ts` supplies the local rules, which become `localPlugin`.
- `scripts/eslint/design-config.ts` exports `designLintConfig`, and `scripts/design-policy.ts` exports `DESIGN_POLICY`. Both are imported for the design-related lint configuration.
- `scripts/eslint/ui-guidelines-config.ts` exports `uiGuidelinesConfig`, `bannedGluedTranslations` and `bannedLayoutReads`.
- `scripts/e2e/cypress-spec-globs.ts` supplies `ALL_SPEC_GLOBS`, the Cypress spec file globs.

The visible part of the file doesn't show how these imports are used, apart from the module-manifest ones.

## Notes
- **Policy order:** in `layerDependencyPolicies`, the last matching policy wins. Narrower overrides, such as `ui` being barred from `session.ts` and `observability`, must come after the broader allows.
- **Descriptor order:** in `boundariesElements`, the first matching descriptor wins, so `domain` must precede `module`.
- **Anchoring:** `partialMatch: false` anchors patterns at the repo root.
- **File classification:** `boundariesFiles` names files one by one rather than with wildcards. That way `boundaries/no-unknown-files` forces each new file to be classified.
- **Tier ladder:** `i18n → infrastructure → ui → kernel → modules(+domain) → app`. A tier may import the tiers below it. Nothing may import `app`.
- **Backend names:** `dependsOn` values are backend module names. Any with no matching frontend folder (for example `addresses`, `audit-logs`, `invoicing`) are filtered out.
- **Unclassified imports:** imports that resolve outside `src/` match no element, so the boundaries rule doesn't see them.
