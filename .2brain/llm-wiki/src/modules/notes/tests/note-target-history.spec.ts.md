---
source: src/modules/notes/tests/note-target-history.spec.ts
source_sha256: 2109d3f6bdb025c879ad6aa0186fd295cd34dce0b7bdd3db5e57ab21ea25bce5
context_sha256: b46c26e10ea72b40eb7e0c8231f520b9f5f46a226e8400df98629e5944ce5e8d
generated_at: 2026-12-14T10:55:27.743945+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/notes/tests/note-target-history.spec.ts

## Purpose
Unit spec for the History button on the `NoteTarget` page when the build includes the observability module (`// requires-module: observability`). It uses the real `AuditLog` route, so the button's visibility follows the viewer's `read:AuditLog` ability. A sibling spec, `note-target-links.spec.ts`, covers the same button with a stub route and runs on every tier.

## Key elements
- `wireModulesIntoCore()`: called at module load to wire the enabled modules into the core.
- `open(canReadAuditLog)`: test helper that does the following.
  - Builds a memory-history router with `/:locale` as the parent route and `collectModuleRoutes(enabledModules)` as its children.
  - Signs in with `signInForTest()`, sets the viewer (`u-1`, editor), and sets tenant abilities to `[['read', 'AuditLog']]` or `[]`.
  - Adds a draft note `ex-1` to the note store and selects it.
  - Stubs `store.watchNote` with `vi.spyOn`.
  - Navigates to `/en/notes/ex-1`, mounts `NoteTarget` with `id: 'ex-1'` and the router, Vuetify and i18n plugins, then flushes promises and returns the wrapper.
- `beforeEach`: creates a fresh Pinia and loads the `en` locale.
- Test "links to the audit log...": with the ability, `[data-test=note-history]` has `href` `/en/audit?target=ex-1`.
- Test "has no history link...": without the ability, `[data-test=note-history]` does not exist.

## Relationships
- `src/modules/notes/views/NoteTarget.vue`: the component under test.
- `src/modules/notes/store.ts`: `useNoteStore` supplies `addNoteRecord`, `selectedNoteId` and `watchNote`, which the test seeds or stubs.
- `tests/support/unit/wire-modules.ts`: provides `wireModulesIntoCore`.
- `tests/support/unit/fake-session.ts`: provides `signInForTest`.
- `tests/unit/app/development-panel.spec.ts`: no interaction is visible in this file.
- Also uses the session store, the module registry and `enabledModules`, i18n and Vuetify.

## Notes
- Only runs on builds that include the `observability` module, because the real audit route comes from the enabled modules.
- The ability check happens through the real route, not in the component under a stub. Abilities are set through `session.setAbilities({ tenant, platform })`.
