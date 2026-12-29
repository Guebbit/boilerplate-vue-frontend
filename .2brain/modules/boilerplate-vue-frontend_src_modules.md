---
tags:
  - 2brain
  - 2brain/module
  - project/boilerplate-vue-frontend
type: module
module: src/modules/
files: 36
updated: 2026-12-29T05:37:29.931311+00:00
---

# src/modules/

## Purpose

`src/modules/` holds the app's feature modules. Each module is a self-contained slice that registers its own routes, locales, response schemas and UI contributions with the shell through a manifest (`module.ts`). Three modules are documented here:

- `admin-key`: the shared-key sign-in for the empty tier (dev and e2e builds only).
- `notes`: the note CRUD and lifecycle domain, which is also the copy-me template for new domains.
- `site`: who runs the site (operator identity, privacy page, legal notice).

## Key parts

- **`admin-key/`**
  - `session.ts` keeps the key in `sessionStorage` and sends it as the bearer token. A 401 or a logout drops it.
  - `views/AdminKey.vue` and `routes.ts` provide the `Login` and `Logout` routes. The key is checked against the server before it is kept.
  - `module.ts` declares the `session` credential. The registry refuses a second session, so this module can't ship alongside an account module.
  - `browser-storage.yaml` and `components/AdminKeyStorageRows.vue` declare what the module stores in the browser. The rows are contributed to the `privacy-storage` slot.
  - `index.ts` deliberately exports nothing, because no sibling imports this module.
- **`notes/`**
  - `module.ts` is the manifest, and the one file the app loads directly. It registers routes, navigation, response schemas and locale loaders.
  - `store.ts` is the Pinia store and the only place that calls the generated API client. CRUD, search and pagination come from the toolkit's `useStructureCrudApi`. Hand-written actions cover lifecycle transitions, the cover image, the public read and an idempotent create.
  - `views/` holds the screens: `NotesList`, `NoteCreate`, `NoteEdit`, `NoteTarget` (detail and delete) and `NotePublished` (public page, no session).
  - `composables/use-note-transition.ts` is the shared flow for publish, archive and unarchive. It is used by both the detail and edit screens. It handles toasts, blocking errors and 409 recovery.
  - `provided.ts` and `components/NoteStatusActions.vue` pass the current note and a status-change function down by provide/inject. The buttons shown follow the server's `note.actions`.
  - `domain/` holds pure reading rules. `publicationOf` turns `status` and `publishedAt` into a `Publication` verdict.
  - `schemas.ts` is the Zod form schema, `enums.ts` re-exports generated enums for `.vue` files, `response-schemas.ts` collects the `note` operations for contract validation, and `tests/lighthouse.ts` is the module's Lighthouse case.
  - `index.ts` is the public barrel for sibling modules.
