---
source: tests/unit/ui/legal-placeholder.spec.ts
source_sha256: 7b185b06530a8c32ac05029f61b4541994e917e9713d3335d3fb47dd93300765
context_sha256: 5c9c1d2fda4161c4a08af5a8c0e2d1a72a4024ef0c934ed3635dca8bc6fb933d
generated_at: 2026-12-25T00:02:14.610179+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/ui/legal-placeholder.spec.ts

## Purpose
Vitest unit tests for the `LegalPlaceholder` molecule (`src/ui/molecules/LegalPlaceholder.vue`). The component is the unfinished-text marker on the Terms, Privacy and Legal notice pages: a red box saying the legal text is missing and describing it, followed by Latin filler. The tests cover content per page, language handling, accessibility and theme contrast.

## Key elements
- `mountPlaceholder(page, locale = 'en')`: mounts the component with the `page` prop (`'terms' | 'privacy' | 'legal'`). It uses the real Vuetify instance and a `vue-i18n` instance (non-legacy) with empty messages for the given locale.
- `luminance(colour)`: computes WCAG relative luminance. It first widens Vuetify's short `#rgb` form to `#rrggbb`.
- `contrast(a, b)`: computes the WCAG contrast ratio of two colours.
- Test cases in `describe('LegalPlaceholder')`:
  - **English box (per page):** for each page, `[data-test="legal-missing"]` contains a `[lang="en"]` title `LEGAL TEXT MISSING`, plus `[Legal text needed:` and `Provided by the user.]`.
  - **Per-page content:** terms and privacy show different text. The Latin block (`[lang="la"]`) has 6 `<p>` for terms, 9 for privacy and 1 for legal. Terms' first paragraph starts with `Lorem ipsum`.
  - **Locale:** `it` gives `[Testo legale necessario:` while keeping the `LEGAL TEXT MISSING` title. `fr` renders the same as `en`.
  - **Order and role:** the box has `role="alert"` and comes before `data-test="legal-lorem"` in the HTML.
  - **Theme contrast:** for the light and dark themes, `error` against `on-error` from `vuetify.theme.computedThemes` must have a contrast of at least 4.5:1.

## Relationships
- Imports the component `src/ui/molecules/LegalPlaceholder.vue` and the shared `@/ui/vuetify` instance. The contrast test reads the theme colours from that instance.
- The neighbour `tests/unit/scripts/ci/known-until.spec.ts` is a separate unit spec. This file does not call it, and the content shows no direct code interaction between them.

## Notes
- The contrast test casts colours with `String(...)`. Vuetify types them as text, a number or a colour object, and the theme declares text.
- The English title stays in the box for Italian visitors, and the unsupported locale `fr` falls back to English. The i18n messages passed in are empty, so the translations are evidently handled by the component itself (inferred from the tests).
