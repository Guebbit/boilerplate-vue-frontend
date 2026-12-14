---
source: src/ui/molecules/LegalPlaceholder.vue
source_sha256: a5d8b992a33c50d77dc3d3b7511352dc6da97d19f6aeaac71f4a91e11d653c3f
context_sha256: 1db6f1e92515af6467e76d17917651897685b578d8c480dda6db78731674b2a0
generated_at: 2026-12-14T08:32:48.647017+00:00
model: claude-code:claude-sonnet-5-5
---

# src/ui/molecules/LegalPlaceholder.vue

## Purpose
A placeholder shown on the Terms, Privacy and Legal notice pages (the Legal notice only while the operator is not set) until the operator supplies the real legal text. It renders a red error box saying the legal text is missing and describing what it must contain, followed by lorem ipsum filler. It deliberately contains no actual legal wording, so a template that is not yet a product cannot ship text someone might mistake for their own.

## Key elements
- **Named script block**: a plain `<script>` exporting `name: 'LegalPlaceholder'`, for devtools and `<KeepAlive>`, since `<script setup>` cannot declare a name.
- **`page` prop**: `'terms' | 'privacy' | 'legal'`. Selects which notice and filler to show.
- **`TITLE`**: the constant `'LEGAL TEXT MISSING'`. It is the same in every language and is wrapped in `lang="en"`.
- **`NOTICE`**: per-language (`en`, `it`) and per-page descriptions of the text that must be provided. They describe the text and are not the text itself.
- **`LOREM`**: Latin filler paragraphs per page: 6 for terms, 9 for privacy, 1 for legal. Rendered inside a `lang="la"` container.
- **`notice` computed**: reads `locale` from `useI18n()` and returns the Italian notice when the locale is `'it'`, otherwise the English one.
- **Template**: a root `div[data-test="legal-placeholder"]` containing a `v-alert` (`type="error"`, `variant="flat"`, `data-test="legal-missing"`) and a `div[data-test="legal-lorem"]`. The default `<slot />` sits inside the alert, after the notice.

## Relationships
No graph neighbors. At runtime it depends on `vue`, `vue-i18n` (`useI18n`, for the locale only) and the Vuetify `v-alert` component. The Terms, Privacy and Legal views are meant to use it, and the operator is expected to replace it there before going live.

## Notes
- The strings are constants rather than locale keys on purpose. The admin dictionary can change keys at runtime, while legal text ships with the template and its `NODE_TERMS_VERSION`.
- Only `en` and `it` notices exist. Any other locale falls back to English.
- The title and filler are not translated, and their `lang` attributes (`en`, `la`) mark that.
- The default slot is for the pages that use this component to list what each part of the app still needs written.
- The legal notice text points to the backend's `NODE_LEGAL_*` settings for the operator details.
