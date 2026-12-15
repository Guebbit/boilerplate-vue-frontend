---
source: tests/unit/ui/page-size-select.spec.ts
source_sha256: cf1762082e74857d370a080530134c6fbd117dbb91e6442207e2a7bc39f3cdfe
context_sha256: 1db6f1e92515af6467e76d17917651897685b578d8c480dda6db78731674b2a0
generated_at: 2026-12-14T12:45:18.546087+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/ui/page-size-select.spec.ts

## Purpose
Unit tests for `PageSizeSelect.vue`, the shared `v-select` of row counts used by paginated lists. The component's logic is small: a default 10/25/50 set that callers can override, mapped to `{ value, label }` items, plus a `v-model` forwarded to Vuetify's `VSelect`. The tests assert through the mounted `VSelect`'s `items` and `modelValue` props. They don't open the dropdown, because the overlay teleports to `document.body` (as `v-dialog` does) and Vuetify's menu isn't what's under test.

## Key elements
- `beforeAll(() => loadLocale('en'))` loads the English locale so the label text is predictable.
- `mountSelect(props)` mounts `PageSizeSelect` with `modelValue: 10` by default, with `props` overriding it. It installs the `vuetify` and `i18n` plugins.
- **Offered sizes**
  - With no `sizes` prop, the `VSelect` items equal `DEFAULT_PAGE_SIZES` mapped to `{ value, label: String(value) }`.
  - A caller-given `sizes` (e.g. `[20, 50, 100]`) replaces the defaults.
- **Label**
  - With no `label` prop, the rendered text contains the shared "Page size" label.
  - A caller-given `label` is rendered instead.
- **Test hook**: the `VSelect` carries `data-test="page-size"` on its own, so callers don't have to set it.
- **Model**
  - `modelValue` is passed through to `VSelect`'s `modelValue` prop.
  - When the `VSelect` emits `update:modelValue`, the component re-emits the same value unchanged.

## Relationships
This file has no graph neighbors. It is a standalone spec. It imports the component under test, the default page sizes, the Vuetify plugin, the i18n setup, and `VSelect` from `vuetify/components`. It only locates the inner `VSelect` with `findComponent`.

## Notes
- The model-change test emits `update:modelValue` directly from the `VSelect` instance's `vm` rather than simulating a user selection.
- The "Page size" assertion depends on the `en` locale being loaded.
