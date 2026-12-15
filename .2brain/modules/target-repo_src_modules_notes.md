---
tags:
  - 2brain
  - 2brain/module
  - project/target-repo
type: module
module: src/modules/notes/
files: 40
updated: 2026-12-14T12:54:44.016219+00:00
---

# src/modules/notes/

## Purpose

The `notes` module is the template ("copy-me") domain of the app: a full note lifecycle with list, create, edit, detail and a public published page. It owns the notes Pinia store, routes, form schema, status-transition logic and a small domain rule for reading publication state. It also bundles its own unit and Cypress tests, so deleting the module deletes its coverage too.

## Key parts

- **Manifest and surface**
  - `module.ts` is what the app loads. It registers routes, the nav entry, response schemas and locale loaders, and declares the store's loading keys.
  - `index.ts` is the public barrel for sibling modules.
  - `routes.ts` pairs each path with a lazy view and `meta` rules. `meta.can` is a coarse gate, and each record's `actions` decide per row.
  - `response-schemas.ts` declares the response-envelope schemas for the notes backend module, so contract validation turns on with the domain.
- **Views (`views/`)**
  - `NotesList` is a server-sorted table with filters, page and sort kept in the URL.
  - `NoteCreate` and `NoteEdit` are the forms. Edit saves only changed fields, accepts an optional cover image, and handles HTTP 412 with a "reload latest" option.
  - `NoteTarget` is the detail screen and handles deletion.
  - `NotePublished` is the public page. It reads through a session-free store call into local state, and a 404 sends the user to the Error page.
- **State and API**
  - `store.ts` is the Pinia store and the only caller of the generated API client. Generic CRUD comes from `useStructureCrudApi`. Hand-written actions cover lifecycle transitions, cover upload, the public read and a retry-safe create.
  - `enums.ts` re-exports runtime enums from `@api`, because `.vue` files may not import `@api` directly.
- **Status transitions**
  - `composables/use-note-transition.ts` applies a lifecycle event, reports the outcome, and re-reads the note on a 409. The detail and edit screens share it.
  - `provided.ts` is a typed provide/inject pair that passes the current note and one mutation down.
  - `components/NoteStatusActions.vue` renders one button per event the server lists as open. It decides nothing itself.
- **Forms and domain rules**
  - `schemas.ts` holds one Zod schema for create and edit. Status is not a form field. Messages are i18n thunks, and length bounds come from the generated API contract.
  - `domain/publication.ts` (re-exported by `domain/index.ts`) defines `publicationOf`, which turns `status` and `publishedAt` into a verdict. `publishedAt` is never cleared, so the status decides whether a note is live.
- **Tests**
  - `tests/*.spec.ts` are Vitest specs for views, store, composable, schemas, routes and the domain rule.
  - `tests/e2e/` holds Cypress specs for the full loop, roles, failure-path actions, a11y, visual and resilience sweeps.
  - `tests/lighthouse.ts` declares the module's Lighthouse case.

## How it connects

- **`src/infrastructure/http/`**: the store's calls go through the generated client and the `orvalMutator` transport. `store.spec.ts` mocks that transport and validates fixtures against the real contract schema.
- **`src/infrastructure/utils/`** and **the repository root**: the module's shared helpers and root-level files, such as the e2e specs and the `openapi.yaml` contract. The evidence here doesn't say which helpers it uses.
- **`src/modules/account/views/`**: the dependency graph lists it, but nothing in the evidence describes how the two relate.
- **Registry and shell**: `module.ts` registers into the shared registry. `record-targets.spec.ts` checks that the module's staff-page routes can be read through that registry, as the audit log and notification bell read them. `NoteTarget` also shows History and Public links depending on the viewer's abilities and on whether the build's router has the target screen.

## Where to start

- `module.ts` shows how the module plugs into the app, and it is the copy-me template.
- `store.ts` shows how data and API calls flow. Read it next, then `views/NoteTarget.vue` to see the server-driven `actions`, provide/inject and transition pieces working together.

## Connected modules
```mermaid
flowchart LR
    m_src_modules_notes["src/modules/notes/"]
    m_src_infrastructure_http["src/infrastructure/http/<br/>19 files"]
    m_src_infrastructure_utils["src/infrastructure/utils/<br/>20 files"]
    m_src_modules_account_views["src/modules/account/views/<br/>14 files"]
    m_src_modules_notes --- m_src_infrastructure_http
    m_src_modules_notes --- m_src_infrastructure_utils
    m_src_modules_notes --- m_src_modules_account_views
    style m_src_modules_notes stroke-width:3px
```

