---
source: scripts/eslint/ui-guidelines-config.ts
generated_at: 2026-12-14T07:54:00.910936+00:00
model: claude-code:claude-sonnet-5-5
---

# scripts/eslint/ui-guidelines-config.ts

## Purpose
Holds the UI-guideline lint rules that are plain configuration (as opposed to the custom `local/*` rules in `scripts/eslint/`): shared rule selectors, a Vue style-guide rule set, and a ban on hand-rolled locale formatting. It exports flat-config blocks for `eslint.config.ts` to consume. Shared rule ids (`no-restricted-syntax`, `no-restricted-properties`) are never frozen in the suppressions file; a hit needs a reasoned `eslint-disable-next-line`.

## Key elements
- `bannedLayoutReads`: `no-restricted-syntax` entries banning layout reads (`getComputedStyle`, `getBoundingClientRect`, `offset*/client*/scroll*` Width/Height/Top/Left) inside `computed()`, since they force a reflow on each render.
- `bannedGluedTranslations`: entries banning `t(...)` calls (as a plain callee or a property callee, e.g. `$t`-style member calls matched by `/^\$?t$/`) that are concatenated with `+` or interpolated in a template literal, so a translator can reorder a whole sentence.
- `uiGuidelinesConfig(localPlugin)`: returns the `Linter.Config[]` with three blocks:
  1. `src/**/*.vue` (excluding `src/**/tests/**`): registers the `local` plugin and enables `local/field-autofill`, `local/no-number-input`, `local/submit-button`, `local/navigation-is-a-link` and `local/img-dimensions`. It also bans a `paste` handler with the `prevent` modifier (`vue/no-restricted-v-on`) and a native `<select>` (`vue/no-restricted-html-elements`), and turns on a set of Vue style-guide rules (priority B and C, non-layout).
  2. The locale-format ban on `src/**/*.{ts,mts,tsx,vue}` (excluding `__tests__`, `tests` and `*.spec.ts`): `no-restricted-properties` for scripts, and `vue/no-restricted-syntax` for templates, which also includes `bannedGluedTranslations`.
  3. The "doors": turns both restricted rules off for the files that may format for display.
- Module-private helpers: `LOCALE_FORMATTING` (the banned `Intl.*` members and `toLocaleString`/`toFixed`-style methods), `LOCALE_FORMAT_MESSAGE`, `LOCALE_FORMAT_DOORS` (`src/infrastructure/utils/formatters.ts`, `src/infrastructure/utils/money.ts`, `src/i18n/**`), `bannedLocaleProperties` and `bannedLocaleSyntax`. The syntax variant also catches computed access such as `x['toFixed']`.

## Relationships
- `eslint.config.ts` calls `uiGuidelinesConfig` and passes in the single shared `local` plugin object (flat config refuses two different objects under one plugin key). It also uses `bannedLayoutReads` and `bannedGluedTranslations` in its own `src/**` blocks that set `no-restricted-syntax`, because that rule's options do not merge across blocks.
- `tests/unit/scripts/design-lint-config.spec.ts` is the unit spec for this lint configuration. The file itself only shows that it is related; the specific assertions are not visible here.

## Notes
- `no-restricted-syntax` does not merge between flat-config blocks, so each `src/**` block that sets it must include the shared arrays itself.
- Only the `local/*` rules' current hits are frozen in the suppressions file. The shared rule ids and the Vue style-guide rules are not.
- The locale ban deliberately omits `Collator`, `Segmenter`, `PluralRules` and `Locale`, because they format nothing.
- Tests are excluded from the locale ban because they compute expected values with the same calls under test.
- The message for the locale ban says a machine format (a chart source, an input value) should use `eslint-disable-next-line <rule> -- <why>`.
