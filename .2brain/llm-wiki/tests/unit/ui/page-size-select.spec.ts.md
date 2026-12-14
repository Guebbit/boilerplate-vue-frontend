---
source: tests/unit/ui/page-size-select.spec.ts
source_sha256: cf1762082e74857d370a080530134c6fbd117dbb91e6442207e2a7bc39f3cdfe
context_sha256: 1db6f1e92515af6467e76d17917651897685b578d8c480dda6db78731674b2a0
generated_at: 2026-12-14T09:29:05.047629+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/ui/page-size-select.spec.ts

## Purpose
Unit tests for `PageSizeSelect.vue`, a thin wrapper around Vuetify's `v-select` that offers row-count choices for paginated lists. The tests cover its only real logic: mapping a default or caller-supplied set of sizes into `{ value, label }` items, the label fallback, a built-in test hook, and `v-model` forwarding.

## Key elements
- `mountSelect(props)` — helper that mounts `PageSizeSelect` with `modelValue: 10` by default (overridable), plus the `vuetify` and `i18n` plugins.
- `beforeAll(() => loadLocale('en'))` — loads the English locale so label text can be asserted.
- **Offered sizes** — with no `sizes` prop, the `VSelect`'s `items` equal `DEFAULT_PAGE_SIZES` mapped to `{ value, label: String(value) }`. With `sizes: [20, 50, 100]`, those are used instead.
- **Label** — defaults to the shared "Page size" text. A passed `label` (e.g. `'Dimensione pagina'`) replaces it.
- **Test hook** — the `VSelect` carries `data-test="page-size"` without the caller supplying it.
- **Model** — the `modelValue` prop is forwarded to the `VSelect`'s `modelValue` prop. When the `VSelect` emits `update:modelValue` (25), the wrapper re-emits `[[25]]` unchanged.

## Relationships
No graph neighbors are listed, so no interactions with other files in the dependency graph are documented here. The file's imports are the component under test, the page-size options constant, the `vuetify` and `i18n` plugins with `loadLocale`, and `VSelect` from `vuetify/components`, used to locate the inner component.

## Notes
- Assertions go through the mounted `VSelect`'s `items` and `modelValue` props instead of opening the dropdown. Vuetify's overlay teleports to `document.body`, like `v-dialog` (see `tests/unit/ui/dialog.spec.ts`). The tests target this component's mapping, not Vuetify's menu.
- The change event is simulated with `vm.$emit('update:modelValue', 25)` on the inner `VSelect`, not by user interaction.
