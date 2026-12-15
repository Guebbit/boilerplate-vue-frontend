---
source: src/modules/notes/tests/routes.spec.ts
source_sha256: 1a1813a340e26f946dcf97d41102389a208899e8dbc24b35f94665c063fd04ee
context_sha256: 07b2ac9afa9ebdbd1b57dacf36fa6063ef14e6ee48f94d4dd215be543b5d786b
generated_at: 2026-12-14T10:56:19.812094+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/notes/tests/routes.spec.ts

## Purpose
Vitest spec that pins the access metadata and shape of the notes module's route table. It inspects the raw route records exported from `../routes` by name (not a resolved router), so a route that silently loses `meta.access` can't pass as a public one. Expected values are written out literally rather than derived.

## Key elements
- `byName(name)` — helper that finds a `RouteRecordRaw` in the imported `routes` array by its `name`; returns `undefined` if none matches.
- `note route access` (`it.each`) — asserts `NotesList` (`read`), `NoteCreate` (`create`), `NoteTarget` (`read`) and `NoteEdit` (`update`) each have `meta.access === 'auth'` and `meta.can` equal to `[action, 'Note']`.
- Public route test — `NotePublished` must exist and its `meta` must have neither an `access` nor a `can` property.
- No-guard test — no route record has a `beforeEnter` key; each view is expected to load its own record.
- Ordering test — the `notes/create` path must be declared before `notes/:id`, so "create" is never matched as an id.
- Completeness test — the sorted set of route names must be exactly `NotesList`, `NoteCreate`, `NotePublished`, `NoteTarget`, `NoteEdit`. Adding or removing a route fails this test until the spec is updated.

## Relationships
- Imports the default export (the route record array) from `src/modules/notes/routes.ts` and is the only thing it tests. Changes there to route names, paths, access and permission metadata, or guards are checked here.

## Notes
- Absence checks use `not.toHaveProperty` and the `in` operator instead of reading `.access` or `.beforeEnter`. The route table `satisfies RouteRecordRaw[]`, so keys it doesn't declare aren't readable by type.
- Paths are compared as written (`notes/create`, `notes/:id`, with no leading slash), so a path rename needs a matching update to the ordering test.
