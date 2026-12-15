---
source: src/modules/notes/routes.ts
generated_at: 2026-12-14T10:52:43.525629+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/notes/routes.ts

## Purpose
Defines the route table for the notes module. Each path is paired with a lazy-loaded view and `meta` rules the router checks. The `meta.can` entry is a coarse permission that lets a caller in, and each record's own `actions` decide per row. No route guard fetches data, because every view loads its own record.

## Key elements
- **Default export**: an array of `RouteRecordRaw` (checked with `satisfies`), mounted under the app's module registry. Paths are relative, with no leading slash.
- **`NotesList`** (`notes`): requires `access: 'auth'` and `can: ['read', 'Note']`. Lazy-loads `./views/NotesList.vue`.
- **`NoteCreate`** (`notes/create`): requires `access: 'auth'` and `can: ['create', 'Note']`. Lazy-loads `./views/NoteCreate.vue`.
- **`NotePublished`** (`notes/published/:id`): the only public route. It has no `access` or `can`, so anyone can read a published note, signed in or not. It receives `id` as a prop.
- **`NoteTarget`** (`notes/:id`): requires `access: 'auth'` and `can: ['read', 'Note']`. It receives `id` as a prop.
- **`NoteEdit`** (`notes/:id/edit`): requires `access: 'auth'` and `can: ['update', 'Note']`. It receives `id` as a prop.
- Every route sets `meta.title` to an i18n key such as `note-target-page.page-title`.

## Relationships
- `src/modules/notes/module.ts`: the module definition, which presumably registers this route table. This page doesn't show how that wiring works.
- `src/modules/notes/tests/routes.spec.ts` and `src/modules/notes/tests/note-target-links.spec.ts`: tests that sit alongside this file. They are probably the ones that exercise these routes.

## Notes
- **Order matters**: `notes/create` is declared before `notes/:id` so that "create" is not parsed as an id.
- `notes/published/:id` has two segments after `notes`, so it does not collide with `notes/:id`. It is also declared before the `:id` routes.
- A route with no `access` or `can` in `meta` is public. Adding `access: 'auth'` is what makes the other routes require sign-in.
- Route-level `can` only gates entry. Per-record permissions come from the record's own `actions`.
- See `docs/understand/modules.md#the-module-template` for the module template this file follows.
