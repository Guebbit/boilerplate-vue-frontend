---
tags:
  - 2brain
  - 2brain/module
  - project/target-repo
type: module
module: src/modules/locales/
files: 44
updated: 2026-12-14T12:54:30.832288+00:00
---

# src/modules/locales/

## Purpose

The `locales` module is the translation admin area of the app. It lets translators manage languages, edit one language's entries (app, dotted key, value), and import entries from nested JSON. It also provides a generic entity-translations screen, and a dictionary board that merges several translation sources into one view. It is the author side of the dynamic translation tier: the screens a translator edits through. It also supplies the two API reads that the locale-overrides infrastructure uses.

## Key parts

- **Module wiring** (`module.ts`, `index.ts`, `routes.ts`, `response-schemas.ts`)
  - `module.ts` is the `AppModule` manifest read by the kernel registry. It declares routes, a nav entry, the response-schema loader, bundled locale loaders and the `localeOverrides` API calls.
  - `routes.ts` is a plain `RouteRecordRaw` array whose views are lazy-loaded.
  - `response-schemas.ts` declares the response-schema rows for the module's operations, so the HTTP layer can validate their envelopes.
  - `index.ts` is the public barrel. Sibling modules import only from it.
- **State** (`store.ts`): `useLocalesStore` is a Pinia store with two halves. One half handles languages (manifest and single-language reads, plus write wrappers that fold each answer into the local list). The other half handles one language's entries, a paginated CRUD resource built on `useStructureCrudApi` from `@guebbit/vue-toolkit`.
- **Dictionary conversion** (`dictionaries.ts`): pure functions that convert between the API's flat dotted-key rows and the nested dictionaries vue-i18n uses (`flattenDictionary`, `findDuplicateKey`, `expandEntries`). It holds the module's only real logic and can be unit-tested without a browser.
- **Composables** (`composables/`)
  - `use-dictionary-aggregation` is the dictionary board's read model. It merges stored entries, the API's deployed baseline, this build's bundled baseline and page-local pending keys.
  - `use-dictionary-cell-editor` handles per-cell writes on the board: local drafts, save/clear/enter handlers, and the saved-mark and inline error state.
  - `use-cell-saves` allows only one write in flight per cell id. Later saves are queued and re-run afterwards, and both the board and the entries page share it.
- **Dialogs** (`components/`)
  - `EntryFormDialog` adds a single entry.
  - `LanguageFormDialog` creates or edits a language.
  - `EntriesImportDialog` previews parsed JSON and emits flattened rows.
  - The dialogs only emit. The parent owns the actual write.
- **Forms** (`schemas.ts`): Zod schemas for the language and entry forms. Their error messages are thunks, so they are translated at parse time, which matters because the language changes on this screen.
- **Domain layer** (`domain/`): pure rules with no Vue, Pinia or axios. `translation-drafts.ts` builds the merge-patch body for the entity-translations editor (a blank field becomes `null` to clear it, and a removed tab deletes). `enums.ts` re-exports the generated API's translation-provenance enum, because `.vue` files cannot import `@api` directly.
- **Tests** (`tests/`)
  - Vitest specs cover the store, schemas, dictionaries, composables, dialogs, route access declarations (`routes.spec.ts`), the locale-overrides mapping, and the views' behaviour (URL state, load failures, leave guards, stale 412 saves, double-press delete guards).
  - `tests/e2e/` holds Cypress specs for accessibility, action failure paths, entity translations, role access and visual regression. They use shared sweep runners.

## How it connects

- **`src/infrastructure/`**: `src/infrastructure/locale-overrides.ts` consumes the `localeOverrides` source declared in `module.ts`. `tests/locale-overrides-source.spec.ts` is the only place that tests the real mapping.
- **`src/infrastructure/http/`**: `response-schemas.ts` lets the HTTP layer validate response envelopes. The store and tests go through the `orvalMutator` transport.
- **Kernel registry** (under `src/`): reads `module.ts` and splices `routes.ts` into the app router.
- **Other modules**: they import only through `index.ts`.
- **`src/modules/account/views/`**: it appears as a graph neighbour. The evidence here does not show how the two relate.
- **`scripts/` and the repository root**: `scripts/` and the root appear as dependencies. The e2e specs rely on shared runners and npm scripts (`npm run test:e2e:visual`), but the evidence doesn't say which files supply them.

