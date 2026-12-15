---
source: tests/unit/ui/list-search-actions.spec.ts
source_sha256: 61dc0e24d7506e0609d90477479455d19a347eccab39d5bc78c764e24cd67217
context_sha256: 1db6f1e92515af6467e76d17917651897685b578d8c480dda6db78731674b2a0
generated_at: 2026-12-14T12:44:58.613171+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/ui/list-search-actions.spec.ts

## Purpose
Vitest unit spec for `ListSearchActions.vue`, the Search/Reset row that closes every admin list's filter form. It pins the component's contract: Search submits the enclosing form, Reset emits, `loading` spins Search and locks Reset, and the default slot renders after both buttons.

## Key elements
- `mountRow(props, slot)`: helper that mounts `ListSearchActions` with optional props and an optional default slot. It installs the `vuetify` and `i18n` plugins.
- `beforeAll(() => loadLocale('en'))`: loads the English locale before any test runs.
- **The buttons**:
  - `search-submit` has `type="submit"` and `search-reset` has `type="button"`.
  - Clicking Reset emits `reset` once.
  - Clicking Search emits nothing, because the enclosing form owns the search.
- **Hook prefix**: the `hookPrefix` prop turns the hooks into `refunds-search-submit` and `refunds-search-reset`. The unprefixed hooks are then absent, so two rows on one page stay distinct.
- **Loading**:
  - With no `loading` prop, Reset has no `disabled` attribute and Search lacks the `v-btn--loading` class.
  - With `loading: true`, Reset is disabled and Search has `v-btn--loading`.
- **The slot**: the default slot content renders after both buttons. The `data-test` order is `search-submit`, `search-reset`, `create-link`.

## Relationships
- The graph lists no dependency neighbors for this file, so it has no tracked interactions with other files.
- The spec's imports (the component under test, the Vuetify instance and the i18n setup) are not graph neighbors.

## Notes
- Tests find elements through `data-test` attributes, so renaming those hooks breaks the spec.
- The "emits nothing on Search" test only asserts that no `reset` event is emitted. The form's `@submit.prevent` handler is not exercised here.
