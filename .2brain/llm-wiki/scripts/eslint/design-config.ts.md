---
source: scripts/eslint/design-config.ts
source_sha256: 0e725e4caf8974dcd3781e4d1adf71ca59377f7ab689664eec5119c9dce8dd69
context_sha256: 0537fcf77bd6f80e50d9f7629b2ac5a5c3973bd21c84bfa0f3cb7596f558fcf2
generated_at: 2026-12-19T04:25:03.825550+00:00
model: claude-code:claude-sonnet-5-5
---

# scripts/eslint/design-config.ts

## Purpose
Builds the Tailwind half of the project's design lint as ESLint flat-config blocks for `eslint.config.ts`. It uses `eslint-plugin-better-tailwindcss` and reads the Tailwind `@theme` in `src/styles/main.css` live. A token added there is a valid class immediately, and the canonicaliser rewrites an equal arbitrary value into it. Severities and the root font size come from `scripts/design-policy.ts`.

## Key elements
- **`designLintConfig()`** is the only export. It returns an array of flat-config blocks:
  - The first block covers `src/**/*.{ts,vue}` and excludes `src/**/tests/**` and `src/**/*.spec.ts`. It registers the plugin and sets the plugin settings: `entryPoint`, `rootFontSize`, `detectComponentClasses: true`, and the selectors. It enables these rules at the policy's severities: `enforce-canonical-classes`, `no-conflicting-classes`, `no-deprecated-classes`, `no-duplicate-classes`, `no-restricted-classes` and `no-unknown-classes`.
  - It then adds one extra block per scoped-stylesheet file (from `stylesheets.scopedByFile`). That block overrides only `no-unknown-classes`.
- **`CLASS_MAP_SELECTOR`** makes the plugin read every string and object value in a variable whose name matches `.*CLASSES`. This covers class maps hoisted to `const NAME_CLASSES = {…} as const`, which the plugin can't see inside `computed(() => ({…})[key])`.
- **`CLASS_PROP_SELECTOR`** makes the plugin read string attributes named `*-class` or `*Class` (e.g. `rounded-class`, `roundedClass`). Without it, classes passed through props would go unlinted.
- **`REPO_ROOT`** is `process.cwd()`. ESLint runs from the repo root, and a jsdom spec has no `file:` URL to derive it from.
- **Restricted classes** are built from `DESIGN_POLICY.restrictedClasses` plus each `ambiguousUtilities` entry marked `restrict`. For the latter, the leading `^` of the policy pattern is rewritten to `(?:^|:)` so a variant prefix such as `md:` still matches.
- **Global ignore list** for `no-unknown-classes` is `ignorePatterns(stylesheets.global)` plus `DESIGN_POLICY.vuetifyOwnedClasses`.

## Relationships
- `scripts/design-policy.ts` supplies `DESIGN_POLICY` (severities, `tailwindEntryPoint`, `rootFontSize`, `restrictedClasses`, `ambiguousUtilities`, `vuetifyOwnedClasses`) and the `DesignSeverity` type.
- `scripts/eslint/stylesheet-classes.ts` supplies `readStylesheetClasses(REPO_ROOT)`, which returns `global` and `scopedByFile` classes, and `ignorePatterns`, which converts classes to ignore patterns.
- `eslint.config.ts` is the consumer. It calls `designLintConfig()` and spreads the result into the flat config.
- `tests/unit/scripts/design-lint-config.spec.ts` and `tests/unit/scripts/mutation/ci/waves.spec.ts` are related through the dependency graph. The file shows no direct interaction with either.

## Notes
- Stylistic rules are deliberately off (class order, line wrapping, variable syntax). They are formatting rather than design, and enabling them would reflow the whole tree.
- A scoped stylesheet class is ignored only in its own SFC's block, because its CSS reaches nowhere else.
- ESLint rule options replace rather than merge, so each scoped block repeats the whole global ignore list.
- The stylesheets are read on every call, so the config is not cached.
- The plugin's `restrict` entries are `{ pattern, message }` objects, and the first match wins.
