---
tags:
  - 2brain
  - 2brain/module
  - project/boilerplate-vue-frontend
type: module
module: src/modules/locales/
files: 21
updated: 2026-12-29T06:24:32.793199+00:00
---

# src/modules/locales/

## Purpose

The `locales` module is the translation admin surface. Translators and admins use it to manage languages, edit per-language translation entries, edit a grid of keys across languages, and translate any `translatables`-registered entity. It is the author side of the dynamic translation tier. The consumer side is `src/infrastructure/locale-overrides.ts`, which uses two API calls this module supplies.

## Key parts

- **Module wiring** (`module.ts`, `routes.ts`, `index.ts`, `response-schemas.ts`)
  - `module.ts` is the `AppModule` manifest read by the kernel registry. It declares routes, the navigation entry, dev-only help blocks, lazy response schemas and locale loaders.
  - `routes.ts` is a plain `RouteRecordRaw[]` that lazy-loads each view.
  - `response-schemas.ts` declares the response-schema rows for every operation the generated route table attributes to `locales`.
  - `index.ts` is the public barrel that sibling modules import from.
- **Views** (`views/`)
  - `LocalesList.vue` is the languages board. It is a CRUD screen over the merged manifest, and `static`-only rows are read-only.
  - `LocaleEntries.vue` is the `/locales/:tag` screen. It has a paginated, searchable table with inline editing, add and import dialogs, and an audit-history link. Each successful write also refreshes the running app's dictionary for that language.
  - `LocalesDictionary.vue` is the dictionary board, with one row per key and one column per language. It owns filtering, client-side paging and the "add key" flow.
  - `EntityTranslations.vue` is the generic `/translations/{entityType}/{id}` editor. It needs `translations.read` to enter and `translations.update` to save.
- **Dialogs** (`components/`)
  - `LanguageFormDialog.vue`, `EntryFormDialog.vue` and `EntriesImportDialog.vue` are presentational. They validate input and emit the result, and the parent does the saving. The import dialog accepts the same nested shape as the bundled `src/locales/*.json`.
- **State and data** (`store.ts`, `schemas.ts`, `dictionaries.ts`)
  - `store.ts` is the Pinia store `useLocalesStore`. It covers languages and one language's paginated entries. It never touches the running app's i18n dictionaries.
  - `schemas.ts` holds the Zod form schemas. Error messages are thunks, so they are translated at parse time.
  - `dictionaries.ts` has pure conversions between the API's flat dotted-key rows and vue-i18n's nested dictionaries.
- **Composables** (`composables/`)
  - `use-dictionary-aggregation.ts` is the dictionary board's read model. It merges stored entries, the deployed baseline, the bundled baseline and pending keys.
  - `use-dictionary-cell-editor.ts` handles per-cell drafts, saves and clears, and the saved-mark and error state.
  - `use-cell-saves.ts` allows only one in-flight write per cell and queues any later request.
  - `refused-save.ts` classifies what a failed save may have left behind, and whether the stored word needs a second read.
- **Domain layer** (`domain/`)
  - `translation-drafts.ts` holds pure functions that build the merge-PATCH body and decide which drafts to show after a save lands.
  - `enums.ts` re-exports the runtime provenance enum from the generated API, because `.vue` files cannot import `@api` directly.
  - `index.ts` is the barrel. Its doc says the layer is lint-guaranteed free of Vue, Pinia, axios and every tier.

## How it connects

- **`src/kernel/`**: `module.ts` provides the `AppModule` manifest that the kernel registry reads. The registry splices in the routes, navigation, schemas and locale loaders.
- **`src/infrastructure/utils/`**: this is a listed dependency. The evidence doesn't say which helpers are used.
- **`src/modules/account/views/`**: this is a listed dependency. The evidence doesn't describe the relationship.
- **`scripts/lighthouse/`**: this is a listed dependency. The evidence doesn't describe the relationship.
- **`src/infrastructure/locale-overrides.ts`**: the consumer side of the dynamic translation tier. It uses the two API calls the manifest supplies.
- Other modules should import only from `index.ts`.

## Where to start

