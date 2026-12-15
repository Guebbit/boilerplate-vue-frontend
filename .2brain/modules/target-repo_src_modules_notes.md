---
tags:
  - 2brain
  - 2brain/module
  - project/target-repo
type: module
module: src/modules/notes/
files: 38
updated: 2026-12-15T05:47:03.558012+00:00
---

# src/modules/notes/

## Purpose

The `notes` module is a complete feature domain of the app: listing, creating, editing, viewing, publishing, archiving and deleting notes, plus a public read-only page for published notes. It is the manifest-driven "copy-me" template for new domains. It owns the routes, store, form schema, domain rule, locale and response-schema registration, and its own tests.

## Key parts

- **Manifest and public surface**
  - `module.ts` is the one file the app loads directly. It registers routes, the navigation entry, response schemas and locale loaders, and declares the loading keys the stores report under.
  - `index.ts` is the barrel for what sibling modules may import.
  - `routes.ts` holds the route table. Each path has a lazy-loaded view and `meta`: a coarse `meta.can` gate, with per-row `actions` deciding the rest.
  - `response-schemas.ts` collects every `note` operation from the generated API schemas for contract validation.
- **Views (`views/`)**
  - `NotesList` is the paginated, server-sorted list. Filters, page and sort live in the URL.
  - `NoteCreate` and `NoteEdit` are the forms. Edit sends only changed fields, handles a 412 "record changed" case, and is read-only when `actions.update` is false.
  - `NoteTarget` is the detail page.
  - `NotePublished` is the public page. It reads through `fetchPublished`, and a 404 redirects to the shell's `Error` route.
- **State and data**
  - `store.ts` is the Pinia store and the only caller of the generated notes API client. It builds on the toolkit's `useStructureCrudApi` and adds hand-written actions for transitions, cover upload, the public read and a retry-safe create.
  - `schemas.ts` has one Zod form schema for create and edit. Status is not a form field. Messages are i18n thunks, and length bounds come from the API contract.
  - `enums.ts` re-exports runtime enums from `@api`, because `.vue` files may not import `@api` directly.
- **Status transitions**
  - `composables/use-note-transition.ts` applies a lifecycle event. It shows a toast on success and an in-place error on failure. On a 409 it re-reads the note.
  - `provided.ts` is a typed provide/inject pair that passes the current note and `changeStatus` down a screen.
  - `components/NoteStatusActions.vue` renders one button per open event in `note.actions`. It decides nothing itself.
- **Domain rule (`domain/`)**
  - `publication.ts` defines `publicationOf`, which turns `status` and `publishedAt` into a verdict. `publishedAt` is never cleared, so the status decides whether a note is live.
- **Tests (`tests/`)**
  - Vitest specs cover the views, store, schemas (including i18n), routes, the composable, the provide/inject pair and `publicationOf`.
  - `tests/e2e/` has Cypress specs for the main flow, failure paths, accessibility, visual regression and resilience.
  - `tests/lighthouse.ts` declares the module's Lighthouse case.

## How it connects

- **`src/infrastructure/` (including `http/` and `utils/`)**: the store's generated-client calls go through the HTTP layer. `store.spec.ts` mocks `orvalMutator` and checks the raw requests. The listed dependencies don't show which exact helpers are imported, so this page doesn't claim any.
- **Shell and kernel registry**: `module.ts` registers the module's routes, nav entry, schemas and locales. `record-targets.spec.ts` reads the staff-page routes back through the kernel registry. The shell's `Error` route is the redirect target for the public page.
- **Shared test helpers**: the e2e specs use `sweepA11y` and `sweepVisual`.
- **Other modules**: they may import only what `index.ts` exports.

## Where to start

- `module.ts`: shows how the whole module is wired into the app.
- `store.ts`: shows how data and lifecycle actions work. Then read `views/NoteTarget.vue` to see the server-driven `actions` flags used on screen.

