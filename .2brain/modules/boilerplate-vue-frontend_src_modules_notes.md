---
tags:
  - 2brain
  - 2brain/module
  - project/boilerplate-vue-frontend
type: module
module: src/modules/notes/
files: 18
updated: 2026-12-29T06:24:42.868846+00:00
---

# src/modules/notes/

## Purpose

The `notes` module is the self-contained "notes" domain of the app. It covers listing, creating, editing, viewing, publishing, archiving and deleting notes, and it has a public page for published notes. It is also the "copy-me" template module and the anchor of the core tests, so its shape should not change lightly.

## Key parts

- **Manifest and registration**
  - `module.ts` is the file the app loads. It registers routes, the navigation entry, response schemas and locale loaders, and it declares the loading keys the stores use.
  - `routes.ts` is the route table. Each route lazy-loads a view and carries `meta`. `meta.can` is a coarse gate, and the record's own `actions` decide per row. No route guard fetches data.
  - `response-schemas.ts` lets the generated response-schema table pick up every `note` operation automatically.
  - `index.ts` is the public barrel for sibling modules. Unused exports are allowed on purpose.
- **State and API**
  - `store.ts` is the Pinia store and the only place that calls the generated API client. CRUD, search and pagination come from `useStructureCrudApi` (`@guebbit/vue-toolkit`). Hand-written actions cover lifecycle transitions, cover upload, the public read (`fetchPublished`) and an idempotent create.
  - `enums.ts` re-exports runtime enums from `@api`. It exists because `.vue` files may not import `@api` directly.
  - `schemas.ts` is the Zod schema for the note form. One schema serves create and edit, because status is not a form field.
- **Domain rules** (`domain/`)
  - `publication.ts` defines `publicationOf`, which turns `status` and `publishedAt` into a `Publication` verdict. `publishedAt` is never cleared, so status decides whether a note is live.
  - `index.ts` is the barrel for these rules.
- **Views** (`views/`)
  - `NotesList.vue` keeps filters, page and sort in the URL, and shows a `DataTable`.
  - `NoteTarget.vue` is the detail page. It drives its controls from the record's `actions` flags and owns the delete flow.
  - `NoteCreate.vue` and `NoteEdit.vue` are the form screens. Edit sends only changed fields, handles a 412 with "reload latest", and is read-only when `actions.update` is false.
  - `NotePublished.vue` is the public page. It needs no session and keeps the note in local state. Anything not `published` leads to the Error page.
- **Status transitions**
  - `components/NoteStatusActions.vue` renders one button per lifecycle event the server marks open in `note.actions`. It decides nothing itself.
  - `composables/use-note-transition.ts` applies a lifecycle event to the routed note, shows a toast on success and handles failures, including the 409 case. The detail and edit screens share it.
  - `provided.ts` is a typed provide/inject pair that passes the current note and one mutation down to descendants.
- **Tests**
  - `tests/lighthouse.ts` declares the module's Lighthouse case: a guest viewing a published note.

## How it connects

- **`src/modules/account/views/`**: the dependency graph links the two, but the notes files given here don't show how. Check the imports before relying on any specific coupling.
- **`src/infrastructure/utils/`**: it is a dependency in the graph, but the notes files given here don't say what is used from it.
- **Repository root**: the module depends on it in the graph. The notes files given here reference the generated API client (`@api`), `@guebbit/vue-toolkit`, and `docs/understand/` (`domain-layer.md`, `tours.md`). The shared `FormCard`, `DataTable` and detail skeleton are used by the views, and the evidence doesn't say where they live.
- **App registry and router**: `module.ts` registers routes, navigation, schemas and locales with the registry, so enabling the domain turns on contract validation.

## Where to start

- `module.ts`: it shows everything the module contributes and is the template to copy.
- `views/NoteTarget.vue`: it shows how the record's `actions` flags, `NoteStatusActions`, `provided.ts` and the transition flow fit together.

## Connected modules
```mermaid
flowchart LR
    m_src_modules_notes["src/modules/notes/"]
    m_src_infrastructure_utils["src/infrastructure/utils/<br/>23 files"]
    m_src_modules_account_views["src/modules/account/views/<br/>14 files"]
    m_src_modules_notes --- m_src_infrastructure_utils
    m_src_modules_notes --- m_src_modules_account_views
    style m_src_modules_notes stroke-width:3px
```

[[boilerplate-vue-frontend_ROOT|/ (repository root)]] · [[boilerplate-vue-frontend_src_infrastructure_utils|src/infrastructure/utils/]] · [[boilerplate-vue-frontend_src_modules_account_views|src/modules/account/views/]]

