---
source: scripts/eslint/ui-guidelines-config.ts
source_sha256: dc7bb5d3450cb83323dd815dce3b87f132982e313bbe9e9de7e670a6a1c7abdf
context_sha256: 1c6a465e2e503437b7ca03bd1c2fa94339b596d2e4f9d1e6900e4ebb62bf7fc8
generated_at: 2026-12-15T05:15:54.303173+00:00
model: claude-code:claude-sonnet-5-5
---

# scripts/eslint/ui-guidelines-config.ts

## Purpose

Holds the UI-guideline ESLint rules that are plain configuration rather than custom `local/*` rule implementations. These cover shared rule ids, the Vue style guide, and a ban on hand-rolled locale formatting. It exists so `eslint.config.ts` can pull these blocks in as one unit. Shared rule ids (`no-restricted-syntax`, `no-restricted-properties`) are never frozen in the suppressions file. A hit needs a reasoned `eslint-disable-next-line`. The register of checks is `scripts/audit/ui-guidelines/register.yaml`.

## Key elements

- **`bannedLayoutReads`**: `no-restricted-syntax` entries that flag layout reads inside `computed()`. These are `getComputedStyle`, `getBoundingClientRect`, and `offset*`/`client*`/`scroll*` Width, Height, Top and Left. A computed re-runs in the render pass, so these force a reflow. It is exported because every `src/**` block that sets `no-restricted-syntax` needs it (the rule's options do not merge).
- **`bannedGluedTranslations`**: `no-restricted-syntax` selectors for a `t()` call (or a `.t()` method call) used inside a `+` expression or a template literal. A translator cannot reorder a sentence built that way. It is exported for the same reason as above and is also used in the template ban here.
- **`LOCALE_FORMATTING`** (private): the lists of banned `Intl.*` constructors (`DateTimeFormat`, `NumberFormat`, `RelativeTimeFormat`, `ListFormat`, `DurationFormat`, `DisplayNames`) and banned methods (`toLocaleString`, `toLocaleDateString`, `toLocaleTimeString`, `toFixed`, `toPrecision`).
- **`LOCALE_FORMAT_MESSAGE`** and **`LOCALE_FORMAT_DOORS`** (private): the shared error message, and the files allowed to format (`formatters.ts`, `money.ts`, `src/i18n/**`).
- **`bannedLocaleProperties`** and **`bannedLocaleSyntax`** (private): the same ban in two forms. The first is `no-restricted-properties` entries for scripts. The second is `vue/no-restricted-syntax` selectors for templates, including bracket access such as `x['toFixed']`.
- **`uiGuidelinesConfig(localPlugin)`**: returns the `Linter.Config[]` with three blocks:
  1. `src/**/*.vue`, excluding `src/**/tests/**`. It enables `local/field-autofill`, `local/no-number-input`, `local/submit-button`, `local/navigation-is-a-link` and `local/img-dimensions`. It also bans `@paste.prevent` and the native `<select>`, and turns on a set of non-layout Vue style-guide rules (priority B and C).
  2. `src/**/*.{ts,mts,tsx,vue}`, excluding tests. It applies the locale-format ban, and in templates also the glued-translation ban.
  3. The "doors" (`LOCALE_FORMAT_DOORS`), where both restricted rules are turned `off`.

## Relationships

- `eslint.config.ts` calls `uiGuidelinesConfig`. It passes in the single `local` plugin object it shares with this file, because flat config rejects two different objects under one plugin key. It also uses the exported `bannedLayoutReads` and `bannedGluedTranslations` in its own `src/**` blocks that set `no-restricted-syntax`.
- `tests/unit/scripts/design-lint-config.spec.ts` is the unit spec for this configuration.

## Notes

- `no-restricted-syntax` does not merge across flat-config blocks. This is why the layout-read and glued-translation arrays are exported and reused instead of being declared once.
- The `local/*` rules' current hits are frozen in the suppressions file. The shared rule ids and the Vue style-guide rules are not.
- Test files are out of scope for the locale ban, since they compute expected values with the call under test. Callers needing a machine format (a chart source, an input value) are told to use `eslint-disable-next-line <rule> -- <why>`.
- Several rules cite Vercel Web Interface Guidelines line references (`WIG:nn`) in comments.
