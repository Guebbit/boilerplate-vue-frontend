---
source: src/modules/notes/views/NotesList.vue
source_sha256: 6fdcbbf5eb4d6704114e23935e6753e2edf198e822dab7c713d7792a0f895faf
context_sha256: f82e7a33c002885ea04de6fd62dd815290b274f631240311c28e230a5578150b
generated_at: 2026-12-14T08:26:22.118546+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/notes/views/NotesList.vue

## Purpose
The notes list screen (component name `NotesListPage`). It connects the notes store's paginated search to a filter form (text, status, page size) and a server-sorted `DataTable`. Filters, page and sort are kept in the URL so a view can be linked. Row actions follow each row's `actions` flags. Only Create, which has no row, asks `session.can('create', 'Note')`.

## Key elements
- **Dual script blocks**: a plain `<script>` block exports the component `name` (for devtools and `<KeepAlive>`), and `<script setup>` holds the logic.
- **`statusOptions`**: computed, localized status options. The "any" option has the value `null`, not `undefined`, because Vuetify treats an `undefined` item value as "use the title".
- **`statusChoice`**: built with `useAnyFilterChoice`. It maps the select's `null` to "no `status` filter" in `filters`.
- **`statusColor`**: maps each status (`draft`, `published`, `archived`) to a chip theme color.
- **`tableHeaders`**: computed, localized columns (title, status, owner, publication, created at, actions). `actions` is marked `synthetic` because it reads no row field.
- **`publicationText(note)`**: uses `publicationOf(note)` to render the publication state and first-published date through `note-publication.*` translations.
- **`syncUrl`**: from `useListUrlState`. Syncs `text`, `status`, `sort`, page and page size with the URL.
- **`search` / `searchError`**: from `watchNotesSearch`. A failed request shows a toast via `notifyErrorMessages`. `searchError` switches the table's empty text between "load failed" and "no data".
- **`handleSearch` / `handleReset`**: from `useListSearch`. Both restart from page 1 and call `syncUrl` afterward.
- **`sortableKeys` / `sortBy`**: `sortFieldsOf(NoteSortItem)` limits sorting to the columns the API supports. `useServerSort` writes `filters.sort` and re-runs `handleSearch`.
- **`rowActionError`, `runConfirmed`, `handleDelete(note)`**: the delete flow is confirm, then `deleteNote(note.id)`, then a success toast. Failures show in an `InlineErrorAlert` above the table via `useBlockingError`.
- **Template**: a filter form with a Create button, the error alert, and a `DataTable` with custom slots for status chip, publication, created date and actions.
  - The actions slot has View, Edit (`item.actions.update`) and Delete (`item.actions.delete`) buttons.
  - Delete is disabled while `loading`.
  - Each button has a named `aria-label`.
  - Links use `routerLinkI18n` (`NoteCreate`, `NoteTarget`, `NoteEdit`).
- `rowActionSize`: from `useTouchFriendlySize`. Row buttons are `small` on desktop and larger below the `sm` breakpoint.

## Relationships
- **`src/modules/notes/store.ts`** (`useNoteStore`): the source of `watchNotesSearch`, `deleteNote`, and the reactive `filters`, `pageItemList`, `pageCurrent`, `pageSize`, `pageTotal` and `loading`.
- **`src/modules/notes/enums.ts`**: `NoteStatus` supplies the status options, chip colors and the URL `status` param values. `NoteSortItem` defines the sortable columns.
- **`src/modules/notes/domain/index.ts`** and **`src/modules/notes/domain/publication.ts`**: `publicationOf` is imported from the domain index and drives the publication column text.
- **`src/modules/notes/tests/notes-list-view.spec.ts`**: the spec for this view. The template exposes `data-test` hooks such as `filter-text`, `filter-status`, `note-create`, `note-status`, `note-publication`, `row-view`, `row-edit`, `row-delete` and `notes-list-row-action-error`.

## Notes
- The server does the sorting. A header click re-searches from page 1 rather than reordering the current page, and non-API columns are inert.
- Delete's confirmation dialog closes before the request answers. That is why its errors appear in one alert above the table rather than in the dialog.
- Search failures are toasts (ambient), while row-action failures are blocking inline alerts.
