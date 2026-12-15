---
source: src/ui/molecules/LegalChecklistItem.vue
source_sha256: 64fc29331878056de19337b5608fb93cc3d81e9a03398c9257e3cbdccc8896b1
context_sha256: 1db6f1e92515af6467e76d17917651897685b578d8c480dda6db78731674b2a0
generated_at: 2026-12-14T11:30:00.100309+00:00
model: claude-code:claude-sonnet-5-5
---

# src/ui/molecules/LegalChecklistItem.vue

## Purpose
Renders one `<li>` line of the checklist inside the red missing-text box. It shows a description of the legal text the operator must write, followed by Latin filler. Like `LegalPlaceholder`, it carries no legal wording. Its text is a constant passed in as a prop, not a locale key, because legal text never goes through the runtime dictionary.

## Key elements
- **`LegalChecklistText`** (exported interface): the description in each language, with `en` (the fallback) and `it`.
- **Default export `{ name: 'LegalChecklistItem' }`**: a separate plain `<script>` block that gives the SFC a stable `name` for devtools and `<KeepAlive>`. `<script setup>` cannot declare a name itself.
- **`props.text`** (`LegalChecklistText`): the only prop, the description to show.
- **`LOREM`**: the constant Latin filler, "Lorem ipsum dolor sit amet, consectetur adipiscing elit."
- **`description`** (computed): returns `text.it` when the `vue-i18n` locale is `'it'`, and `text.en` otherwise.
- **Template**: `<li data-test="legal-checklist-item">` containing the description, then `LOREM` in a `<span lang="la">`.

## Relationships
No graph neighbors. It only imports `computed` from `vue` and `useI18n` from `vue-i18n`, and uses `useI18n` only to read the current locale. Its doc comment refers to `LegalPlaceholder` as a sibling with the same no-legal-wording rule.

## Notes
- Any locale other than `'it'` gets the English text.
- The filler is Latin in every language, so it is marked `lang="la"` to keep it from being read as the visitor's language.
- `data-test="legal-checklist-item"` is the hook for tests.
