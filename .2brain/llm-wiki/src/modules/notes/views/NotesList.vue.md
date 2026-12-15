---
source: src/modules/notes/views/NotesList.vue
source_sha256: 6fdcbbf5eb4d6704114e23935e6753e2edf198e822dab7c713d7792a0f895faf
context_sha256: f82e7a33c002885ea04de6fd62dd815290b274f631240311c28e230a5578150b
generated_at: 2026-12-14T11:02:03.499694+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/notes/views/NotesList.vue

## Purpose
The notes list screen (`NotesListPage`). It wires the notes store's paginated search to a filter form (text, status, page size) and a server-sorted `DataTable`. Filters, page and sort live in the URL so a view can be linked. Edit and Delete follow each row's `actions`. Only Create, which has no row, asks `session.can('create', 'Note')`.

## Key elements
- **Named component block**: a plain `<script>` sets `name: 'NotesListPage'`, because `<script setup>` cannot declare a name.
- **`statusOptions`**: computed, localized options for the status filter. The "any" row has value `null` (not `undefined`), because Vuetify reads `undefined` as "use the title".
- **`statusChoice`**: built with `useAnyFilterChoice`. It maps `filters.status` to and from the select's model.
- **`statusColor`**: maps each `NoteStatus` to a chip colour (draft → warning, published → success, archived → secondary).
- **`tableHeaders`**: computed columns: title, status, owner (`userId`), publication (`publishedAt`), created at, and a `synthetic` actions column.
- **`publicationText(note)`**: calls `publicationOf(note)` and formats `note-publication.<state>` with `firstPublishedAt`.
- **`useListUrlState`**: syncs filters, page and page size to the URL. Its params are `text`, `status` (limited to `NoteStatus` values) and `sort`. It exposes `syncUrl`.
- **`watchNotesSearch`**: store action returning `search` and `error`. Failures show as a toast via `notifyErrorMessages`. `searchError` switches the empty-table text between "load failed" and "no data".
- **`useListSearch`**: provides `handleSearch` and `handleReset`. Both restart from page 1 and call `syncUrl`.
- **`sortableKeys`**: from `sortFieldsOf(NoteSortItem)`. Only the columns the API can order by are sortable.
- **`useServerSort`**: keeps the sort state in `filters.sort`, so it travels in the URL and the request. Applying a sort calls `handleSearch`.
- **`useBlockingError` and `useRowActions`**: give `rowActionError` and `runConfirmed`.
- **`handleDelete(note)`**: runs confirm, then `deleteNote(note.id)`, then a success toast. A failure goes into `rowActionError`, which an `InlineErrorAlert` shows above the table.
- **Template**:
  - A filter form with a Create button.
  - `DataTable` slots for status chip, publication, created date and actions.
  - Per-row View, Edit and Delete buttons. Their `aria-label`s include the note title, and the sizes come from `useTouchFriendlySize`. Delete is disabled while `loading` is true.
  - `data-test` attributes for tests.

## Relationships
- **`src/modules/notes/store.ts`**: `useNoteStore` supplies `watchNotesSearch`, `deleteNote`, and the reactive `filters`, `pageItemList`, `pageCurrent`, `pageSize`, `pageTotal` and `loading`.
- **`src/modules/notes/enums.ts`**: `NoteStatus` supplies the filter options, colours and URL-param whitelist. `NoteSortItem` supplies the sortable columns.
- **`src/modules/notes/domain/index.ts` and `src/modules/notes/domain/publication.ts`**: `publicationOf` is imported from the domain index and drives the publication column text. Its logic lives in `publication.ts`.
- **`src/modules/notes/tests/notes-list-view.spec.ts`**: the view's spec, which exercises this component.
- **Shared UI and infrastructure**: uses the session store, i18n router links (`NoteCreate`, `NoteTarget`, `NoteEdit`), the notifications store from `@guebbit/vue-toolkit`, and the shared list composables and molecules.

## Notes
- The server does the sorting. A header click writes `sort` into the URL state and re-searches from page 1.
- The status select calls `handleSearch` on change. The text field applies on form submit.
- Row action visibility comes from each row's `actions.update` and `actions.delete`. View is always shown.
- A failed search is a toast, because a stale list is not a blocked workflow. A failed delete is an inline alert.
