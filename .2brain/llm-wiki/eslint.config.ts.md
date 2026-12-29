---
source: eslint.config.ts
source_sha256: 122000b56191951d4be56cecc3fa497ee55e2c1e025b4816de6389b098947b70
context_sha256: 78d5a3672e6c8ac7be98c4eee475948ed14018f2282bdefb00db3102475fdbdc
generated_at: 2026-12-29T05:02:14.179308+00:00
model: claude-code:claude-sonnet-5-5
---

# eslint.config.ts

## Purpose
The flat ESLint configuration for the front-end project. It composes the base JS, TypeScript, Vue, accessibility, Vitest, Cypress, JSDoc, regexp, unicorn and stylistic configs, and adds project-specific architecture enforcement. The main addition is a module/tier dependency ladder built with `eslint-plugin-boundaries`. Much of that policy is derived from the module manifest and the folder layout, so adding a domain doesn't mean editing this file.

## Key elements
- **Imports from local scripts**: `ALL_SPEC_GLOBS` (Cypress spec globs), module-manifest helpers (`assertAcyclicModuleEdges`, `moduleDependsOn`, `moduleFolderNames`, `moduleTiers`), `localRules`, `DESIGN_POLICY`, `designLintConfig`, and `bannedGluedTranslations`, `bannedLayoutReads` and `uiGuidelinesConfig`.
- **`OWNING_BODY`, `LAYOUT_LEVEL`, `LAYOUT_DECLARATION`, `LAYOUT_STATEMENT`, `LAYOUT_OVERLOAD`**: AST selector strings for a blank-line layout rule. They target statements at file top level and directly inside composable (`useX`) or `defineStore` setup bodies. Overload signatures are excluded. The selectors are scoped this way so `padding-line-between-statements` doesn't apply inside every block. The rule that uses them is not in the visible portion of the file.
- **`localPlugin`**: `{ rules: localRules }`, one shared object for the `local/*` rules. Flat config rejects two different objects under the same plugin key.
- **`shopModuleNames`**: the modules tagged `tier:shop` in `module.yaml`, computed once.
- **`assertAcyclicModuleEdges(moduleDependsOn)`**: called at load time, so a dependency cycle fails every lint run.
- **`moduleDependencyPolicies`**: per-module `boundaries/dependencies` policies, built from `moduleFolderNames`. Each module may import only the `index.ts` of its `dependsOn` siblings. Its own spec files may also reach those siblings' `tests/**`. A `core` module is disallowed from importing any `shop` module, with an explanatory message.
- **`boundariesElements`**: folder-based element descriptors with `capture` and `partialMatch: false`. The types are `domain`, `module`, `kernel`, `ui`, `infrastructure`, `i18n`, `app` and `types`.
- **`boundariesFiles`**: individually named files with categories. These are `composition-root`, `registry`, `ambient`, `spec` and `infra-app-state`.
- **`layerDependencyPolicies`**: the tier-ladder policies, used with `default: 'disallow'`. They start with external npm packages and `types` being allowed. Then come `i18n` (self only), `infrastructure` (→ `infrastructure` and `i18n`), and `ui` (infrastructure allowed, with `session.ts` and `observability` carved out). The visible portion ends partway through the `ui` policy.

## Relationships
- `scripts/module-manifest.ts` supplies the module names, tiers and `dependsOn` edges. It also supplies the cycle assertion.
- `scripts/e2e/cypress-spec-globs.ts` supplies `ALL_SPEC_GLOBS`, the Cypress spec file globs.
- `scripts/eslint/index.ts` supplies the project-local rules, registered as `localPlugin`.
- `scripts/eslint/design-config.ts` supplies `designLintConfig`, and `scripts/design-policy.ts` supplies `DESIGN_POLICY`.
- `scripts/eslint/ui-guidelines-config.ts` supplies `uiGuidelinesConfig` and the `bannedGluedTranslations` and `bannedLayoutReads` values.

The visible part doesn't show how these last two groups are combined into the exported config.

## Notes
- **Backend names**: `dependsOn` values are backend module names. Any value with no matching front-end folder (e.g. `addresses`, `audit-logs`, `invoicing`) is filtered out of the policies.
- **Element order**: `boundariesElements` order matters because the first match wins. `domain` must come before `module`.
- **Policy order**: `layerDependencyPolicies` order matters because the last matching policy wins. Narrower entries are placed after broader ones to override them.
- **Named files**: `boundariesFiles` lists files one by one and never uses a wildcard. This is deliberate, so `boundaries/no-unknown-files` forces each new file to be classified.
- **`app` tier**: nothing may import it, and the `kernel/route-link.ts` comment refers to this gap.
- **Out-of-scope imports**: imports that resolve outside `src/` (`@api`, `contracts/`, `tests/support/`) match no element, so this rule doesn't see them.
- **Layer docs**: the tier ladder is `i18n → infrastructure → ui → kernel → modules(+domain) → app`, documented in `docs/understand/layers.md`.
