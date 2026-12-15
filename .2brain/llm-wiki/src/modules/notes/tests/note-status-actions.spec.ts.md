---
source: src/modules/notes/tests/note-status-actions.spec.ts
source_sha256: d0f0a8b94e63d8e44c4d97c763a241227516a8050681814e3ccb61cc851cde35
context_sha256: e79ec9a9c0b8a8bf2f1e11ee944c70752908fc423824bf17f983b558835db13b
generated_at: 2026-12-14T10:55:04.379927+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/notes/tests/note-status-actions.spec.ts

## Purpose
Vitest spec for `NoteStatusActions.vue`, the injecting half of the provide/inject pair. It checks that the component renders exactly the status-move buttons the server flagged open in the note's `actions`, decides none of its own, and asks the provider (not the store) to perform a move.

## Key elements
- `mountUnder(open, changeStatus?, busy?)`: test helper. It builds a wrapper `Provider` component that calls `provideNote` with:
  - a `note` ref, which is a draft `aNote` whose `publish`/`archive`/`unarchive` flags come from `open`, with `update` and `delete` always `true`. It is `undefined` when `open` is `undefined`, which simulates loading.
  - a `changeStatus` function, defaulting to a `vi.fn()` that resolves.
  - a `busy` ref.

  It awaits `loadLocale('en')`, then mounts with the `vuetify` and `i18n` plugins.
- `offered(wrapper)`: returns the `data-test` attributes of all `[data-test^=note-move-]` buttons.
- Test cases:
  - `it.each` over open events (`publish`+`archive`, `archive`, `unarchive`, none) expects the matching `note-move-*` buttons.
  - No buttons render while the note is still loading.
  - Clicking `note-move-publish` calls `changeStatus('publish')`.
  - When `busy` is `'publish'`, that button has `aria-busy="true"` and is not disabled, while the other button is disabled.
  - When nothing is busy, no button is busy or disabled.

## Relationships
- `src/modules/notes/components/NoteStatusActions.vue`: the component under test, mounted inside the test provider.
- `src/modules/notes/provided.ts`: supplies `provideNote`, used to inject `note`, `changeStatus` and `busy` into the component.
- `src/modules/notes/store.ts`: only the `NoteEvent` type is imported, and the store is never exercised. The tests assert that the provider's `changeStatus` is what gets called.
- `tests/support/unit/fixtures-notes.ts`: supplies the `aNote` fixture builder.
- `tests/support/unit/wire-modules.ts`: `wireModulesIntoCore()` is called once at module load to wire modules into the core before mounting.

## Notes
- Locale loading is asynchronous, so every test returns a promise chain rather than using `async`/`await`.
- Buttons are identified by `data-test` prefix `note-move-`, with the event name as the suffix.
