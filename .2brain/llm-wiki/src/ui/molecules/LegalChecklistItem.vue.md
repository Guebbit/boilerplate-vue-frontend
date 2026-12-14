---
source: src/ui/molecules/LegalChecklistItem.vue
source_sha256: 64fc29331878056de19337b5608fb93cc3d81e9a03398c9257e3cbdccc8896b1
context_sha256: 1db6f1e92515af6467e76d17917651897685b578d8c480dda6db78731674b2a0
generated_at: 2026-12-14T08:32:42.009899+00:00
model: claude-code:claude-sonnet-5-5
---

# src/ui/molecules/LegalChecklistItem.vue

## Purpose
Renders one line (`<li>`) of the red missing-text box's checklist. It shows a description of the legal text the operator must write, followed by Latin filler. It carries no legal wording itself. Its text is a constant passed in through props, not a locale key, because legal text never goes through the runtime dictionary (same convention as `LegalPlaceholder`).

## Key elements
- **`LegalChecklistText`** (exported interface): the description in two languages, `en` (the fallback) and `it`.
- **Default export `{ name: 'LegalChecklistItem' }`**: a separate plain `<script>` block that gives the component a stable `name` for devtools and `<KeepAlive>`. `<script setup>` cannot declare a name itself.
- **`text` prop** (`LegalChecklistText`): the description to display.
- **`LOREM`**: the constant `'Lorem ipsum dolor sit amet, consectetur adipiscing elit.'`.
- **`description`** (computed): returns `text.it` when the `vue-i18n` `locale` is `'it'`, and `text.en` otherwise.
- **Template**: `<li data-test="legal-checklist-item">` containing the description and a `<span lang="la">` with the filler.

## Relationships
No graph neighbors. It depends only on `vue` (`computed`) and `vue-i18n` (`useI18n`, used for the current locale).

## Notes
- `vue-i18n` is used only to read `locale`. No dictionary keys are looked up.
- Any locale other than `'it'` gets the English text.
- The filler is Latin in every language, so it is marked `lang="la"`.
- The `data-test="legal-checklist-item"` attribute is the hook for tests.
