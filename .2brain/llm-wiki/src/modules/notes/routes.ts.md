---
source: src/modules/notes/routes.ts
source_sha256: 38ec0aebc4e9ab0e27c74bb1971057e18ac43315fb0106779ecc890f2d3717e5
context_sha256: 764262bf86f44cbc7f1ea19b2fb365ced7b3dcfb24127c724e00a19aca9795e9
generated_at: 2026-12-14T08:21:12.216981+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/notes/routes.ts

## Purpose
Declares the vue-router route table for the notes module. Each path is paired with a lazy-loaded view and `meta` that the router checks. The coarse `meta.can` lets a caller into a screen, and the record's own `actions` decide per row. Every view loads its own record, so no route guard fetches data.

## Key elements
- **Default export**: an array of `RouteRecordRaw` (checked with `satisfies`) for the note module, mounted under the app's module registry.
- `NotesList` (`notes`): requires auth and `can: ['read', 'Note']`. Loads `NotesList.vue`.
- `NoteCreate` (`notes/create`): requires auth and `can: ['create', 'Note']`. Loads `NoteCreate.vue`.
- `NotePublished` (`notes/published/:id`): the only public route. It has no `access` or `can`, and anyone may read a published note. Loads `NotePublished.vue` with `props: true`.
- `NoteTarget` (`notes/:id`): requires auth and `can: ['read', 'Note']`. Loads `NoteTarget.vue` with `props: true`.
- `NoteEdit` (`notes/:id/edit`): requires auth and `can: ['update', 'Note']`. Loads `NoteEdit.vue` with `props: true`.
- Every route sets `meta.title` to an i18n-style key, such as `notes-list-page.page-title`.

## Relationships
- `src/modules/notes/module.ts` is the module definition. This route table belongs to that module, so it is presumably consumed there.
- `src/modules/notes/tests/routes.spec.ts` and `src/modules/notes/tests/note-target-links.spec.ts` are the specs for this route table and the `NoteTarget` route.
- Views are imported lazily from `./views/*.vue`.

## Notes
- Order matters. `notes/create` is declared before `notes/:id` so that `create` is not read as an id.
- `notes/published/:id` is a separate public path, so it never collides with the authenticated `notes/:id`.
- Routes with `access: 'auth'` and `can` are the only gated ones. A route with neither is open.
- Route-level `can` is coarse. Per-record permission comes from each record's `actions`.
- See `docs/understand/modules.md#the-module-template`.
