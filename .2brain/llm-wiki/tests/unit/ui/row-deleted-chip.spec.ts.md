---
source: tests/unit/ui/row-deleted-chip.spec.ts
source_sha256: b18d0e71ed0388339ccfa05c1fb7d8d488740ab893e80008bfcafc894ec657b3
context_sha256: 1db6f1e92515af6467e76d17917651897685b578d8c480dda6db78731674b2a0
generated_at: 2026-12-14T12:45:37.724403+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/ui/row-deleted-chip.spec.ts

## Purpose
Vitest unit spec for the `RowDeletedChip.vue` molecule, the "Deleted" marker shown on a soft-deleted row. The component fixes the label, the warning colour and the `row-deleted` test hook. The caller owns the `v-if`, so the spec never tests conditional rendering.

## Key elements
- `beforeAll(() => loadLocale('en'))`: loads the English locale before any test runs.
- `mountChip()`: mounts `RowDeletedChip` with the `vuetify` and `i18n` plugins installed globally.
- Test "shows the generic 'deleted' label": asserts the chip's text equals `enMessages.generic.deleted`, read from the English locale messages (`enMessages`).
- Test "carries the row-deleted test hook": asserts that an element matching `[data-test="row-deleted"]` exists.
- Test "is a small tonal warning chip": finds the `VChip` component and asserts its props match `size: 'small'`, `variant: 'tonal'` and `color: 'warning'`.

## Relationships
The graph lists no neighbors, so no interactions with other files in the dependency graph are documented. The spec's imports come from the component under test (`RowDeletedChip`), the Vuetify plugin instance, the `@/i18n` module (`i18n`, `loadLocale`), `VChip` from `vuetify/components`, and the `@vue/test-utils` and `vitest` tooling.

## Notes
- The `data-test="row-deleted"` hook is the one the e2e specs look for, so changing it would break them.
- The label assertion reads the English locale messages rather than hard-coding a string, so it follows copy changes.
