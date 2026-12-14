---
source: src/modules/notes/tests/note-target-links.spec.ts
source_sha256: 7e7117fe17b6291821da470e0845596a520a0c0fafec5d667314911e54c3c93a
context_sha256: e3228fc0201c225aae33a00c4cdf3252ff7dd1a40bb627b6d3337dc8c9ba6deb
generated_at: 2026-12-14T08:23:43.873842+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/notes/tests/note-target-links.spec.ts

## Purpose
Vitest spec for the link buttons on the `NoteTarget` page: translations, public page and history. It checks that each button appears or hides according to the viewer's abilities, the note's status, and whether the current build registers the linked routes.

## Key elements
- `screenRoutes` – stub route records for `EntityTranslations` (`locales/translations/:entityType/:id`) and `AuditLog` (`audit`, `meta.access: 'auth'`). They stand in for screens owned by other modules, which a tier may not include.
- `routerOf(routes)` – builds a memory-history router with the given routes as children of `/:locale`.
- `noteWith(status)` – builds a `Note` fixture (`id: 'ex-1'`, all `actions` flags false) in the given status.
- `open(options)` – test harness taking `status`, `can` (a list of `[action, subject]` ability pairs) and `routes`. It does the following:
  - Creates the router, with `notesRoutes` plus `screenRoutes` by default.
  - Signs in, sets the viewer, and sets tenant abilities.
  - Seeds the note store and selects the note.
  - Mocks `watchNote`.
  - Navigates to `/en/notes/ex-1`.
  - Mounts `NoteTarget` with the router, vuetify and i18n, then flushes promises.
- `describe('the note page buttons')` – cases for each button:
  - Translations link `[data-test=note-translations]`:
    - Points to `/en/locales/translations/note/ex-1` with `read:Translation`.
    - Is absent without it.
  - Public link `[data-test=note-open-public]`:
    - Is absent for `draft` and `archived` notes.
    - Points to `/en/notes/published/ex-1` for a `published` note.
  - History link `[data-test=note-history]`:
    - Points to `/en/audit?target=ex-1` when the build routes it.
  - Neither the translations link nor the history link renders when only `notesRoutes` are registered.

## Relationships
- `src/modules/notes/views/NoteTarget.vue` – the component under test, mounted with `id: 'ex-1'`.
- `src/modules/notes/routes.ts` – `notesRoutes` supplies the real notes routes, including the one for `/en/notes/ex-1`. Passing it alone simulates a build without the other modules.
- `src/modules/notes/store.ts` – `useNoteStore` is seeded through `addNoteRecord` and `selectedNoteId`, and `watchNote` is spied on.
- `tests/support/unit/wire-modules.ts` – `wireModulesIntoCore()` runs at module load, before the tests.
- `tests/support/unit/fake-session.ts` – `signInForTest()` establishes the fake signed-in session. The viewer and abilities are then set on `useSessionStore`.

## Notes
- The stub routes keep the tests independent of which modules a tier ships.
- Ability pairs are set only under `tenant`. `platform` is always empty.
- `beforeEach` creates a fresh Pinia and loads the `en` locale.
- `open` calls `signInForTest()` and then overrides the session viewer and abilities.
