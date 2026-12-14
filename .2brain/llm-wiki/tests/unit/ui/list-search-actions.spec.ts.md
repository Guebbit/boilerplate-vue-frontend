---
source: tests/unit/ui/list-search-actions.spec.ts
source_sha256: 61dc0e24d7506e0609d90477479455d19a347eccab39d5bc78c764e24cd67217
context_sha256: 1db6f1e92515af6467e76d17917651897685b578d8c480dda6db78731674b2a0
generated_at: 2026-12-14T09:28:45.393277+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/ui/list-search-actions.spec.ts

## Purpose
Vitest unit spec for `ListSearchActions.vue` (`src/ui/molecules/ListSearchActions.vue`), the Search/Reset button row that closes every admin list's filter form. It pins the component's contract: Search submits the enclosing form, Reset emits an event, `loading` spins Search and locks Reset, and the default slot renders after both buttons.

## Key elements
- `beforeAll(() => loadLocale('en'))` loads the English locale before the tests run.
- `mountRow(props, slot)` is a helper that mounts the component with the Vuetify and i18n plugins. Both the props and the default slot content are optional.
- **Buttons** tests:
  - Search has `type="submit"` and Reset has `type="button"`. They are found via `data-test="search-submit"` and `data-test="search-reset"`.
  - Clicking Reset emits `reset` once.
  - Clicking Search emits no `reset` event, because the enclosing form owns the search.
- **Hook prefix** test: `hookPrefix: 'refunds'` renames the hooks to `refunds-search-submit` and `refunds-search-reset`, and the unprefixed hooks no longer exist. This keeps two rows on one page distinct.
- **Loading** tests:
  - With no `loading` prop, Reset has no `disabled` attribute and Search lacks the `v-btn--loading` class.
  - With `loading: true`, Reset is disabled and Search has `v-btn--loading`.
- **Slot** test: slot content renders after the buttons. The `data-test` order is `search-submit`, `search-reset`, `create-link`.

## Relationships
- It has no graph neighbors.
- It imports the component under test, the shared Vuetify instance from `@/ui/vuetify`, and `i18n` and `loadLocale` from `@/i18n`.

## Notes
- The tests rely on `data-test` attributes and on Vuetify's `v-btn--loading` class, so they are tied to Vuetify's rendering.
- Search's form submission is not exercised here. The tests only check `type="submit"` and that no event is emitted.
