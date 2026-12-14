---
source: scripts/eslint/design-config.ts
source_sha256: 0e725e4caf8974dcd3781e4d1adf71ca59377f7ab689664eec5119c9dce8dd69
context_sha256: 946c9db15a82d7921cad86c69f52515a118d526d182f818bdd2626a2d7c0b8a9
generated_at: 2026-12-14T07:52:10.004011+00:00
model: claude-code:claude-sonnet-5-5
---

# scripts/eslint/design-config.ts

## Purpose
Builds the Tailwind half of the repo's design lint as ESLint flat-config blocks for `eslint.config.ts`, using `eslint-plugin-better-tailwindcss`. Tokens are read live from the Tailwind `@theme` in `src/styles/main.css`, so a newly added token is valid at once and the canonicaliser can rewrite an equal arbitrary value into it. Severities and other knobs come from `scripts/design-policy.ts`.

## Key elements
- `designLintConfig()` is the only export. It returns an array of flat-config blocks:
  - **Main block**: applies to `src/**/*.{ts,vue}`, excluding `src/**/tests/**` and `src/**/*.spec.ts`. It registers the plugin and sets plugin settings: `entryPoint` and `rootFontSize` from the policy, `detectComponentClasses: true`, and selectors. It enables these rules at policy-defined severities: `enforce-canonical-classes`, `no-conflicting-classes`, `no-deprecated-classes`, `no-duplicate-classes`, `no-restricted-classes` and `no-unknown-classes`.
  - **Per-file blocks**: one for each SFC that has scoped stylesheet classes. Each overrides `no-unknown-classes` for that file only.
- `CLASS_MAP_SELECTOR` is a selector for variables named `.*CLASSES`. It matches their strings and object values. It lets the plugin see class maps hoisted to top-level `const NAME_CLASSES = {…} as const`.
- `CLASS_PROP_SELECTOR` is a selector for attributes named `.*(?:-class|Class)`, such as `rounded-class` or `roundedClass`. It matches string values. This lints classes passed through component props.
- `REPO_ROOT` is `process.cwd()`. It is used instead of a `file:` URL because specs under jsdom have none.
- `restrictedClasses` is built inside `designLintConfig()`. It is `DESIGN_POLICY.restrictedClasses` plus every `ambiguousUtilities` entry marked `restrict`, as `{ pattern, message }`. Each pattern has its leading `^` rewritten to `(?:^|:)` so a variant prefix such as `md:` still matches.
- `unknownClassesRule(ignore)` is an internal helper. It returns the `[severity, { ignore }]` rule entry.

## Relationships
- `eslint.config.ts` calls `designLintConfig()` and includes the returned blocks in the flat config.
- `scripts/design-policy.ts` supplies `DESIGN_POLICY` (severities, `tailwindEntryPoint`, `rootFontSize`, `vuetifyOwnedClasses`, `restrictedClasses`, `ambiguousUtilities`) and the `DesignSeverity` type.
- `scripts/eslint/stylesheet-classes.ts` supplies `readStylesheetClasses(REPO_ROOT)`, which returns `global` and `scopedByFile` classes, and `ignorePatterns()`, which turns class sets into ignore patterns.
- `tests/unit/scripts/design-lint-config.spec.ts` is the unit spec for this config.

## Notes
- The stylesheet classes are read each time `designLintConfig()` runs, not cached at module load.
- ESLint rule options replace rather than merge, so each scoped block repeats the full global ignore list and appends its own scoped patterns.
- Stylistic rules are deliberately not enabled (class order, line wrapping, variable syntax). They are formatting, not design, and would reflow the whole tree.
- Test files are excluded because they hold fixtures, not styling.
- Restricted patterns are matched first-match-wins, so the policy's `restrictedClasses` take precedence over the ambiguous-utility entries.
