---
source: src/ui/molecules/LegalPlaceholder.vue
source_sha256: a5d8b992a33c50d77dc3d3b7511352dc6da97d19f6aeaac71f4a91e11d653c3f
context_sha256: 1db6f1e92515af6467e76d17917651897685b578d8c480dda6db78731674b2a0
generated_at: 2026-12-14T11:30:09.777789+00:00
model: claude-code:claude-sonnet-5-5
---

# src/ui/molecules/LegalPlaceholder.vue

## Purpose
A placeholder shown on the Terms and Privacy pages, and on the Legal notice page while the operator is not set. It shows a red error box saying the legal text is missing and describing what that text must cover. Below the box it renders Latin lorem ipsum. It deliberately contains no real legal wording, so a base template doesn't ship words someone could mistake for their own. The operator is expected to replace it in the view before going live.

## Key elements
- **Named component block**: a plain `<script>` that sets `name: 'LegalPlaceholder'`. This gives devtools and `<KeepAlive>` a stable name, because `<script setup>` can't declare one.
- **Prop `page`**: `'terms' | 'privacy' | 'legal'`. It selects which notice and which lorem paragraphs to show.
- **`TITLE`**: the constant `'LEGAL TEXT MISSING'`. It is always English and is wrapped in `<span lang="en">`.
- **`NOTICE`**: a description per language (`en`, `it`) and per page of the legal text still to be written. It describes the text and never supplies it.
- **`LOREM`**: Latin filler paragraphs per page. There are 6 for terms, 9 for privacy and 1 for legal. They are rendered inside `<div lang="la">`.
- **`notice`**: a computed value. It uses the Italian text when `useI18n().locale` is `'it'`, and English for any other locale.
- **Template**:
  - A `v-alert` with `type="error"` and `variant="flat"` shows the title, the notice and a default `<slot />`.
  - Below it, a `<p>` is rendered for each lorem paragraph.
  - Test hooks: `data-test="legal-placeholder"`, `legal-missing` and `legal-lorem`.

## Relationships
Standalone in the dependency graph. It imports only `vue` (`computed`) and `vue-i18n` (`useI18n`), and it renders Vuetify's `v-alert`. Its default slot lets the pages that use it list what each part of the app still needs written.

## Notes
- The texts are hard-coded constants, not locale keys. The admin dictionary can change a key at runtime, while legal text ships with the template and its `NODE_TERMS_VERSION`.
- The title and the lorem are not translated. `lang="en"` and `lang="la"` mark them for that reason.
- The `legal` notice tells the operator to set the details in the backend's `NODE_LEGAL_*` settings.
- Only `en` and `it` have notice text. Any other locale falls back to English.
