---
source: tests/unit/ui/row-deleted-chip.spec.ts
source_sha256: b18d0e71ed0388339ccfa05c1fb7d8d488740ab893e80008bfcafc894ec657b3
context_sha256: 1db6f1e92515af6467e76d17917651897685b578d8c480dda6db78731674b2a0
generated_at: 2026-12-14T09:29:23.608016+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/ui/row-deleted-chip.spec.ts

## Purpose
Vitest unit spec for `RowDeletedChip.vue`, the "Deleted" marker shown on soft-deleted rows. It checks the component's fixed contract: the label text, the `row-deleted` test hook that e2e specs rely on, and its chip styling. The parent owns the `v-if`, so visibility is not tested here.

## Key elements
- `beforeAll(() => loadLocale('en'))`: loads the English locale before the tests run.
- `mountChip()`: mounts `RowDeletedChip` with the `vuetify` and `i18n` plugins installed globally.
- Test "shows the generic 'deleted' label": the chip's text equals the English `generic.deleted` message.
- Test "carries the row-deleted test hook": `[data-test="row-deleted"]` exists in the mounted output.
- Test "is a small tonal warning chip": the `VChip` component's props match `size: 'small'`, `variant: 'tonal'`, `color: 'warning'`.

## Relationships
No graph neighbors are listed, so no interactions with other files in the dependency graph are documented here. The spec imports the component under test, the Vuetify and i18n plugin setup, the English locale messages, `VChip`, `@vue/test-utils` and `vitest`.

## Notes
- The label assertion reads the English locale messages directly, so it follows copy changes instead of hard-coding the text.
- The `data-test="row-deleted"` attribute is a contract with the e2e specs, so renaming it breaks them.
