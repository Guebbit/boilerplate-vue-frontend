---
source: scripts/eslint/design-config.ts
source_sha256: 0e725e4caf8974dcd3781e4d1adf71ca59377f7ab689664eec5119c9dce8dd69
context_sha256: 946c9db15a82d7921cad86c69f52515a118d526d182f818bdd2626a2d7c0b8a9
generated_at: 2026-12-14T09:39:49.103447+00:00
model: claude-code:claude-sonnet-5-5
---

# scripts/eslint/design-config.ts

## Purpose
Builds the Tailwind half of the project's design lint as ESLint flat-config blocks for `eslint.config.ts`, using `eslint-plugin-better-tailwindcss`. It reads the Tailwind `@theme` in `src/styles/main.css` live, so a newly added token is a valid class at once and the canonicaliser can rewrite an equal arbitrary value into it. Severities and the root font size come from `scripts/design-policy.ts`. Stylistic rules (class order, line wrapping, variable syntax) are deliberately left off, since they are formatting rather than design.

## Key elements
- `designLintConfig()` (the only export): returns an array of flat-config blocks.
  - **Main block**: applies to `src/**/*.{ts,vue}` and excludes `src/**/tests/**` and `src/**/*.spec.ts`. It registers the plugin and sets `entryPoint` (`DESIGN_POLICY.tailwindEntryPoint`), `rootFontSize`, and `detectComponentClasses: true`. It also sets the selectors: the plugin defaults plus the two custom ones below.
  - **Rules enabled**, with severities from `DESIGN_POLICY.severity`: `enforce-canonical-classes`, `no-conflicting-classes`, `no-deprecated-classes`, `no-duplicate-classes`, `no-restricted-classes`, `no-unknown-classes`.
  - **Per-file blocks**: one for each SFC that has scoped stylesheet classes, overriding `no-unknown-classes` for that file only.
- `CLASS_MAP_SELECTOR`: makes the plugin read strings and object values of any variable whose name matches `.*CLASSES`. This covers hoisted class maps that the plugin cannot see inside `computed(...)`.
- `CLASS_PROP_SELECTOR`: makes the plugin read string values of attributes named like `*-class` or `*Class`, so classes passed through props are linted.
- `restrictedClasses` (local): `DESIGN_POLICY.restrictedClasses` followed by every `ambiguousUtilities` entry with `restrict` set. Each such entry's `^` anchor is rewritten to `(?:^|:)` so a variant prefix such as `md:` still matches.
- `unknownClassesRule(ignore)` (local): builds the `[severity, { ignore }]` rule entry.
- `REPO_ROOT`: `process.cwd()`.

## Relationships
- `eslint.config.ts` spreads the blocks from `designLintConfig()` into the ESLint config.
- `scripts/design-policy.ts` supplies `DESIGN_POLICY`: severities, `tailwindEntryPoint`, `rootFontSize`, `restrictedClasses`, `ambiguousUtilities` and `vuetifyOwnedClasses`. It also supplies the `DesignSeverity` type.
- `scripts/eslint/stylesheet-classes.ts` supplies `readStylesheetClasses(REPO_ROOT)`, which returns the `global` classes and `scopedByFile` classes. It also supplies `ignorePatterns`, which turns class names into ignore patterns.
- `tests/unit/scripts/design-lint-config.spec.ts` tests this config.

## Notes
- The stylesheet classes are read each time `designLintConfig()` runs, not cached at module load.
- ESLint rule options replace rather than merge. Each scoped block therefore repeats the full global ignore list (`globalIgnore`, which includes the Vuetify-owned classes) and adds its own scoped patterns.
- `REPO_ROOT` uses `process.cwd()` because a spec under jsdom has no `file:` URL to derive it from. ESLint, and the plugin's relative `entryPoint`, are expected to run from the repo root.
- The restrict list is first-match-wins, so policy `restrictedClasses` take precedence over the derived ambiguous-utility entries.