- **`site/`**
  - `module.ts` is the manifest. It declares the slots the module owns and registers routes, locales and lazy UI contributions.
  - `routes.ts`, `views/PrivacyPage.vue` and `views/LegalPage.vue` give the two prose pages. The privacy page ships a "LEGAL TEXT MISSING" placeholder that the operator must replace.
  - `components/` holds `OperatorIdentityBlock` (operator identity from `GET /config`), `FooterOperator` (contributed to the shell's `app-footer` slot), `BrowserStorageTable` (generated from `src/infrastructure/browser-storage.ts`) and `PrivacyChecklist` (extended through the `privacy-sections` slot).
  - `index.ts` is the public barrel.

## How it connects

- **Shell and registry:** each `module.ts` is how a module plugs into the app. Modules contribute to shell slots such as `app-footer` and `privacy-storage`, and the shell merges each module's `browser-storage.yaml` when `npm run regenerate` runs. Slot contributions mean a build without a module simply lacks its rows, checklist items and so on.
- **`shared/`:** the format for `browser-storage.yaml` is defined in `shared/rules/browser-storage.yaml`. The toolkit and the generated API (`@api`) supply the CRUD helpers, schemas and enums that `notes` builds on.
- **`src/infrastructure/`:** `site`'s browser-storage table is generated from `src/infrastructure/browser-storage.ts`.
- **Between modules:** coupling goes through each module's `index.ts` barrel and through slots. `admin-key` has no importers. `site` feeds operator identity to a sign-in module's Terms page, and the privacy page gathers contributions from other modules.

## Where to start

- `notes/module.ts`: the copy-me template. It shows how a module is registered and what each file contributes.
- `notes/store.ts`: shows how screens reach the API and where the generic and hand-written actions divide.

## Connected modules
```mermaid
flowchart LR
    m_src_modules["src/modules/"]
    m_shared["shared/<br/>3 files"]
    m_src_infrastructure_utils["src/infrastructure/utils/<br/>22 files"]
    m_src_modules --- m_shared
    m_src_modules --- m_src_infrastructure_utils
    style m_src_modules stroke-width:3px
```

[[boilerplate-vue-frontend_ROOT|/ (repository root)]] · [[boilerplate-vue-frontend_shared|shared/]] · [[boilerplate-vue-frontend_src_infrastructure_utils|src/infrastructure/utils/]]

## Files
- `src/modules/admin-key/browser-storage.yaml` — Declares what the `admin-key` module stores in a visitor's browser. The shell combines it with its own rows when `npm run regenerate` runs. The format is described in `shared/rules/browser-storage.yaml`.
- `src/modules/admin-key/components/AdminKeyStorageRows.vue` — Renders the cookies-and-storage rows owned by the `admin-key` module, describing the key a visitor typed and that the browser keeps. It is contributed to the `privacy-storage` slot as a single `<tbody>`. A build without `admin-key` therefore lists none of these rows.
- `src/modules/admin-key/index.ts` — Public barrel for the `admin-key` module. It deliberately exports nothing: no sibling module imports `admin-key`, which only installs a sign-in as a side effect of existing. The file documents this and points to `docs/modules/admin-key.md#what-it-does` for details.
- `src/modules/admin-key/module.ts` — Module manifest for `admin-key`, the empty tier's only sign-in. It is a single shared key typed into one field, and it is available in dev and e2e builds only. It declares the `session` credential, so a build that includes an account module cannot also ship this one, because the registry refuses a second session.
- `src/modules/admin-key/module.yaml` — Module metadata file for the `admin-key` module. Its only visible content is a single tag declaring the module as `tier:empty`.
- `src/modules/admin-key/response-schemas.ts` — Declares the response-schema routes for the `admin-key` backend module, which in the generated table has a single operation: the key check. These rows are used for validating response envelopes (contract validation) for that operation.
- `src/modules/admin-key/routes.ts` — Defines the two routes of the admin-key module: the screen where a visitor enters the admin key (`Login`) and a sign-out route (`Logout`) that forgets the key. The route is named `Login` because the app shell redirects unauthenticated visitors to that name.
- `src/modules/admin-key/session.ts` — Implements the shared admin key as this app's session. The key is held in `sessionStorage`, so it is gone when the tab closes. It is sent as the bearer token on every request, never in a query string or a `VITE_` variable. There is no refresh and no idle timeout: the key works until the first 401 drops it, or until the user logs out in this tab.
- `src/modules/admin-key/views/AdminKey.vue` — The admin key screen: a single password field where a visitor types an admin key. The key is checked against the server before being kept, so a wrong key is refused on the field and never appears accepted. Once kept, the key is used as the bearer from then on, and the visitor is sent on to the page they were headed for (`?continue=`).
- `src/modules/notes/components/NoteStatusActions.vue` — Renders one button per note lifecycle event (`publish`, `archive`, `unarchive`) that the server has flagged as open in `note.actions`. It makes no decisions itself. It is deliberately a separate component from the detail screen, so the provide/inject value crosses a real component boundary.
- `src/modules/notes/composables/use-note-transition.ts` — A composable that applies a lifecycle event (publish, archive, unarchive) to the currently routed note. It handles success toasts, in-place blocking errors, and recovery from a 409 conflict by re-reading the note. It exists because two screens, the note detail view and the edit view, share this "ask the server for an event, report the result, re-read if someone got there first" flow.
- `src/modules/notes/domain/index.ts` — The domain barrel for the `notes` module. It re-exports the module's pure rules so screens import from one place (`domain/`). The file's doc comment says a module gets a `domain/` folder once a rule has 2+ callers or a trap. Here the only rule is the reading rule `publicationOf`. It points to `docs/understand/domain-layer.md` for background.
- `src/modules/notes/domain/publication.ts` — Defines the reading rule for what a note's publication means on screen. It turns the note's `status` and `publishedAt` into a single `Publication` verdict. `publishedAt` is stamped on the first publish and never moved or cleared, so the date alone cannot tell you whether a note is live. The status decides that. The file only interprets fields the server already sent. It returns a verdict, not display copy.
- `src/modules/notes/enums.ts` — Re-exports the runtime enum constants that the notes module's templates branch on, taken from the generated API (`@api`). It exists because a `.vue` file may not import `@api` directly, so this file acts as the intermediate import point. The enums cover the note lifecycle: the list's status filter, its sort, and its URL state.
- `src/modules/notes/index.ts` — Public barrel for the Notes module: it defines everything a sibling module may import from Notes. The header comment says unused exports are deliberately allowed, because an unimported export costs nothing while a missing one encourages the next author to copy the logic.
- `src/modules/notes/module.ts` — The manifest for the `notes` module, the one file the application loads directly. It registers the domain's routes, navigation entry, response schemas and locale loaders with the registry, and declares the loading keys its stores report under. It is intended as the copy-me template for new domains and as the anchor of the core tests.
- `src/modules/notes/provided.ts` — Defines a typed provide/inject pair that lets a notes screen hand its current note, and one allowed mutation, down to its descendant components. The `InjectionKey` carries the value's type, so a rename is a compile error on both the provider and the consumer side. The file's own header says to delete it if no descendant needs what its screen holds.
- `src/modules/notes/response-schemas.ts` — Declares the response-envelope schemas for the `notes` backend module. It collects every `note` operation from the generated API schemas, so the module gets contract validation without a hand-written line per route. The module's manifest registers it.
- `src/modules/notes/routes.ts` — Declares the vue-router route table for the notes module. Each path is paired with a lazy-loaded view and `meta` that the router checks. The coarse `meta.can` lets a caller into a screen, and the record's own `actions` decide per row. Every view loads its own record, so no route guard fetches data.
- `src/modules/notes/schemas.ts` — Defines the Zod validation schema for the note form. A single schema covers both creating and editing a note, because the status is not a form field. Error messages are i18n thunks, so they are translated when the schema parses, not when it is defined. Length bounds come from the generated API contract schemas and are not restated here.
- `src/modules/notes/store.ts` — The Pinia store for the notes domain. It holds note state and makes every call to the generated API client. Generic CRUD, search and pagination come from the toolkit's `useStructureCrudApi`. Hand-written actions cover what doesn't fit that shape: lifecycle transitions, the cover image, the public read, and an idempotent create.
- `src/modules/notes/tests/lighthouse.ts` — Declares the note module's Lighthouse case: the single public page, a published note viewed by a guest. Each module contributes its own cases, per the `docs/understand/tours.md` reference in the file header.
- `src/modules/notes/views/NoteCreate.vue` — The "create note" page of the notes module. It renders a form (title and body) inside the shared `FormCard`, validates it, creates the note through the notes store, and navigates to the new note on success. A refusal that names a field lands on that field. Any other failure blocks the form in place with an inline alert.
- `src/modules/notes/views/NoteEdit.vue` — Edit screen for a single note (component name `NoteEditPage`). It shows the note by route `id`, lets the user change the title, body and cover image, and saves only the changed fields. It handles a stale record (HTTP 412) with a "reload latest" flow. The status is not a form field. Status moves go through the server's own transitions, and "Save and publish" saves unsaved text first. The form is disabled when the row's `actions.update` is `false`.
- `src/modules/notes/views/NotePublished.vue` — Public page that shows a single published note, read through a call that needs no session. It keeps the result in local component state, apart from the signed-in cache. A draft, an archived note or a missing id all lead to the "Page not found" outcome, even for the author or staff, who can see those notes on the server.
- `src/modules/notes/views/NoteTarget.vue` — Detail screen for a single note, routed by `id`. It loads the note from the cache, lays it out with the shared detail skeleton (hero, stats, details card, aside, actions), and owns the delete flow. It also provides the note and a status-change function to `NoteStatusActions` through provide/inject.
- `src/modules/notes/views/NotesList.vue` — The notes list screen (component name `NotesListPage`). It wires the notes store's paginated search to a filter form (text, status, page size) and a `DataTable`. Filters, page and sort live in the URL, so a filtered view can be linked. Sorting is done by the server.
- `src/modules/site/components/BrowserStorageTable.vue` — Renders the "Cookies and storage" section (`#cookies`) of the privacy page. It lists every cookie and storage key the app leaves in the browser, one table row each, generated from code in `src/infrastructure/browser-storage.ts`. Because it is generated content rather than placeholder text, it stays when an operator replaces the placeholder text above it. Purpose and lifetime cells are translation keys, so admins can override them at runtime.
- `src/modules/site/components/FooterOperator.vue` — A Vue single-file component that renders the footer's operator line on every page. The line reads "© legal name · VAT number", or just the legal name when the operator has no VAT number. It exists for e-Commerce Directive Art. 5 compliance, and Italy also wants the VAT number visible. It is contributed to the shell's `app-footer` slot.
- `src/modules/site/components/OperatorIdentityBlock.vue` — Renders the site operator's identity as a definition list (`<dl>`): legal name, address, email, and, when set, phone, VAT number, trade register and registration number. The data comes from the `operator` field of `GET /config`. It exists to meet the e-Commerce Directive Art. 5 requirement that this information be "easily, directly and permanently accessible", and the GDPR Art. 13(1)(a) requirement to identify the controller. It is shown on the Terms, Legal notice and Privacy pages. It renders nothing until the config has loaded.
- `src/modules/site/components/PrivacyChecklist.vue` — Renders the list shown inside the privacy page's red box. It lists the legal texts the operator still has to write. It starts with items that apply to every tier (the consent banner and the crash reports run everywhere). It then appends items contributed by other modules through the `privacy-sections` slot. A build without a given module therefore doesn't list that module's item.
- `src/modules/site/index.ts` — Public barrel for the `site` module. It lists everything a sibling module is allowed to import from `site`, so other modules depend on this entry point rather than on internal paths.
- `src/modules/site/module.ts` — App-module manifest for the `site` module, which covers who runs the site (the operator's identity). It is a plain object that satisfies `AppModule`. It registers the module's routes, locales and lazy UI contributions, and it declares the slot names the module owns. The operator's identity comes from `GET /config` (`operator`). It feeds the privacy page, the legal notice, the footer line and the operator block on a sign-in module's Terms page.
- `src/modules/site/routes.ts` — Defines the site module's route table: two prose pages, the privacy page and the legal notice. These pages say who runs the site and what it leaves in a visitor's browser. The file default-exports the routes so the module can contribute them to the app's router.
- `src/modules/site/views/LegalPage.vue` — The Legal notice page of the site module. It shows who the operator is, with a one-line introduction and the operator identity block. The identity comes from `GET /config`, so a deployment sets it once in `NODE_LEGAL_*` and every page that shows it stays in step. The page has no prose of its own beyond the introduction.
- `src/modules/site/views/PrivacyPage.vue` — The privacy-policy page for the site module. It is a dedicated component rather than a shared paragraph renderer, because real policy copy needs its own structure (headings, lists, data-category tables). The repository ships no legal wording, so the page opens with a red "LEGAL TEXT MISSING" placeholder that the operator replaces before going live.

---
[[boilerplate-vue-frontend_INDEX|← boilerplate-vue-frontend index]]