## Connected modules
```mermaid
flowchart LR
    m_src_modules_notes["src/modules/notes/"]
    m_src_infrastructure["src/infrastructure/<br/>13 files"]
    m_src_infrastructure_http["src/infrastructure/http/<br/>19 files"]
    m_src_infrastructure_utils["src/infrastructure/utils/<br/>20 files"]
    m_src_modules_notes --- m_src_infrastructure
    m_src_modules_notes --- m_src_infrastructure_http
    m_src_modules_notes --- m_src_infrastructure_utils
    style m_src_modules_notes stroke-width:3px
```

[[target-repo_ROOT|/ (repository root)]] · [[target-repo_src_infrastructure|src/infrastructure/]] · [[target-repo_src_infrastructure_http|src/infrastructure/http/]] · [[target-repo_src_infrastructure_utils|src/infrastructure/utils/]]

## Files
- `src/modules/notes/components/NoteStatusActions.vue` — A presentational Vue component that renders one button per lifecycle event the server has flagged as open on the current note (`note.actions`). It makes no decisions about which actions are allowed. It is a separate component from the detail screen so that the provide/inject value visibly crosses a component boundary.
- `src/modules/notes/composables/use-note-transition.ts` — Provides `useNoteTransition`, a composable that applies a lifecycle ("status") event to the currently routed note. It reports success with a toast and reports failure as a blocking in-place error. When the server answers 409 (a peer already moved the note), it re-reads the note so the UI shows the transitions the server now offers. It is shared by the note detail and edit screens.
- `src/modules/notes/domain/index.ts` — The domain barrel for the `notes` module. It re-exports the module's pure rules so screens import from one place (`domain/`). The file's doc comment says a module gets a `domain/` folder once a rule has 2+ callers or a trap. Here the only rule is the reading rule `publicationOf`. It points to `docs/understand/domain-layer.md` for background.
- `src/modules/notes/domain/publication.ts` — Defines the reading rule for what a note's publication means on screen. It turns the note's `status` and `publishedAt` into a single `Publication` verdict. `publishedAt` is stamped on the first publish and never moved or cleared, so the date alone cannot tell you whether a note is live. The status decides that. The file only interprets fields the server already sent. It returns a verdict, not display copy.
- `src/modules/notes/enums.ts` — Re-exports the runtime enum constants that the notes module's templates branch on, taken from the generated API (`@api`). It exists because a `.vue` file may not import `@api` directly, so this file acts as the intermediate import point. The enums cover the note lifecycle: the list's status filter, its sort, and its URL state.
- `src/modules/notes/index.ts` — Public barrel for the Notes module: it defines everything a sibling module may import from Notes. The header comment says unused exports are deliberately allowed, because an unimported export costs nothing while a missing one encourages the next author to copy the logic.
- `src/modules/notes/module.ts` — The manifest for the `notes` module, the one file the application loads directly. It registers the domain's routes, navigation entry, response schemas and locale loaders with the registry, and declares the loading keys its stores report under. It is intended as the copy-me template for new domains and as the anchor of the core tests.
- `src/modules/notes/provided.ts` — Defines a typed provide/inject pair that hands the current note, and one allowed mutation, down a notes screen's component tree. It uses a `Symbol`-based `InjectionKey`, so the value's type is carried by the key and a rename is a compile error on both the provider and consumer side. The file's own header says to delete it if no descendant needs what its screen holds.
- `src/modules/notes/response-schemas.ts` — Declares the response-envelope schemas for the `notes` backend module. It collects every `note` operation from the generated API schemas, so the module gets contract validation without a hand-written line per route. The module's manifest registers it.
- `src/modules/notes/routes.ts` — Declares the vue-router route table for the notes module. Each path is paired with a lazy-loaded view and `meta` that the router checks. The coarse `meta.can` lets a caller into a screen, and the record's own `actions` decide per row. Every view loads its own record, so no route guard fetches data.
- `src/modules/notes/schemas.ts` — Defines the Zod validation schema for the note form. A single schema serves both creating and editing a note, because the status is not a form field: a new note is always a draft, and status changes go through a separate path. Error messages are i18n thunks resolved at parse time, and length bounds come from the generated API contract rather than being restated here.
- `src/modules/notes/store.ts` — The Pinia store for the notes domain. It holds note state and makes every call to the generated API client for notes. It uses the toolkit's `useStructureCrudApi` for the generic reads and writes, and adds hand-written actions for what doesn't fit: lifecycle transitions, the cover upload, the public read, and a retry-safe create.
- `src/modules/notes/tests/e2e/a11y.cy.ts` — Cypress accessibility sweep for the notes module. It lists the module's routes and passes them to the shared `sweepA11y` helper. Signed-in screens run as the admin key, and the one public screen runs as an anonymous visitor. The file sits inside the module so that deleting the module also deletes its a11y coverage. `tests/cross-cutting/a11y-coverage.spec.ts` asserts that every routed module has such a file.
- `src/modules/notes/tests/e2e/actions.cy.ts` — Cypress e2e spec covering the note module's failure paths. Each row in the table presses a control while its request is answered with a server fault, then checks that the page shows the alert, keeps what was typed, and works again once the stub is removed. Its module doc describes it as the table a new module copies.
- `src/modules/notes/tests/e2e/note.cy.ts` — Cypress end-to-end spec that drives the real app through the note module's full loop: the admin key writes a note, publishes it, and a stranger (no session) reads it. It relies on the backend's demo scenario, which seeds four notes for the admin identity (published, draft, archived, welcome), so the list starts non-empty.
- `src/modules/notes/tests/e2e/note.visual.cy.ts` — Cypress visual-regression route list for the note module. It declares which pages to screenshot and hands them to the shared `sweepVisual` helper. It covers the list and detail pages as the admin key, plus the public page as a guest. The backend's demo scenario seeds the pinned note ids.
- `src/modules/notes/tests/e2e/resilience.cy.ts` — Cypress end-to-end spec that covers the notes module's share of the shell's resilience sweep (`tests/e2e/specs/resilience.cy.ts`). It checks that the note list, detail, edit and public pages render, log nothing unexpected, and fit the viewport. Per its header comment, it names no value, for the reason the central file gives.
- `src/modules/notes/tests/lighthouse.ts` — Declares the note module's Lighthouse case: the single public page, a published note viewed by a guest. Each module contributes its own cases, per the `docs/understand/tours.md` reference in the file header.
- `src/modules/notes/tests/note-create-view.spec.ts` — Vitest component suite for the `NoteCreate` page. It mounts the real view against a real memory-history router and checks client-side validation, the exact payload sent, the redirect after success, and how server refusals are shown. The store's `createNote` is spied at the store level; the HTTP layer beneath it is covered by a separate suite.
- `src/modules/notes/tests/note-edit-view.spec.ts` — Vitest spec for the `NoteEdit` page. It mounts the real view against a real memory-history router, with the real Vuetify and i18n plugins. Only the notes store's network-facing actions are spied. It covers prefilling from the cached record, minimal-diff saves, cover upload, validation, API refusals, and server-driven permissions.
- `src/modules/notes/tests/note-published-view.spec.ts` — Vitest spec for the `NotePublished` view, the public page for a published note. It checks that the page reads through the store's public call (`fetchPublished`) and holds the result locally. A 404 (which is also what a draft or archived note answers) redirects the visitor to the shell's `Error` route. It also checks that stale or late responses are ignored.
- `src/modules/notes/tests/note-status-actions.spec.ts` — Vitest unit spec for `NoteStatusActions.vue`, the injecting half of the note provide/inject pair. It checks that the component renders exactly the status-change buttons the server flagged open in the note's `actions`, and that clicking one asks the provider's `changeStatus`, not the store, to apply the move.
- `src/modules/notes/tests/note-target-confirm-once.spec.ts` — A Vitest regression spec for the `NoteTarget` view's delete button. It checks that pressing delete twice before the first confirmation resolves asks for confirmation only once and deletes only once.
- `src/modules/notes/tests/note-target-links.spec.ts` — Vitest spec for the link buttons on the `NoteTarget` page: translations, public page and history. It checks that each button appears or hides according to the viewer's abilities, the note's status, and whether the current build registers the linked routes.
- `src/modules/notes/tests/notes-list-view.spec.ts` — Integration-style Vitest spec for the `NotesList` page's server-side sorting and load-failure display. Only the `listNotes` client call is mocked, so the real Pinia store, search logic and page run together, and assertions are made on the request that actually goes out.
- `src/modules/notes/tests/provided.spec.ts` — Unit tests for `src/modules/notes/provided.ts`, the typed provide/inject pair for sharing a note with descendants. The tests mount a real parent/child component pair, because `provide`/`inject` only resolve inside a component instance. What they check is that a descendant receives the same ref and the same mutation the provider holds.
- `src/modules/notes/tests/publication.spec.ts` — Vitest spec for `publicationOf`, the template's single rule for reading a note's publication state from its `status` and `publishedAt`. The input space is three statuses times a date present or absent, so the spec lists every case rather than using property-based testing. It pins one trap: `publishedAt` is stamped on the first publish and never cleared, so the date alone must never read as "live".
- `src/modules/notes/tests/record-targets.spec.ts` — A Vitest spec checking that the `note` module declares the staff-page routes for its own records. It reads them the way the audit log and the notification bell do: through the kernel registry, with only this module installed.
- `src/modules/notes/tests/routes.spec.ts` — Vitest spec that pins the access metadata and shape of the notes module's route table. It checks the raw route records exported by `../routes` by name, not a resolved router. Each expected value is written out explicitly so that a route silently losing `meta.access` (which would make it look public) is caught.
- `src/modules/notes/tests/schemas-i18n.spec.ts` — Domain-level test proving that the notes module's `noteFormSchema` and its locale dictionaries (English and Italian) agree: validation messages follow the active locale. The general mechanism (thunked Zod messages re-resolving at parse time) is tested elsewhere, in `tests/cross-cutting/schemas-i18n.spec.ts`. This file runs against the real vue-i18n instance rather than a mocked `t`, so it fails if a message is frozen in the wrong language.
- `src/modules/notes/tests/schemas.spec.ts` — Vitest spec for `noteFormSchema`, the validation schema shared by the note create and edit forms. It checks what the schema accepts and refuses, and reads length limits from the generated API contract instead of hard-coding them.
- `src/modules/notes/tests/store.spec.ts` — Unit tests for the note store (`useNoteStore`). They mock `orvalMutator` and inspect the raw requests the store's actions send. Every canned response is first validated against the real contract schema via `parseOrvalFixture`, so a fixture that drifts from `openapi.yaml` fails here.
- `src/modules/notes/tests/use-note-transition.spec.ts` — Vitest spec for the `useNoteTransition` composable, the status-change entry point used by the note detail and edit screens. It verifies that a success clears errors, that refusals show in place, that a 409 triggers a forced re-read of the note, and that overlapping presses are guarded by a `busy` state.
- `src/modules/notes/views/NoteCreate.vue` — The "create note" page of the notes module. It renders a title and body form inside the shared `FormCard`, validates it, creates the note through the notes store, and then navigates to the new note's page. A server error that names a field is shown on that field. Any other error blocks the form in place with an inline alert.
- `src/modules/notes/views/NoteEdit.vue` — Edit screen for a single note, routed by `id`. It hydrates the form from the store's current note, sends only the changed fields, and handles the record changing under it (HTTP 412 with a "reload latest" option). The editable fields are title, body and a cover image. Status is not a form field: it is changed through server-provided transitions. The form is read-only when the row's `actions.update` is false.
- `src/modules/notes/views/NotePublished.vue` — Public-facing page that displays a single published note. It reads the note through the store's `fetchPublished` call and keeps the result in local component state. A draft, an archived note or an unknown id all come back as a 404, which sends the user to the Error page.
- `src/modules/notes/views/NoteTarget.vue` — Detail page for a single note (component name `NoteTargetPage`). It selects and hydrates the note from the route `id`, lays it out with the shared detail layout components, and exposes the actions the note's own `actions` flags allow: edit, publish/archive/unarchive, delete, and navigation links.
- `src/modules/notes/views/NotesList.vue` — The notes list screen (component name `NotesListPage`). It connects the notes store's paginated search to a filter form (text, status, page size) and a server-sorted `DataTable`. Filters, page and sort are kept in the URL so a view can be linked. Row actions follow each row's `actions` flags. Only Create, which has no row, asks `session.can('create', 'Note')`.

---
[[target-repo_INDEX|← target-repo index]]