## Where to start

- `dictionaries.ts`: the module's core logic, small and pure. It shows how flat API rows and nested i18n dictionaries relate.
- `module.ts`: shows everything the module contributes to the app, and from there leads to `routes.ts` and `store.ts`.

## Connected modules
```mermaid
flowchart LR
    m_src_modules_locales["src/modules/locales/"]
    m_scripts["scripts/<br/>27 files"]
    m_scripts_audit["scripts/audit/<br/>39 files"]
    m_scripts_e2e["scripts/e2e/<br/>33 files"]
    m_scripts_lighthouse["scripts/lighthouse/<br/>13 files"]
    m_src["src/<br/>28 files"]
    m_src_infrastructure["src/infrastructure/<br/>13 files"]
    m_src_infrastructure_http["src/infrastructure/http/<br/>19 files"]
    m_src_infrastructure_utils["src/infrastructure/utils/<br/>20 files"]
    m_src_modules_account_views["src/modules/account/views/<br/>14 files"]
    m_src_modules_locales --- m_scripts
    m_src_modules_locales --- m_scripts_audit
    m_src_modules_locales --- m_scripts_e2e
    m_src_modules_locales --- m_scripts_lighthouse
    m_src_modules_locales --- m_src
    m_src_modules_locales --- m_src_infrastructure
    m_src_modules_locales --- m_src_infrastructure_http
    m_src_modules_locales --- m_src_infrastructure_utils
    m_src_modules_locales --- m_src_modules_account_views
    style m_src_modules_locales stroke-width:3px
```

[[target-repo_ROOT|/ (repository root)]] · [[target-repo_scripts|scripts/]] · [[target-repo_scripts_audit|scripts/audit/]] · [[target-repo_scripts_e2e|scripts/e2e/]] · [[target-repo_scripts_lighthouse|scripts/lighthouse/]] · [[target-repo_src|src/]] · [[target-repo_src_infrastructure|src/infrastructure/]] · [[target-repo_src_infrastructure_http|src/infrastructure/http/]] · [[target-repo_src_infrastructure_utils|src/infrastructure/utils/]] · [[target-repo_src_modules_account_views|src/modules/account/views/]]

