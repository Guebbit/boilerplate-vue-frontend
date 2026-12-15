---
source: src/modules/notes/tests/note-target-links.spec.ts
source_sha256: 7e7117fe17b6291821da470e0845596a520a0c0fafec5d667314911e54c3c93a
context_sha256: e3228fc0201c225aae33a00c4cdf3252ff7dd1a40bb627b6d3337dc8c9ba6deb
generated_at: 2026-12-14T10:55:40.988418+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/notes/tests/note-target-links.spec.ts

## Purpose
Vitest spec for the link buttons on the `NoteTarget` page (translations, public page, history). It checks that each button appears or hides according to the viewer's abilities, the note's status, and whether the current build's router has the target screen.

## Key elements
- `screenRoutes`: stub `EntityTranslations` and `AuditLog` (`meta.access: 'auth'`) routes. These screens belong to other modules that a given tier may not include, so the tests supply their own.
- `routerOf(routes)`: builds a memory-history router with the given routes as children of `/:locale`.
- `noteWith(status)`: builds a `Note` fixture (`id: 'ex-1'`) with all `actions` set to `false`.
- `open(options)`: test harness that takes `status`, `can` (ability tuples) and `routes`. It does the following:
  - Creates the router, defaulting to `notesRoutes` plus `screenRoutes`.
  - Signs in through `signInForTest()` and sets the session viewer and tenant abilities.
  - Seeds the note store with the note and selects it.
  - Mocks `watchNote`.
  - Navigates to `/en/notes/ex-1`, mounts `NoteTarget`, and flushes promises.
- `beforeEach`: sets a fresh Pinia and loads the `en` locale.
- `describe('the note page buttons')` cases, selected via `data-test` attributes:
  - `note-translations` links to `/en/locales/translations/note/ex-1` only with `read:Translation`.
  - `note-open-public` is absent for `draft` and `archived` notes (`it.each`). For a `published` note it links to `/en/notes/published/ex-1`.
  - `note-history` links to `/en/audit?target=ex-1` when the build routes the audit log.
  - With only `notesRoutes`, neither the translations link nor the history link appears, even with `read:Translation`.

## Relationships
- `src/modules/notes/views/NoteTarget.vue`: the component under test, mounted with `id: 'ex-1'`.
- `src/modules/notes/routes.ts`: `notesRoutes` supplies the real notes routes. The "only notes routes" case uses them alone.
- `src/modules/notes/store.ts`: `useNoteStore` is seeded through `addNoteRecord` and `selectedNoteId`, and `watchNote` is spied on.
- `tests/support/unit/wire-modules.ts`: `wireModulesIntoCore()` is called at import time.
- `tests/support/unit/fake-session.ts`: `signInForTest()` establishes a signed-in session. The test then sets the viewer and abilities on `useSessionStore`.

## Notes
- The stubbed `screenRoutes` keep the tests passing on every tier, whether or not the real translations or audit modules are present.
- Link visibility depends on route existence as well as abilities. The last test confirms that the buttons are hidden when the build lacks those routes.
- `open` returns a promise. Callers must `await` it.
