---
source: scripts/eslint/ui-guidelines-config.ts
source_sha256: dc7bb5d3450cb83323dd815dce3b87f132982e313bbe9e9de7e670a6a1c7abdf
context_sha256: 1c6a465e2e503437b7ca03bd1c2fa94339b596d2e4f9d1e6900e4ebb62bf7fc8
generated_at: 2026-12-14T09:42:01.076785+00:00
model: claude-code:claude-sonnet-5-5
---

# scripts/eslint/ui-guidelines-config.ts

## Purpose
Holds the UI-guideline lint rules that are plain configuration rather than custom `local/*` rules: shared rule selectors, the Vue style guide, and a ban on hand-rolled locale formatting. It exports ESLint flat-config blocks plus two selector lists that other `src/**` blocks reuse. Shared rule ids (`no-restricted-syntax`, `no-restricted-properties`) are never frozen as suppressions. A hit takes a reasoned `eslint-disable-next-line`.

## Key elements
- `bannedLayoutReads`: `no-restricted-syntax` entries that ban layout reads inside `computed()`. These are `getComputedStyle`, `getBoundingClientRect`, and `offset*`/`client*`/`scroll*` Width/Height/Top/Left members. Each forces a reflow on every render.
- `bannedGluedTranslations`: selectors that ban a translated sentence glued from pieces. They match a call to `t(...)` (by `callee.name` or `callee.property.name`, with an optional `$` prefix) as a direct child of a `+` BinaryExpression or a TemplateLiteral, so a translator cannot reorder the sentence.
- `uiGuidelinesConfig(localPlugin)`: returns the `Linter.Config[]` with three blocks:
  1. `src/**/*.vue` (excluding `src/**/tests/**`): registers the `local` plugin and enables `local/field-autofill`, `local/no-number-input`, `local/submit-button`, `local/navigation-is-a-link` and `local/img-dimensions`. It also sets `vue/no-restricted-v-on` (blocks `paste.prevent`) and `vue/no-restricted-html-elements` (native `<select>`), plus a list of Vue style-guide rules (priority B and C, non-layout).
  2. `src/**/*.{ts,mts,tsx,vue}` (excluding `__tests__`, `tests`, and `*.spec.ts`): the locale-format ban. Scripts use `no-restricted-properties`. Templates use `vue/no-restricted-syntax`, which also includes `bannedGluedTranslations`.
  3. The "doors": `no-restricted-properties` and `vue/no-restricted-syntax` are turned off.
- Internal (not exported) constants:
  - `LOCALE_FORMATTING` lists the banned `Intl.*` constructors and the `toLocale*`, `toFixed` and `toPrecision` methods.
  - `LOCALE_FORMAT_MESSAGE` is the shared error message.
  - `LOCALE_FORMAT_DOORS` lists the files allowed to format: `src/infrastructure/utils/formatters.ts`, `money.ts` and `src/i18n/**`.
  - `bannedLocaleProperties` and `bannedLocaleSyntax` are derived from the constants above. The syntax list also catches computed access such as `x['toFixed']`.

## Relationships
- `eslint.config.ts` calls `uiGuidelinesConfig` with its single `local` plugin object. Flat config rejects two different objects under one plugin key. It also uses `bannedLayoutReads` and `bannedGluedTranslations` in its own `src/**` blocks that set `no-restricted-syntax`, which does not merge across blocks.
- `tests/unit/scripts/design-lint-config.spec.ts` is the unit test for this configuration.

## Notes
- Because `no-restricted-syntax` doesn't merge, any block that sets it must re-include `bannedLayoutReads` and `bannedGluedTranslations`.
- Only the `local/*` rules have their current hits frozen. The shared rule ids and the Vue style-guide set are never frozen.
- Machine formats, such as a chart source or an input value, are meant to use `eslint-disable-next-line <rule> -- <why>`.
- Tests are excluded from the locale ban because they compute expected values with the call under test.
- Rule comments cite Vercel Web Interface Guidelines line references (`WIG:nn`).
