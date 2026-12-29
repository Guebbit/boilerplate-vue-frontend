---
source: eslint.config.ts
source_sha256: 122000b56191951d4be56cecc3fa497ee55e2c1e025b4816de6389b098947b70
context_sha256: 78d5a3672e6c8ac7be98c4eee475948ed14018f2282bdefb00db3102475fdbdc
generated_at: 2026-12-29T05:46:42.675980+00:00
model: claude-code:claude-sonnet-5-5
---

# eslint.config.ts

## Purpose
The flat ESLint configuration for the front-end project. It composes the shared plugin set (Vue, TypeScript, a11y, Vitest, Cypress, JSDoc, Unicorn, regexp, stylistic, eslint-comments, boundaries) with project-local rules and policy modules. Its distinctive job is to encode the architecture as lint rules. Module boundaries and the tier ladder are generated from `src/modules` and `module.yaml` metadata, so adding a domain doesn't mean editing this file.

## Key elements
- **`OWNING_BODY`, `LAYOUT_LEVEL`, `LAYOUT_DECLARATION`, `LAYOUT_STATEMENT`, `LAYOUT_OVERLOAD`**: AST selector strings for the blank-line-between-declarations layout rule (`padding-line-between-statements`). They target the top level of a file, composables (`useX`) and `defineStore` setup bodies. Overload signatures are exempt from the blank-line requirement.
- **`localPlugin`**: wraps `localRules` as `{ rules }`. All blocks that use `local/*` share this one object, because flat config rejects two different objects under the same plugin key.
- **`shopModuleNames`**: the modules whose tier is `shop` in `moduleTiers`.
- **`assertAcyclicModuleEdges(moduleDependsOn)`**: called at load time, so a cycle in the module graph makes every lint run fail.
- **`moduleDependencyPolicies`**: per-module `eslint-plugin-boundaries` policies built from `moduleFolderNames`:
  - A module may import only the `index.ts` of its `dependsOn` siblings. Values with no matching front-end folder, such as backend-only names, are filtered out.
  - A module's `spec` files may also reach a listed sibling's `tests/**`.
  - A `core` module is disallowed from importing any `shop` module.
- **`boundariesElements`**: element descriptors for `domain`, `module`, `kernel`, `ui`, `infrastructure`, `i18n`, `app` and `types`. They use `partialMatch: false`, and `domain` is listed before `module`.
- **`boundariesFiles`**: individually named files with categories (`composition-root`, `registry`, `ambient`, `spec`, `infra-app-state`).
- **`layerDependencyPolicies`**: the tier ladder for `boundaries/dependencies`, used with `default: 'disallow'`. It opens edges one by one (npm allowed, `types` readable by all, `i18n` self-only, `infrastructure` to `i18n`, and so on). The ladder is `i18n → infrastructure → ui → kernel → modules(+domain) → app`.
- Imports of `ALL_SPEC_GLOBS`, `DESIGN_POLICY`, `designLintConfig`, `uiGuidelinesConfig`, `bannedGluedTranslations` and `bannedLayoutReads` are used further down. That part of the file is not visible here.

## Relationships
- `scripts/module-manifest.ts` supplies `moduleDependsOn`, `moduleFolderNames`, `moduleTiers` and `assertAcyclicModuleEdges`. These drive the module boundary policies and the acyclicity check. `dependsOn` values are backend module names.
- `scripts/eslint/index.ts` provides the project-local rules, registered as the `local` plugin.
- `scripts/e2e/cypress-spec-globs.ts` provides `ALL_SPEC_GLOBS`, the Cypress spec file globs.
- `scripts/design-policy.ts` provides `DESIGN_POLICY`.
- `scripts/eslint/design-config.ts` provides `designLintConfig`.
- `scripts/eslint/ui-guidelines-config.ts` provides `uiGuidelinesConfig`, `bannedGluedTranslations` and `bannedLayoutReads`.

## Notes
- Order matters in two places:
  - In `boundariesElements`, the first matching descriptor wins, so `domain` precedes `module`.
  - In `layerDependencyPolicies`, the last matching policy wins, so later and narrower entries override earlier ones. `ui`'s ban on `session.ts` and `observability/**` relies on this.
- `boundaries/no-unknown-files` is meant to force every new file to be classified, so `boundariesFiles` lists files individually and never uses a wildcard.
- Imports that resolve outside `src/` (`@api`, `contracts/`, `tests/support/`) match no element, so the tier ladder doesn't see them.
- `app` can't be imported by anything, including modules. `src/kernel/route-link.ts` exists because of this.
- The layout selectors apply only to the file top level and to composable and store bodies. A function body's own consecutive `const`s are left to the author.
