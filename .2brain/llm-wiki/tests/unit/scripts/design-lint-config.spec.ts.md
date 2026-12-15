---
source: tests/unit/scripts/design-lint-config.spec.ts
source_sha256: f2a5b96c4c3c98de38ad96f7c8cdfc9a59971d031854319bf138adf3db61c0f6
context_sha256: e9b50628da8f4d5ec6a1ff50b72e84d2853128cf0462010e3a98ebe371adcd9d
generated_at: 2026-12-14T12:32:11.372479+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/scripts/design-lint-config.spec.ts

## Purpose
Vitest spec that runs the project's design lint for real, using an actual `ESLint` instance on small `.vue` snippets. It checks two halves of the lint: the Tailwind class rules, and the UI-guideline rules. For the Tailwind half, the plugin must find `src/styles/main.css`, read its `@theme`, and reach class maps hoisted to `*_CLASSES` consts. If the stylesheet path breaks, theme classes turn "unknown" or "non-canonical". These cases then fail, so the lint doesn't go quiet.

## Key elements
- **`eslint`**: an `ESLint` instance built from `pluginVue.configs['flat/base']`, `reportUnusedDisableDirectives: 'error'`, `vue/comment-directive` with unused-disable reporting, and `designLintConfig()`.
- **`guidelines`**: an `ESLint` instance built from the Vue base config and `uiGuidelinesConfig({ rules: localRules as never })`. It also adds a `no-restricted-syntax` block for `src/**/*.vue` using `bannedLayoutReads`. This mirrors how `eslint.config.ts` wires them.
- **`ruleIdsOf(template, script?)`**: lints a snippet as a virtual `.vue` file under `src/` with `eslint` and returns the reported rule ids.
- **`guidelineIdsOf(template, script?, filePath?)`**: the same, but uses `guidelines` and accepts a custom file path.
- **`mismatches(snippets, idsOf, expected)`**: returns the snippets whose rule ids differ from `expected`. An empty list means all matched.
- **`describe('design lint, Tailwind class rules')`** covers these cases:
  - Classes defined by the theme or scale pass.
  - Canonical-spelling, duplicate and conflicting class reports.
  - Hoisted `*_CLASSES` maps are read.
  - Unused template disables fail.
  - Unknown classes are reported (`text-red-500`, `position-fixed`, `shadow-lg`, `rounded-3xl`). The app's own classes and Vuetify's elevation pass.
  - The v3 bare `rounded` is refused.
  - Component-prop classes (`rounded-class` on `LazyImage`) are checked.
  - A list of must-not-improvise classes is checked for `no-restricted-classes`. It includes arbitrary values, raw colors, `h-screen`, `transition-all` and `outline-none`.
  - Tokens, scale steps and refinements (`z-toast`, `w-1/2`, `hover:text-primary`) pass.
  - A reasoned `eslint-disable-next-line` works for a one-off arbitrary value.
- **`describe('UI guidelines, configured rules')`** covers these cases:
  - `@paste.prevent` is refused (`vue/no-restricted-v-on`).
  - A native `<select>` is refused, and `v-select` passes (`vue/no-restricted-html-elements`).
  - Layout reads inside `computed()` are refused (`no-restricted-syntax`).
  - Hand-rolled locale formatting is refused in scripts (`no-restricted-properties`) and in templates (`vue/no-restricted-syntax`). This covers `toFixed`, `toLocaleString` and `Intl.NumberFormat`.
  - `Intl.Collator`, `PluralRules`, `Segmenter` and `Locale` are allowed.
  - Three "door" files are exempt from the formatting rule: `src/infrastructure/utils/formatters.ts`, `src/infrastructure/utils/money.ts` and one under `src/i18n/`.
  - A fixture under a module `tests/` folder is exempt.
  - Another case (about the Vue style guide, priority B) is cut off in the visible content.

## Relationships
- **`scripts/eslint/design-config.ts`**: provides `designLintConfig()`, the Tailwind/design flat-config blocks under test.
- **`scripts/eslint/index.ts`**: the default export is the local rules object. It is passed to `uiGuidelinesConfig` as `rules`.
- **`scripts/eslint/ui-guidelines-config.ts`**: provides `uiGuidelinesConfig` and `bannedLayoutReads`, the UI-guideline blocks and the banned layout-read selectors.

## Notes
- The Tailwind cases depend on the real `src/styles/main.css`. Snippets are linted with a `filePath` under `src/`, so they match the `src/**` file globs.
- `as never` on the local rules papers over a type mismatch between typescript-eslint's rule type and ESLint's own, as in the RuleTester specs.
- Several tests loop over lists and collect failing names, rather than asserting per item. A failure then shows exactly which class or snippet was wrong.
- The unused-disable test only checks that something is reported, not which rule.