- `module.ts` shows everything the module contributes: routes, navigation, schemas and loaders.
- `store.ts` shows how languages and entries are read and written. Then read a view such as `views/LocaleEntries.vue` to see the store, dialogs and composables used together.
- `dictionaries.ts` is the module's main logic and is easy to read on its own.

## Connected modules
```mermaid
flowchart LR
    m_src_modules_locales["src/modules/locales/"]
    m_scripts_lighthouse["scripts/lighthouse/<br/>13 files"]
    m_src_infrastructure_utils["src/infrastructure/utils/<br/>23 files"]
    m_src_kernel["src/kernel/<br/>9 files"]
    m_src_modules_account_views["src/modules/account/views/<br/>14 files"]
    m_src_modules_locales --- m_scripts_lighthouse
    m_src_modules_locales --- m_src_infrastructure_utils
    m_src_modules_locales --- m_src_kernel
    m_src_modules_locales --- m_src_modules_account_views
    style m_src_modules_locales stroke-width:3px
```

[[boilerplate-vue-frontend_scripts_lighthouse|scripts/lighthouse/]] · [[boilerplate-vue-frontend_src_infrastructure_utils|src/infrastructure/utils/]] · [[boilerplate-vue-frontend_src_kernel|src/kernel/]] · [[boilerplate-vue-frontend_src_modules_account_views|src/modules/account/views/]]

