---
source: tests/unit/ui/legal-placeholder.spec.ts
source_sha256: 7b185b06530a8c32ac05029f61b4541994e917e9713d3335d3fb47dd93300765
context_sha256: 1db6f1e92515af6467e76d17917651897685b578d8c480dda6db78731674b2a0
generated_at: 2026-12-14T12:44:29.630470+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/ui/legal-placeholder.spec.ts

## Purpose
Vitest unit tests for the `LegalPlaceholder` molecule (`src/ui/molecules/LegalPlaceholder.vue`). The component is the unfinished-text marker on the Terms, Privacy and Legal notice pages. It shows a red "legal text missing" box that describes the missing text, followed by Latin filler. The tests check the content for each page and language, the order and accessibility role of the box, and the contrast of the theme's error colours.

## Key elements
- `mountPlaceholder(page, locale = 'en')` mounts the component for `'terms' | 'privacy' | 'legal'`. It uses the real Vuetify instance and a `vue-i18n` instance (non-legacy mode) with an empty message set for the given locale.
- `luminance(colour)` computes WCAG relative luminance. It first expands Vuetify's short `#rgb` form to `#rrggbb`.
- `contrast(a, b)` returns the WCAG contrast ratio of two colours.
- Test cases in `describe('LegalPlaceholder')`:
  - **English title and description** (for all three pages): `[data-test="legal-missing"]` contains a `[lang="en"]` element reading `LEGAL TEXT MISSING`. The box text contains `[Legal text needed:` and `Provided by the user.]`.
  - **Per-page content**: the terms and privacy boxes have different text. Terms has 6 Latin `<p>` paragraphs inside `[lang="la"]`, privacy has 9, and legal has 1. The terms text starts with "Lorem ipsum", and the terms and privacy Latin text differ.
  - **Locale**: `it` shows `[Testo legale necessario:` and still shows `LEGAL TEXT MISSING`. An unsupported locale (`fr`) renders the same text as `en`.
  - **Order and role**: the box has `role="alert"` and appears in the HTML before `data-test="legal-lorem"`.
  - **Theme contrast**: for both the `light` and `dark` themes, `colors.error` against `colors['on-error']` must have a contrast ratio of at least 4.5:1.

## Relationships
- The file has no neighbors in the dependency graph. It imports the component under test and the shared Vuetify instance, but no graph-tracked file interacts with it.

## Notes
- The box and filler are located through `data-test="legal-missing"`, `data-test="legal-lorem"`, and the `lang` attributes (`en`, `la`).
- The i18n messages are deliberately empty. The expected English and Italian strings therefore come from the component itself, not from message files. This follows from the test setup.
- The contrast test casts the colour values with `String(...)`, because Vuetify types theme colours loosely.