[[target-repo_ROOT|/ (repository root)]] · [[target-repo_src_infrastructure_http|src/infrastructure/http/]] · [[target-repo_src_infrastructure_utils|src/infrastructure/utils/]] · [[target-repo_src_modules_account_views|src/modules/account/views/]]

## Files
- `src/modules/notes/components/NoteStatusActions.vue` — A presentational Vue component that renders one button per lifecycle event the server reports as open for the currently shown note. It makes no decisions about which transitions are allowed. It is deliberately a separate component from the detail screen so the provide/inject mechanism crosses a real component boundary.
- `src/modules/notes/composables/use-note-transition.ts` — Provides `useNoteTransition`, a composable that applies lifecycle ("status") events to the currently routed note. It exists so the detail and edit screens share one implementation of "ask the server for an event, report the outcome, and re-read the note if a peer got there first (HTTP 409)".
- `src/modules/notes/domain/index.ts` — The domain barrel for the notes module. It re-exports the module's pure rules so screens can import them from a single `domain/` entry point. Per its doc comment, a module gets a `domain/` folder once a rule has 2+ callers or a trap. Here the only rule is the reading rule `publicationOf`. See `docs/understand/domain-layer.md`.
- `src/modules/notes/domain/publication.ts` — Defines the reading rule for what a note's publication means on screen. It turns the note's `status` and `publishedAt` into a single `Publication` verdict. `publishedAt` is stamped on the first publish and never moved or cleared, so the date alone doesn't mean "live". The status does. The file only interprets fields the server already sent and returns a verdict, not display copy.
- `src/modules/notes/enums.ts` — Re-exports the runtime enum constants that the notes module's templates branch on, taken from the generated API (`@api`). A `.vue` file may not import `@api` directly, so this file acts as an intermediary. The enums cover the note lifecycle: the list's status filter, its sort, and its URL state.
- `src/modules/notes/index.ts` — Public barrel for the Notes module. It defines the surface that sibling modules may import. Unused exports are allowed on purpose, because a missing export would lead the next author to copy the logic.
- `src/modules/notes/module.ts` — The manifest for the `notes` domain, the file the application loads directly for this module. It registers the domain's routes, navigation entry, response schemas and locale loaders with the registry, and declares the loading keys its stores use. It is the "copy-me" template module and the anchor of the core tests, so its shape should not change lightly.
- `src/modules/notes/provided.ts` — Defines a typed provide/inject pair that hands the note a screen is showing, plus one permitted mutation, down to that screen's descendant components. It uses a `Symbol`-based `InjectionKey`, so the value's type is checked on both the provider and the consumer side, and a rename is a compile error.
- `src/modules/notes/response-schemas.ts` — Declares the response-envelope schemas for the `notes` backend module. It lets the generated response-schema table pick up every `note` operation automatically, without a line per route. Registering it through the module manifest means enabling the domain turns contract validation on, and deleting the folder turns it off.
- `src/modules/notes/routes.ts` — Defines the route table for the notes module. Each path is paired with a lazy-loaded view and `meta` rules the router checks. The `meta.can` entry is a coarse permission that lets a caller in, and each record's own `actions` decide per row. No route guard fetches data, because every view loads its own record.
- `src/modules/notes/schemas.ts` — Defines the Zod validation schema for the note form. A single schema serves both creating and editing a note, because the status is not a form field. A new note is always a draft, and status changes go through a separate path. Error messages are i18n thunks, resolved at parse time. Length bounds come from the generated API contract rather than being restated here.
- `src/modules/notes/store.ts` — Pinia store for the notes domain. It holds note state and makes every call to the generated API client. The generic list/read/create/edit/delete behavior comes from the toolkit's `useStructureCrudApi`. Hand-written actions cover what doesn't fit: lifecycle transitions, cover upload, the public read, and a retry-safe create.
- `src/modules/notes/tests/e2e/a11y.cy.ts` — Cypress accessibility sweep for the notes module. It declares the module's routes and hands them to the shared `sweepA11y` helper, covering the signed-in screens as the demo editor and the one public screen as an anonymous visitor. It sits inside the module so that deleting the module also deletes its a11y coverage.
- `src/modules/notes/tests/e2e/actions.cy.ts` — Cypress e2e spec declaring the note module's failure-path rows for the shared `actionTable` runner. Each row presses a control while its request is answered with a server fault. The page must then show the alert, keep what was typed, and work again once the stub is removed. The file's own doc comment calls it the table a new module copies.
- `src/modules/notes/tests/e2e/note.cy.ts` — Cypress end-to-end spec that drives the real app through the note module's full loop: an editor writes a note, publishes it, and a stranger reads it, with lists narrowing to whoever is asking. It relies on the backend's demo scenario, which seeds the editor three notes (one per status) and the admin one published note. Authoring is staff-only; `roles.cy.ts` covers a customer being turned away.
- `src/modules/notes/tests/e2e/note.visual.cy.ts` — Cypress visual-regression spec for the note module. It declares the routes to screenshot and hands them to the shared `sweepVisual` helper. It covers the note list and detail pages as the demo editor, and the public published page as a guest. It relies on the backend's demo scenario to seed the pinned note ids.
- `src/modules/notes/tests/e2e/resilience.cy.ts` — Cypress e2e spec that holds the notes module's share of the shell's central resilience sweep (`tests/e2e/specs/resilience.cy.ts`). It checks that the notes list, detail, edit and public pages render, log nothing unexpected, and fit the viewport. Per its header comment, it names no value, for the reason the central file gives.
- `src/modules/notes/tests/e2e/roles.cy.ts` — Cypress e2e spec that checks who may open the note pages. Every persona walks the listed pages and buttons, and the browser must agree with what that persona's own rules say. It lives inside the notes module so that deleting the module also deletes its sweep. It also holds one hand-written test for another author's note.
- `src/modules/notes/tests/lighthouse.ts` — Declares the note module's Lighthouse test case: the single public page, a published note viewed by a guest. Each module contributes its own cases, as referenced in `docs/understand/tours.md`.
- `src/modules/notes/tests/note-create-view.spec.ts` — Vitest component spec for the `NoteCreate` page. It mounts the real view against a real memory-history router, Vuetify, and i18n, and checks client-side validation, the exact payload sent, the post-success redirect, and how server refusals are shown. The store's `createNote` is spied on; the HTTP layer beneath it is covered by a separate suite.
- `src/modules/notes/tests/note-edit-view.spec.ts` — Vitest spec for the `NoteEdit` page. It mounts the real view against a real memory-history router, with the real i18n and Vuetify plugins. The note store's network-facing actions are spied on. It covers prefilling from the cached record, merge-style saves, the cover upload, error handling, and server-driven permissions.
- `src/modules/notes/tests/note-published-view.spec.ts` — Vitest spec for the `NotePublished` view, the public page that reads a published note through the store's public call and holds the result locally. It checks rendering, the loading state, the redirect to the shell's Error page on a 404 (which is also what a draft or archived note answers), and that stale reads for a previous id or an unmounted page are ignored.
- `src/modules/notes/tests/note-status-actions.spec.ts` — Vitest spec for `NoteStatusActions.vue`, the injecting half of the provide/inject pair. It checks that the component renders exactly the status-move buttons the server flagged open in the note's `actions`, decides none of its own, and asks the provider (not the store) to perform a move.
- `src/modules/notes/tests/note-target-confirm-once.spec.ts` — A Vitest regression test for `NoteTarget`'s delete button. It checks that pressing delete twice before the first confirmation resolves asks for confirmation only once and deletes the note only once.
- `src/modules/notes/tests/note-target-history.spec.ts` — Unit spec for the History button on the `NoteTarget` page when the build includes the observability module (`// requires-module: observability`). It uses the real `AuditLog` route, so the button's visibility follows the viewer's `read:AuditLog` ability. A sibling spec, `note-target-links.spec.ts`, covers the same button with a stub route and runs on every tier.
- `src/modules/notes/tests/note-target-links.spec.ts` — Vitest spec for the link buttons on the `NoteTarget` page (translations, public page, history). It checks that each button appears or hides according to the viewer's abilities, the note's status, and whether the current build's router has the target screen.
- `src/modules/notes/tests/notes-list-view.spec.ts` — Integration-style Vitest spec for the `NotesList` page's server-side sorting and load-failure display. Only the `listNotes` client call is mocked, so the real Pinia store, search logic and page run together and assertions are made on the request that actually goes out.
- `src/modules/notes/tests/provided.spec.ts` — Vitest spec for `src/modules/notes/provided.ts`, the typed provide/inject pair for a note. It mounts a real parent/child component tree, because `provide`/`inject` only resolve inside a component instance. The test is about whether a descendant receives the same ref and the same mutation the provider holds.
- `src/modules/notes/tests/publication.spec.ts` — Vitest spec for `publicationOf`, the template's single rule for reading a note's publication state from its `status` and optional `publishedAt`. The input space is three statuses times date present/absent, so the tests enumerate every case instead of using property-based testing. It pins one trap: `publishedAt` is stamped on first publish and never cleared, so the date alone must never read as "live".
- `src/modules/notes/tests/record-targets.spec.ts` — A Vitest spec verifying that the `note` module declares the staff-page routes for its records. It reads them the way the audit log and notification bell do: through the registry, with only this module installed.
- `src/modules/notes/tests/routes.spec.ts` — Vitest spec that pins the access metadata and shape of the notes module's route table. It inspects the raw route records exported from `../routes` by name (not a resolved router), so a route that silently loses `meta.access` can't pass as a public one. Expected values are written out literally rather than derived.
- `src/modules/notes/tests/schemas-i18n.spec.ts` — Domain-level test that the notes module's Zod form schema (`noteFormSchema`) and its locale dictionaries agree: validation messages must follow the active locale. The general mechanism (thunked Zod messages re-resolving at parse time) is tested once in `tests/cross-cutting/schemas-i18n.spec.ts`. This file covers only the notes-specific schema and dictionaries. It uses the real vue-i18n instance rather than a mock, because a mocked `t` would still pass if the message were frozen in the wrong language.
- `src/modules/notes/tests/schemas.spec.ts` — Vitest spec for `noteFormSchema`, the validation schema shared by the note create and edit forms. It checks which inputs the form refuses, and it takes its length limits from the generated API contract rather than hard-coding them.
- `src/modules/notes/tests/store.spec.ts` — Unit tests for the note store (`useNoteStore`). They mock the HTTP transport `orvalMutator` and inspect the raw requests the store's actions send. Every canned response is first validated against the real contract schema via `parseOrvalFixture`, so a fixture that drifts from `openapi.yaml` fails the test.
- `src/modules/notes/tests/use-note-transition.spec.ts` — Vitest unit spec for the `useNoteTransition` composable, the status-change entry point used by the note detail and edit screens. It checks that a successful move leaves no error, that refusals are shown in place, that a 409 triggers a forced re-read of the note, and that concurrent presses are guarded by a `busy` flag.
- `src/modules/notes/views/NoteCreate.vue` — Create-note page for the notes module. It renders a title/body form inside the shared `FormCard`, validates it against `noteFormSchema`, creates the note through the notes store, and navigates to the new note. Field-specific server refusals are shown on the matching field. Any other API failure blocks the form in place with an inline alert.
- `src/modules/notes/views/NoteEdit.vue` — Edit screen for a single note, routed by `id`. It hydrates the form from the cached/store record, saves only the changed fields (title, body) plus an optional cover image, and handles the record changing underneath the user (HTTP 412, with a "reload latest" option). The note's status is not a form field. It is changed through server-listed transitions rendered by `NoteStatusActions`.
- `src/modules/notes/views/NotePublished.vue` — Public-facing Vue page that shows a single published note. It reads the note through a session-free store call and keeps the result in local component state, separate from the signed-in cache. A draft, an archived note or an unknown id all answer 404, which sends the user to the Error page.
- `src/modules/notes/views/NoteTarget.vue` — Detail screen (`NoteTargetPage`) for a single note. It reads the note from the store by route `id`, lays it out with the shared detail skeleton, and shows only the controls the record's own `actions` allow. It also provides the note and a status-change function to `NoteStatusActions`, and handles deletion itself.
- `src/modules/notes/views/NotesList.vue` — The notes list screen (`NotesListPage`). It wires the notes store's paginated search to a filter form (text, status, page size) and a server-sorted `DataTable`. Filters, page and sort live in the URL so a view can be linked. Edit and Delete follow each row's `actions`. Only Create, which has no row, asks `session.can('create', 'Note')`.

---
[[target-repo_INDEX|← target-repo index]]