## Files
- `src/modules/locales/components/EntriesImportDialog.vue` — A dialog for importing translation entries. The user pastes JSON or picks a `.json` file, chooses a destination app and a merge or replace mode, and sees a live preview. On confirmation the dialog emits the flattened rows to its parent. It writes nothing itself. It accepts the same nested shape as the bundled `src/locales/*.json` files, so a translator can round-trip one.
- `src/modules/locales/components/EntryFormDialog.vue` — The "add one entry" dialog for the locales module. It holds a schema-validated form (app, key, value) that resets on every open and emits the saved fields to its parent. It only adds entries. A stored entry's key is immutable and its value is edited inline in the table. The dialog does no store access and handles no save errors itself.
- `src/modules/locales/components/LanguageFormDialog.vue` — A dialog that creates or edits a single language. The form is schema-validated through `useStructureFormValidation`. It picks the create or edit schema depending on whether a `language` prop was passed. The form resets each time the dialog opens, and the dialog emits the saved fields to its parent. The parent owns open state and the actual save.
- `src/modules/locales/composables/refused-save.ts` — Classifies what a dictionary save that did not come back cleanly may have left behind. After a failed write, the stored word is read a second time, and these helpers decide whether that re-read is needed and what it says. The dictionary board and the entries page share them.
- `src/modules/locales/composables/use-cell-saves.ts` — A Vue composable that serializes saves per cell: only one write per cell id is in flight at a time. A save requested while one is running is queued and re-run afterwards, reading the cell's current content then. It is shared by the dictionary board and the entries page, which both save a text field on blur or Enter.
- `src/modules/locales/composables/use-dictionary-aggregation.ts` — Vue composable that owns the dictionary board's read model. It merges four sources (stored entries, the API's deployed baseline, this build's bundled baseline, and page-local pending keys) into per-cell lookups. The board and the cell editor read through it instead of touching the sources, so "what is this cell" has one answer.
- `src/modules/locales/composables/use-dictionary-cell-editor.ts` — A Vue composable that owns per-cell writes on the locales dictionary board. It keeps a local draft per cell so a blur can distinguish "changed" from "clicked through". It also provides the save/clear/enter handlers that call the locales store, and the transient saved-mark and error state each cell shows for its own last write.
- `src/modules/locales/dictionaries.ts` — Pure, side-effect-free conversions between the two shapes a translation dictionary travels in. The API stores flat rows with dotted keys (e.g. `products.list.title`), while vue-i18n consumes nested dictionaries. This file converts in both directions and holds the only real logic in the locales module, so it can be unit-tested without a browser.
- `src/modules/locales/domain/enums.ts` — Exposes the runtime enum constants that the locales module's templates branch on. It re-exports them one at a time from the generated API, because a `.vue` file cannot import `@api` directly. The enum describes translation provenance: it is stamped onto a save, not read back from one.
- `src/modules/locales/domain/index.ts` — Public entry point (barrel) for the locales module's domain layer. It re-exports the pure translation-draft rules from `./translation-drafts`. Its module doc says this layer is lint-guaranteed to be free of Vue, Pinia, axios and every tier. It points to `docs/understand/domain-layer.md` for more.
- `src/modules/locales/domain/translation-drafts.ts` — Pure functions that connect the entity-translations editor's in-memory drafts to the API. They build the merge-PATCH body for a save. After a save lands, they work out which drafts to show, so text typed while the request was in flight isn't lost.
- `src/modules/locales/index.ts` — Public barrel for the `locales` module. It lists everything a sibling module may import from `locales`, so other modules depend on this entry point and not on its internal files. Unused exports are allowed on purpose, because a missing export would push the next author to copy the logic.
- `src/modules/locales/module.ts` — Module manifest for the `locales` domain (the translation admin surface). It declares the module's routes, navigation entry, dev-only help blocks, lazy response schemas, and locale loaders, using the `AppModule` shape that the kernel registry reads. It is the author side of the dynamic translation tier: the screens a translator edits through. It also supplies the two API calls that the consumer side (`src/infrastructure/locale-overrides.ts`) uses.
- `src/modules/locales/response-schemas.ts` — Declares the response-schema rows for the `locales` backend module. These rows are every operation that the generated route table (built from `openapi.yaml`'s `x-module` stamps) attributes to `locales`. They let the HTTP layer validate response envelopes for this module's endpoints.
- `src/modules/locales/routes.ts` — Route table for the locales module: a plain array of `RouteRecordRaw` entries, each lazy-loading its view. The module registry splices it into the app router. It covers locale management screens and the generic entity-translations screen.
- `src/modules/locales/schemas.ts` — Zod validation schemas for the locale admin's forms (language form and entry form). Error messages are thunks (`error: () => translate(...)`), so they are translated at parse time instead of being fixed to the locale active when the schema was created. This matters on this screen because visitors change the app language here.
- `src/modules/locales/store.ts` — Pinia store (`useLocalesStore`, id `'locales'`) for the translation admin surface. It has two halves: **languages**, which are read from the manifest or one at a time and written through explicit wrappers that fold the API's answer into the local list, and **one language's entries**, a paginated CRUD resource built on the toolkit's `useStructureCrudApi`. It deliberately never touches the running app's i18n dictionaries.
- `src/modules/locales/views/EntityTranslations.vue` — The generic translation screen for any `translatables`-registered entity. It reads and patches `/translations/{entityType}/{id}`. It shows one editable tab per non-default language, with the entity's own (default-language) text read-only beside each field and a flag on rows that are out of date. Entry requires `translations.read` (the route's `meta.can`). Saving requires `translations.update`.
- `src/modules/locales/views/LocaleEntries.vue` — Route view for `/locales/:tag`. It shows one language's translation entries as a paginated, searchable table with inline cell editing. It also provides add-entry and import dialogs, and a link to the audit history. Every successful write also refreshes the running app's own dictionary for that language, so an admin sees their edit take effect without a reload.
- `src/modules/locales/views/LocalesDictionary.vue` — Route view for the locales "dictionary board". It is a grid with one row per translation key and one column per language, and each cell is an editable field. The page owns filtering, client-side paging and the "add key" flow. The read model and per-cell writes live in two composables. The component is named `LocalesDictionaryPage` through a separate `<script>` block, because `<script setup>` cannot declare a name.
- `src/modules/locales/views/LocalesList.vue` — Route view for the languages board: a CRUD screen over the merged language manifest. It lists every `Language` the deployment offers (both `static` and dynamic tiers), writes through the locales store's explicit language wrappers, and opens the shared create/edit dialog. `static`-only rows are shown read-only, with no action buttons. `active` never hides a row here. It only controls whether visitors can select the language.

---
[[boilerplate-vue-frontend_INDEX|← boilerplate-vue-frontend index]]
