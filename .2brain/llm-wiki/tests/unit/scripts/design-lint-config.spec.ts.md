---
source: tests/unit/scripts/design-lint-config.spec.ts
source_sha256: f2a5b96c4c3c98de38ad96f7c8cdfc9a59971d031854319bf138adf3db61c0f6
context_sha256: e9b50628da8f4d5ec6a1ff50b72e84d2853128cf0462010e3a98ebe371adcd9d
generated_at: 2026-12-14T09:16:23.737044+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/scripts/design-lint-config.spec.ts

## Purpose
Vitest spec that runs the project's design lint for real, using actual `ESLint` instances on small `.vue` snippets. It checks that the Tailwind plugin finds `src/styles/main.css`, reads its `@theme`, and sees class maps hoisted to `*_CLASSES` consts. If the stylesheet path breaks, theme classes become "unknown" or "non-canonical" and these tests fail, so the lint can't go quiet unnoticed. It also covers the UI-guideline rule blocks.

## Key elements
- `eslint`: an `ESLint` using `pluginVue.configs['flat/base']`, `reportUnusedDisableDirectives: 'error'`, `vue/comment-directive` with unused-disable reporting, and `designLintConfig()`.
- `guidelines`: an `ESLint` using the Vue base config, `uiGuidelinesConfig({ rules: localRules as never })`, and a `src/**/*.vue` block setting `no-restricted-syntax` to `bannedLayoutReads`.
- `ruleIdsOf(template, script?)`: wraps the snippet in `<template>`/`<script>`, lints it as a virtual `.vue` file under `src/` with `eslint`, and returns the reported rule ids.
- `guidelineIdsOf(template, script?, filePath?)`: the same, but uses `guidelines` and accepts a custom file path.
- `mismatches(snippets, idsOf, expected)`: returns the snippets whose rule ids differ from `expected`; an empty list means all matched.
- `describe('design lint, Tailwind class rules')` covers:
  - Valid theme and scale classes pass.
  - Canonical-spelling, duplicate and conflicting class reports.
  - Class strings in hoisted `*_CLASSES` maps are read.
  - An unused template disable fails.
  - Unknown classes (`text-red-500`, `position-fixed`, `shadow-lg`, `rounded-3xl`) are reported, while the app's own `surface-glow`, Vuetify's `elevation-*` and the radius names pass.
  - Component props such as `rounded-class` are read.
  - A list of refused classes (arbitrary values, raw colors, `h-screen`, `transition-all`, `outline-none`, etc.) must all trigger `no-restricted-classes`.
  - Tokens and scale steps (`z-toast`, `w-1/2`, ...) pass.
  - A reasoned disable allows a one-off arbitrary value.
- `describe('UI guidelines, configured rules')` covers:
  - `@paste.prevent` is refused (`vue/no-restricted-v-on`).
  - Native `<select>` is refused (`vue/no-restricted-html-elements`), while `v-select` passes.
  - Layout reads inside `computed()` (`getBoundingClientRect`, `offsetHeight`, `getComputedStyle`) are refused (`no-restricted-syntax`).
  - Hand-rolled locale formatting (`toFixed`, `toLocaleString`, `Intl.NumberFormat` and similar) is refused in scripts (`no-restricted-properties`) and in templates (`vue/no-restricted-syntax`).
  - Non-formatting `Intl` classes (`Collator`, `PluralRules`, `Segmenter`, `Locale`) pass.
  - Three "door" files (two under `src/infrastructure/utils/`, plus one under `src/i18n/`) are exempt.
  - A fixture under a module `tests` folder is exempt.

## Relationships
- `scripts/eslint/design-config.ts`: provides `designLintConfig()`, the Tailwind/design blocks under test in `eslint`.
- `scripts/eslint/index.ts`: its default export (the local rules) is passed to `uiGuidelinesConfig` as `rules`.
- `scripts/eslint/ui-guidelines-config.ts`: provides `uiGuidelinesConfig` and `bannedLayoutReads`, which build the `guidelines` instance.

## Notes
- Snippets are linted with `lintText` under a virtual path inside `src/`, so path-scoped config blocks and exemptions apply.
- `localRules as never` works around typescript-eslint's rule type not matching ESLint's own, as in the RuleTester specs.
- Some assertions check exact rule-id arrays (for example, `max-w-[1280px]` yields both `enforce-canonical-classes` and `no-restricted-classes`), so adding a rule that fires on the same snippet can break them.
- Several tests loop over snippet lists and collect the failures into an array, then assert it equals `[]`. A failing run then names the offending snippets.
