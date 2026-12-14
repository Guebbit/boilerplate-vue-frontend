---
source: src/modules/notes/tests/routes.spec.ts
source_sha256: 1a1813a340e26f946dcf97d41102389a208899e8dbc24b35f94665c063fd04ee
context_sha256: 07b2ac9afa9ebdbd1b57dacf36fa6063ef14e6ee48f94d4dd215be543b5d786b
generated_at: 2026-12-14T08:24:25.011292+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/notes/tests/routes.spec.ts

## Purpose
Vitest spec that pins the access metadata and shape of the notes module's route table. It checks the raw route records exported by `../routes` by name, not a resolved router. Each expected value is written out explicitly so that a route silently losing `meta.access` (which would make it look public) is caught.

## Key elements
- `byName(name)`: helper that finds a `RouteRecordRaw` in the imported `routes` by its `name`, or returns `undefined`.
- `note route access` (`it.each`): `NotesList` and `NoteTarget` need `read`, `NoteCreate` needs `create`, and `NoteEdit` needs `update`. Each must have `meta.access === 'auth'` and `meta.can` equal to `[action, 'Note']`.
- Public route test: `NotePublished` must exist and have neither `access` nor `can` in `meta`. It uses `not.toHaveProperty` because the table `satisfies RouteRecordRaw[]`, so undeclared keys can't be read directly.
- No-guard test: no route has a `beforeEnter` key (checked with `in`). Each view is expected to load its own record.
- Ordering test: the path `notes/create` must be declared before `notes/:id`, so "create" is never matched as an id.
- Completeness test: the sorted set of route names must equal exactly `NotesList`, `NoteCreate`, `NotePublished`, `NoteTarget`, `NoteEdit`.

## Relationships
- Imports the default export of `src/modules/notes/routes.ts` and asserts against it directly. It is the only module under test.
- Uses `RouteRecordRaw` from `vue-router` as a type only.

## Notes
- Adding, renaming, or removing a note route makes the completeness test fail until this file is updated.
- Expected permissions are deliberately hard-coded rather than derived from the routes, so the spec can't pass by mirroring a mistake.
- Paths are compared as written in the table (`notes/create`, `notes/:id`, without a leading slash).