## Files
- `src/modules/notes/components/NoteStatusActions.vue` — A small presentational component that renders one button per lifecycle event (publish, archive, unarchive) that the server has marked as open in `note.actions`. It makes no decisions about which transitions are allowed. It is deliberately a separate component from the detail screen so the provide/inject mechanism crosses a real boundary.
- `src/modules/notes/composables/use-note-transition.ts` — A Vue composable that applies a lifecycle event (publish, archive, unarchive) to the currently routed note. It reports success with a toast and handles failures in place. It also handles the 409 case, where someone else already changed the note. The detail and edit screens share it.
- `src/modules/notes/domain/index.ts` — The domain barrel for the notes module. It re-exports the module's pure rules so screens can import them from a single `domain/` entry point. Per its doc comment, a module gets a `domain/` folder once a rule has 2+ callers or a trap. Here the only rule is the reading rule `publicationOf`. See `docs/understand/domain-layer.md`.
- `src/modules/notes/domain/publication.ts` — Defines the reading rule for what a note's publication means on screen. It turns the note's `status` and `publishedAt` into a single `Publication` verdict. `publishedAt` is stamped on the first publish and never moved or cleared, so the date alone doesn't mean "live". The status does. The file only interprets fields the server already sent and returns a verdict, not display copy.
- `src/modules/notes/enums.ts` — Re-exports the runtime enum constants that the notes module's templates branch on, taken from the generated API (`@api`). A `.vue` file may not import `@api` directly, so this file acts as an intermediary. The enums cover the note lifecycle: the list's status filter, its sort, and its URL state.
- `src/modules/notes/index.ts` — Public barrel for the Notes module. It defines the surface that sibling modules may import. Unused exports are allowed on purpose, because a missing export would lead the next author to copy the logic.
- `src/modules/notes/module.ts` — The manifest for the `notes` domain, the file the application loads directly for this module. It registers the domain's routes, navigation entry, response schemas and locale loaders with the registry, and declares the loading keys its stores use. It is the "copy-me" template module and the anchor of the core tests, so its shape should not change lightly.
- `src/modules/notes/provided.ts` — Defines a typed provide/inject pair that lets a notes screen hand its current note, and one allowed mutation, down to descendant components. The `Symbol` `InjectionKey` carries the value's type, so a rename is a compile error on both sides. The module header says to delete the file if no descendant needs what its screen holds.
- `src/modules/notes/response-schemas.ts` — Declares the response-envelope schemas for the `notes` backend module. It lets the generated response-schema table pick up every `note` operation automatically, without a line per route. Registering it through the module manifest means enabling the domain turns contract validation on, and deleting the folder turns it off.
- `src/modules/notes/routes.ts` — Declares the route table for the notes module as an array of `RouteRecordRaw` entries. Each route pairs a path with a lazy-loaded view and `meta` that the router checks. Views load their own records, so no route guard fetches data. The `meta.can` rule is a coarse gate that lets a caller in. The record's own `actions` then decide per row.
- `src/modules/notes/schemas.ts` — Defines the Zod validation schema for the note form. A single schema serves both create and edit, because the note's status is not a form field. A new note is always a draft, and status changes go through a separate path. Error messages are i18n thunks, resolved at parse time via `translate`.
- `src/modules/notes/store.ts` — The Pinia store for the notes domain. It holds the notes state and makes every call to the generated API client. The generic CRUD, search and pagination parts come from `useStructureCrudApi` (from `@guebbit/vue-toolkit`). Hand-written actions cover what that helper doesn't: lifecycle transitions, cover upload, the public read, and an idempotent create.
- `src/modules/notes/tests/lighthouse.ts` — Declares the note module's Lighthouse test case: the single public page, a published note viewed by a guest. Each module contributes its own cases, as referenced in `docs/understand/tours.md`.
- `src/modules/notes/views/NoteCreate.vue` — The "create note" page of the notes module. It renders a title and body form inside the shared `FormCard`, validates it, creates the note through the notes store, and opens the new note on success. Failures either appear on the field they name or block the form in place.
- `src/modules/notes/views/NoteEdit.vue` — Edit screen for a single note, routed by `id`. It shows the cached record immediately and re-reads it on open (`staleTime: 0`). It sends only the changed fields. When the record changed on the server (412), it says so and offers "reload latest". The form covers title, body and a cover image. Status is not a form field: it changes through the server-listed transitions, and Publish saves unsaved text first. The form is read-only when the row's `actions.update` is false.
- `src/modules/notes/views/NotePublished.vue` — Public page that shows one published note by route id. It reads the note through the store's `fetchPublished`, which needs no session, and keeps the result in local component state instead of the signed-in cache. Only notes with status `published` are shown. A draft, an archived note or an unknown id all lead to the Error page, even for the author or staff.
- `src/modules/notes/views/NoteTarget.vue` — Detail page for a single note (component name `NoteTargetPage`). It loads the note by route `id`, lays it out with the shared detail skeleton (hero, stats, details card, aside summary, action buttons), and drives its controls from the record's own `actions` flags. It provides the note and a status-change mutation to `NoteStatusActions` and owns the delete flow.
- `src/modules/notes/views/NotesList.vue` — The notes list screen (component name `NotesListPage`). It connects the notes store's paginated search to a filter form and a `DataTable`. Filters, page and sort are kept in the URL, so a view can be linked. Row actions follow each row's `actions` permissions. Only the Create button has no row, so it asks `session.can('create', 'Note')`.

---
[[boilerplate-vue-frontend_INDEX|← boilerplate-vue-frontend index]]
