---
source: tests/unit/ui/legal-placeholder.spec.ts
source_sha256: 7b185b06530a8c32ac05029f61b4541994e917e9713d3335d3fb47dd93300765
context_sha256: 5c9c1d2fda4161c4a08af5a8c0e2d1a72a4024ef0c934ed3635dca8bc6fb933d
generated_at: 2026-12-19T04:49:08.119983+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/ui/legal-placeholder.spec.ts

## Purpose
Vitest unit tests for the `LegalPlaceholder` molecule (`src/ui/molecules/LegalPlaceholder.vue`). The component is the unfinished-text marker on the Terms, Privacy and Legal notice pages: a red box saying the legal text is missing and describing it, followed by Latin filler. The tests check its content per page and per language, its accessibility role, and the contrast of the theme's error colours.

## Key elements
- `mountPlaceholder(page, locale = 'en')` mounts the component with a `page` prop (`'terms' | 'privacy' | 'legal'`). It installs the real Vuetify instance (`@/ui/vuetify`) and a vue-i18n instance (`legacy: false`) with empty messages for the given locale.
- `luminance(colour)` computes WCAG relative luminance. It first widens Vuetify's short `#rgb` form to `#rrggbb`.
- `contrast(a, b)` returns the WCAG contrast ratio of two colours.
- The `describe('LegalPlaceholder')` block has these tests:
  - For each of the three pages, the `[data-test="legal-missing"]` box contains a `[lang="en"]` title `LEGAL TEXT MISSING`. Its text also contains `[Legal text needed:` and `Provided by the user.]`.
  - Terms and Privacy describe different text. The `[lang="la"]` section has 6 `<p>` elements for terms, 9 for privacy and 1 for legal. The terms Latin starts with "Lorem ipsum" and differs from the privacy Latin.
  - Locale handling: `it` gives `[Testo legale necessario:` while keeping the `LEGAL TEXT MISSING` title. Any other locale (tested with `fr`) renders the same text as `en`.
  - The box has `role="alert"`, and `legal-missing` appears before `legal-lorem` in the HTML.
  - For the light and dark themes, `error` against `on-error` in `vuetify.theme.computedThemes` has a contrast of at least 4.5:1.

## Relationships
The only graph neighbor is `tests/unit/scripts/ci/known-until.spec.ts`. This file has no import-level interaction with it. The two are sibling unit specs under `tests/unit/`. The only dependencies visible here are the component, the Vuetify setup, `@vue/test-utils`, `vue-i18n` and vitest.

## Notes
- Tests rely on the `data-test` hooks `legal-missing` and `legal-lorem` and on `lang` attributes (`en`, `la`) in the component's markup.
- The i18n messages are deliberately empty, so the placeholder's text comes from the component itself and not from translation files.
- The contrast test reads the computed theme colours as strings with `String(...)`. Vuetify's typing allows other value types, but the theme declares text.
