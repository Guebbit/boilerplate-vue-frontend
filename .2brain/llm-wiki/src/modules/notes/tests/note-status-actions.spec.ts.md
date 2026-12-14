---
source: src/modules/notes/tests/note-status-actions.spec.ts
source_sha256: d0f0a8b94e63d8e44c4d97c763a241227516a8050681814e3ccb61cc851cde35
context_sha256: 0b9e8a70033ef4ac35b6bb3bd7c10e8f61e871cb3a781b9aef1a458834e4e05b
generated_at: 2026-12-14T08:23:18.778340+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/notes/tests/note-status-actions.spec.ts

## Purpose
Vitest unit spec for `NoteStatusActions.vue`, the injecting half of the note provide/inject pair. It checks that the component renders exactly the status-change buttons the server flagged open in the note's `actions`, and that clicking one asks the provider's `changeStatus`, not the store, to apply the move.

## Key elements
- `mountUnder(open, changeStatus?, busy?)`: test helper. It builds a `Provider` component whose `setup` calls `provideNote({ note, changeStatus, busy })`, then renders `NoteStatusActions` inside it.
  - `open` is a list of `NoteEvent`s. It sets the `publish`, `archive` and `unarchive` flags on an `aNote` draft. `update` and `delete` are always `true`. If `open` is `undefined`, the note ref is `undefined`, which simulates loading.
  - `changeStatus` defaults to a `vi.fn()` that resolves.
  - `busy` defaults to an empty ref.
  - The helper awaits `loadLocale('en')`, then mounts with the `vuetify` and `i18n` plugins.
- `offered(wrapper)`: returns the `data-test` attributes of all elements matching `[data-test^=note-move-]`.
- Test cases in `describe('NoteStatusActions')`:
  - A table-driven test renders `publish`+`archive`, `archive` only, `unarchive` only, and no events. Each case expects the matching `note-move-<event>` buttons.
  - Nothing is offered while the note is `undefined`.
  - Clicking `note-move-publish` calls `changeStatus` with `'publish'`.
  - With `busy` set to `'publish'`, that button has `aria-busy="true"` and is not disabled, while the `archive` button is disabled.
  - With no busy move, no button is busy or disabled.

## Relationships
- `src/modules/notes/components/NoteStatusActions.vue`: the component under test.
- `src/modules/notes/provided.ts`: supplies `provideNote`, used to inject the note, `changeStatus` and `busy`.
- `src/modules/notes/store.ts`: only the `NoteEvent` type is imported. The tests assert that the store is not called directly.
- `tests/support/unit/fixtures-notes.ts`: supplies `aNote`, which builds the note fixture.
- `tests/support/unit/wire-modules.ts`: `wireModulesIntoCore()` is called at module load, before any mounting.
- `@/i18n` and `@/ui/vuetify`: provide the `i18n` plugin, `loadLocale` and the `vuetify` plugin used when mounting.
- `src/infrastructure/locale-overrides.ts`: a graph neighbor, but it is not imported here.

## Notes
- The status is always `'draft'`. Which buttons render depends only on the `actions` flags, not on the status.
- The `[data-test^=note-move-]` prefix selector is the contract between the component and these tests.
- Disabled state is read from the `disabled` attribute, and busy state from `aria-busy`.
