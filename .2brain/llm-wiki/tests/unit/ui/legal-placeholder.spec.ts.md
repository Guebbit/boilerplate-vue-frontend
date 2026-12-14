---
source: tests/unit/ui/legal-placeholder.spec.ts
source_sha256: 7b185b06530a8c32ac05029f61b4541994e917e9713d3335d3fb47dd93300765
context_sha256: 1db6f1e92515af6467e76d17917651897685b578d8c480dda6db78731674b2a0
generated_at: 2026-12-14T09:28:15.719819+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/ui/legal-placeholder.spec.ts

## Purpose
Vitest unit tests for the `LegalPlaceholder` component (`src/ui/molecules/LegalPlaceholder.vue`). This is the unfinished-text marker shown on the Terms, Privacy and Legal notice pages: a red box announcing that legal text is missing and describing it, followed by Latin filler. The tests also check that the theme's error colours stay readable.

## Key elements
- `mountPlaceholder(page, locale = 'en')` mounts the component with a `page` prop (`'terms' | 'privacy' | 'legal'`). It installs the real Vuetify instance and a `vue-i18n` instance (non-legacy mode, empty messages for the locale).
- `luminance(colour)` computes WCAG relative luminance. It first widens Vuetify's short `#rgb` form to `#rrggbb`.
- `contrast(a, b)` computes the WCAG contrast ratio of two colours.
- Test suite `LegalPlaceholder`:
  - **Per-page English title.** For each of the three pages, the `[lang="en"]` element inside `[data-test="legal-missing"]` reads `LEGAL TEXT MISSING`. The box text contains `[Legal text needed:` and `Provided by the user.]`.
  - **Per-page content and Latin paragraphs.** Terms and privacy describe different texts. The `[lang="la"]` block holds 6 `<p>` for terms, 9 for privacy and 1 for legal. The terms Latin starts with `Lorem ipsum`.
  - **Locale handling.** The Italian locale gives `[Testo legale necessario:` while keeping the `LEGAL TEXT MISSING` title. French renders identically to English.
  - **Order and accessibility.** The box has `role="alert"` and appears in the HTML before `data-test="legal-lorem"`.
  - **Theme contrast.** For the light and dark themes, `error` against `on-error` must have a contrast ratio of at least 4.5.

## Relationships
- The graph lists no neighbours for this file. It is a self-contained spec whose imports are the component under test, the shared Vuetify instance, `vitest`, `@vue/test-utils` and `vue-i18n`.

## Notes
- The tests rely on the `data-test` hooks `legal-missing` and `legal-lorem` and on the `lang` attributes `en` and `la`.
- The i18n messages are deliberately empty, so the component's English and Italian text must come from somewhere other than the injected i18n messages. The tests only vary the `locale` and check the rendered output.
- The contrast test casts the theme colours with `String(...)`, because Vuetify types colour values loosely.