## Files
- `src/modules/locales/components/EntriesImportDialog.vue` — A dialog for importing translation entries from a nested JSON dictionary (the same shape as `src/locales/*.json`). The user pastes JSON or picks a file, chooses a destination app and a merge/replace mode, and sees a live preview of the parsed row count. On confirmed submit, the dialog emits flattened rows to the parent. It never writes anything itself.
- `src/modules/locales/components/EntryFormDialog.vue` — A dialog for adding a single locale entry (app, key, value). It holds a schema-validated form, resets its fields each time it opens, and emits the validated fields upward via `save`. It does no store access for saving and no error handling of its own. Only adding is supported: a stored entry's key is immutable and its value is edited inline in the table, so existing rows never come back through this dialog.
- `src/modules/locales/components/LanguageFormDialog.vue` — A single create-or-edit dialog for one language. When a `language` prop is passed it edits that language; otherwise it creates one. The form is schema-validated and emits the saved fields upward. It does no error handling of its own, and the parent owns the open state and the actual save.
- `src/modules/locales/composables/use-cell-saves.ts` — A Vue composable that serializes saves per cell: only one write per cell id is in flight at a time. A save requested while one is running is queued and re-run afterwards, reading the cell's current content then. It is shared by the dictionary board and the entries page, which both save a text field on blur or Enter.
- `src/modules/locales/composables/use-dictionary-aggregation.ts` — Vue composable that owns the dictionary board's read model. It merges four sources (stored entries, the API's deployed baseline, this build's bundled baseline, and page-local pending keys) into per-cell lookups. The board and the cell editor read through it instead of touching the sources, so "what is this cell" has one answer.
- `src/modules/locales/composables/use-dictionary-cell-editor.ts` — Composable that owns per-cell writes on the locales dictionary board. It keeps a local draft per cell (so a blur can tell "changed" from "clicked through"), provides the save/clear/enter handlers that call the locales store, and tracks the transient saved-mark and inline error state each cell shows for its own last write.
- `src/modules/locales/dictionaries.ts` — Pure, side-effect-free conversions between the two shapes a translation dictionary travels in. The API stores flat rows with dotted keys (e.g. `products.list.title`), while vue-i18n consumes nested dictionaries. This file converts in both directions and holds the only real logic in the locales module, so it can be unit-tested without a browser.
- `src/modules/locales/domain/enums.ts` — Exposes the runtime enum constants that the locales module's templates branch on. It re-exports them one at a time from the generated API, because a `.vue` file cannot import `@api` directly. The enum describes translation provenance: it is stamped onto a save, not read back from one.
- `src/modules/locales/domain/index.ts` — Barrel file for the locales module's domain layer. It re-exports the layer's public API from `./translation-drafts`. Its module doc states the layer holds pure rules, lint-guaranteed free of Vue, Pinia, axios and every tier.
- `src/modules/locales/domain/translation-drafts.ts` — Converts the entity-translations editor's in-memory drafts into the merge-patch body sent to the API when saving. It keeps the "blank means clear" and "removed tab means delete" rules in one place.
- `src/modules/locales/index.ts` — Public barrel for the `locales` module. It lists everything a sibling module may import from `locales`, so other modules depend on this entry point and not on its internal files. Unused exports are allowed on purpose, because a missing export would push the next author to copy the logic.
- `src/modules/locales/module.ts` — Module manifest for the `locales` domain (translation admin). It declares the module's routes, navigation entry, response-schema loader, bundled locale loaders, and the two API calls the locale-overrides infrastructure uses, all in the `AppModule` shape the kernel registry reads. It is the author side of the dynamic translation tier: the screens a translator edits through.
- `src/modules/locales/response-schemas.ts` — Declares the response-schema rows for the `locales` backend module. These rows are every operation that the generated route table (built from `openapi.yaml`'s `x-module` stamps) attributes to `locales`. They let the HTTP layer validate response envelopes for this module's endpoints.
- `src/modules/locales/routes.ts` — Route table for the locales module: a plain array of `RouteRecordRaw` entries, each lazy-loading its view. The module registry splices it into the app router. It covers locale management screens and the generic entity-translations screen.
- `src/modules/locales/schemas.ts` — Zod validation schemas for the locale admin's forms (language form and entry form). Error messages are thunks (`error: () => translate(...)`), so they are translated at parse time instead of being fixed to the locale active when the schema was created. This matters on this screen because visitors change the app language here.
- `src/modules/locales/store.ts` — Defines `useLocalesStore`, the Pinia store behind the translation admin surface. It has two halves in one `defineStore` setup function. The first is languages: the manifest and single-language reads, plus explicit write wrappers that fold each API answer into the local list. The second is one language's entries, a paginated CRUD resource built on `useStructureCrudApi` from `@guebbit/vue-toolkit`.
- `src/modules/locales/tests/confirm-once.spec.ts` — A Vitest spec verifying that the locale admin delete buttons guard against double presses. When a delete button is clicked twice before the first confirmation resolves, the confirmation dialog must be shown only once and the deletion must run only once. It covers both the languages list and the entries list.
- `src/modules/locales/tests/dictionaries.spec.ts` — Vitest unit tests for the pure conversion helpers in `src/modules/locales/dictionaries.ts`: `flattenDictionary`, `findDuplicateKey`, and `expandEntries`. They run directly against plain fixtures, with no store or transport. This is where the edge cases of the module's logic are covered.
- `src/modules/locales/tests/e2e/a11y.cy.ts` — Cypress e2e spec that declares the locales module's accessibility sweep. It lists the module's routes (and one dialog state) and hands them to the shared `sweepA11y` runner, which visits each and asserts against axe. The file contains no assertions itself.
- `src/modules/locales/tests/e2e/actions.cy.ts` — Cypress e2e spec covering the failure paths of the languages (locales) page. It feeds two scenarios into the shared `actionTable` runner. In each, a server fault on the request must leave the UI in place (form or row), show an error alert, and let a retry succeed.
- `src/modules/locales/tests/e2e/entity-translations-core.cy.ts` — Cypress end-to-end test suite for the generic entity-translation admin screen, exercised on a `note` (the one translatable subject available in every tier). It checks that an editor's translation change appears on the note's own page, that a stale translation is flagged, and that swiping inside a field on a touch screen does not switch the language tab.
- `src/modules/locales/tests/e2e/locales.visual.cy.ts` — Declares the locales module's visual-regression screens for the shared `sweepVisual` runner, which visits each screen and diffs a screenshot against its stored baseline. It is not part of `npm run complete`. Run it with `npm run test:e2e:visual`. Re-record baselines with `npm run test:e2e:visual:update`, and only after looking at the diff image.
- `src/modules/locales/tests/e2e/roles.cy.ts` — Cypress e2e spec that checks who may open the language (locales) pages. For each persona, the browser's behavior must agree with that persona's own permission rules. It is co-located with the locales module so deleting the module also deletes its sweep. This file holds only the case list. The sweep logic lives in the helper.
- `src/modules/locales/tests/entity-translations-leave-guard.spec.ts` — A Vitest spec checking that the `isDirty` ref the translations screen (`EntityTranslations.vue`) passes to `useLeaveGuard` follows the draft state. It should read clean after load, dirty after a field edit, an added tab, or a saved tab marked for removal, and clean again once values match what the server holds.
- `src/modules/locales/tests/entity-translations-stale.spec.ts` — A Vitest spec for the `EntityTranslations` screen. It checks the stale-save path. When saving translations returns HTTP 412 (the entity was edited after the screen loaded), the screen shows the conflict in place and offers a "reload latest" action. Reloading must re-read the rows and must not resend the save.
- `src/modules/locales/tests/entries-import-dialog.spec.ts` — Vitest spec for `EntriesImportDialog.vue`. It checks the dialog's confirmation gate: a form submit must not emit `import` until the user accepts a confirmation prompt, and invalid input must show an error instead of emitting. The gate lives in the component's own script, so Vuetify's `v-dialog` is stubbed to render its content regardless of open state.
- `src/modules/locales/tests/form-dialogs.spec.ts` — Unit tests for the two locale form dialogs, `EntryFormDialog` and `LanguageFormDialog`, in cases where the parent component owns the write. They check that the submit button is disabled while the parent is saving, so a second click or Enter can't send the write twice. They also check that a server refusal naming a field is shown on that field through the dialog's exposed `applyServerErrors`.
- `src/modules/locales/tests/languages-list-actions.spec.ts` — Vitest component spec for the languages board (`LocalesList.vue`). It verifies that each row control is rendered exactly when the server's `actions` flag for it is true, that activate/deactivate is a separate call from delete, and that load-failure and edit-conflict states behave as expected.
- `src/modules/locales/tests/locale-entries-history.spec.ts` — Unit test for the "History" link on a language's entries page (`LocaleEntries.vue`). The link points to the audit log filtered on that language's tag, and it should appear only for a caller who holds the `read:AuditLog` ability.
- `src/modules/locales/tests/locale-entries-url.spec.ts` — A Vitest unit test that checks the locale entries screen (`LocaleEntries.vue`) reads its filter and page state from the URL. A link that names an app, a text filter and a page should open the list there, and the first data read should request exactly those values.
- `src/modules/locales/tests/locale-entries-view.spec.ts` — Vitest component spec for the `LocaleEntries` screen. It covers two areas: how the screen behaves when a read fails (a load-failed panel with Retry versus "no entries yet", and keeping existing rows when a later read fails), and the inline value saves (one write per row at a time, drafts kept only while they differ from the stored value, and no leftover drafts after a delete or a replace import).
- `src/modules/locales/tests/locale-overrides-source.spec.ts` — Vitest spec that verifies the `localeOverrides` source declared by the `locales` module. This is the real mapping that `src/infrastructure/locale-overrides.ts` consumes. It checks that the two reads forward the boot timeout, name the app, and unwrap the dictionary from `messages`. The consumer's own specs use a fake with the same mapping, so this file is the only place the real mapping is tested.
- `src/modules/locales/tests/locales-dictionary-view.spec.ts` — Vitest component tests for the `LocalesDictionary` board. They cover two behaviors: the failed-load state (the board reports the failure and offers Retry, rather than saying "no language is registered") and the leave guard (unsaved-text tracking and commit-on-leave).
- `src/modules/locales/tests/routes.spec.ts` — A Vitest spec that pins the `meta.access` and `meta.can` permission declarations on every route in the locales module. It reads the module's raw route records directly, so it needs neither the locale prefix, a resolved router, nor the rest of the app. A route that silently loses `meta.access` would look the same as a public one, so the expected values are written out explicitly instead of derived. The router spec proves enforcement is *attached*. This spec proves the declarations are *there*.
- `src/modules/locales/tests/schemas.spec.ts` — Vitest spec for the three Zod schemas in `src/modules/locales/schemas.ts`, which back the locale admin screen. Beyond happy-path parsing, it pins down two things: the BCP 47 tag pattern's case rules, and that every validation message is a thunk, so it resolves in the locale active at parse time rather than at import time. The second matters because this is the screen where the language changes.
- `src/modules/locales/tests/store.spec.ts` — Vitest spec for `useLocalesStore`, imported from the locales module's `store.ts` (the sibling file one directory up). It mocks the HTTP transport `orvalMutator` and asserts on the `METHOD path` calls the store makes, using canned responses. It pins these behaviours:
- `src/modules/locales/tests/translation-drafts.spec.ts` — Vitest spec for `toUpdateEntityTranslationsBody`, which builds the save body for the entity-translations editor. It pins down the rule that a blank field clears the stored value (sent as `null`) rather than being dropped from the body.
- `src/modules/locales/tests/use-cell-saves.spec.ts` — Vitest spec for the `useCellSaves` composable. It checks the "one write per cell at a time" rule: while a write for a cell id is in flight, further saves for that id are queued rather than sent, and what happens after the write settles. A deferred promise stands in for the in-flight request.
- `src/modules/locales/tests/use-dictionary-aggregation.spec.ts` — Vitest unit tests for the `useDictionaryAggregation` composable. Rather than mocking the transport, they fake `useLocalesStore` (its three fetches resolve with per-test variables). This is because `fetchBundledDictionary` uses `import.meta.glob`, not `orvalMutator`, so faking the store is the boundary that avoids mocking two unrelated loaders.
- `src/modules/locales/tests/use-dictionary-cell-editor.spec.ts` — Vitest spec for the `useDictionaryCellEditor` composable, which handles per-cell writes on the dictionary board. The store, dialog, notifications, i18n and blocking-error helper are faked at the module boundary, so the tests assert which of create / edit / remove a given cell state chooses and what state it leaves behind. The blur rules are the focus: three outcomes decided by comparing the draft with the stored value, with remove deliberately unreachable from a blur.
- `src/modules/locales/views/EntityTranslations.vue` — The generic translation screen for any `translatables`-registered entity (e.g. a note or a shop product). It reads and writes `/translations/{entityType}/{id}`, showing one tab per language (excluding the default). Each tab edits the entity's translated fields, with the entity's own default-language text shown read-only beside them, and out-of-date rows are flagged. Entry requires `translations.read` (the route's `meta.can`). Saving requires `translations.update`.
- `src/modules/locales/views/LocaleEntries.vue` — Route view for `/locales/:tag`. It shows one language's translation entries in a paginated, searchable table with inline value editing. It also lets users add entries and import them. After each successful write it refreshes the running app's own dictionary for that language, so an edit shows up without a reload.
- `src/modules/locales/views/LocalesDictionary.vue` — Route view (component name `LocalesDictionaryPage`) that renders the dictionary board. Every translation key runs down the side, every language across the top, with one editable cell per pair. It owns only filtering, client-side paging and the "add key" flow. The three-source read model and per-cell writes are delegated to composables.
- `src/modules/locales/views/LocalesList.vue` — Route view for the languages board: a CRUD screen over the merged language manifest. It lists `Language` rows from both tiers, writes through the locales store's language wrappers, and opens the shared create/edit dialog. `static`-only languages (deployed files with no dynamic record) are shown with their facts but no action buttons. `active` never hides a row here; it only controls whether visitors can select the language.

---
[[target-repo_INDEX|← target-repo index]]
