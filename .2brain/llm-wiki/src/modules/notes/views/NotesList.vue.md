---
source: src/modules/notes/views/NotesList.vue
source_sha256: e298a3d35e0f5a97321411469629453c1e2378f49e632f2d612f6caa33e348d2
context_sha256: f82e7a33c002885ea04de6fd62dd815290b274f631240311c28e230a5578150b
generated_at: 2026-12-29T05:12:11.921230+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/notes/views/NotesList.vue

## Purpose
The notes list screen (component name `NotesListPage`). It wires the notes store's paginated search to a filter form (text, status, page size) and a `DataTable`. Filters, page and sort live in the URL, so a filtered view can be linked. Sorting is done by the server.

## Key elements
- **Dual script blocks**: a plain `<script>` sets `name: 'NotesListPage'`, and `<script setup>` holds the logic.
- **`useNoteStore()`**: `watchNotesSearch` and `deleteNote` are the actions. `filters`, `pageItemList`, `isPlaceholder`, `pageCurrent`, `pageSize`, `pageTotal`, `totalItems` and `loading` are the state, taken through `storeToRefs`.
- **`statusOptions`**: a computed list with an "any" row whose value is `null`, then one row per `NoteStatus`. The `null` is deliberate, because Vuetify reads an `undefined` value as "use the title".
- **`statusChoice`**: built with `useAnyFilterChoice`. It maps the "any" row to no `status` filter in the store.
- **`statusColor`**: maps each status to a chip colour (draft `warning`, published `success`, archived `secondary`).
- **`tableHeaders`**: localized columns for title, status, publishedAt, createdAt and a synthetic `actions` column.
- **`publicationText(note)`**: calls `publicationOf(note)` and translates `note-publication.<state>` with the formatted `firstPublishedAt`.
- **`useListUrlState`**: syncs `text`, `status` and `sort`, plus page and page size, to the URL. It returns `syncUrl`.
- **`watchNotesSearch({ staleTime: 0, onError })`**: returns `search`, `refetch` and `error`. Failures show as toasts through `notifyErrorMessages`.
- **`watch(locale, refetch)`**: re-runs the search when the language changes.
- **`useListSearch`**: provides `handleSearch` and `handleReset`. Both restart from page 1 and call `syncUrl`.
- **`sortableKeys` / `useServerSort`**: `sortFieldsOf(NoteSortItem)` lists the columns the API can order by. `useServerSort` stores `sortBy` in `filters.sort` and re-searches.
- **`useBlockingError` / `useRowActions`**: `runConfirmed` runs confirm, delete, then toast. A failure is shown in an `InlineErrorAlert` above the table.
- **`handleDelete(note)`**: confirms with the note title, calls `deleteNote(note.id)`, then shows a success message.
- **Template**:
  - A filter form with a text field, the status select (which searches on change), `PageSizeSelect` and `ListSearchActions`.
  - A Create button, shown only when `session.can('create', 'Note')` is true. It links to the `NoteCreate` route.
  - A `DataTable` with slots for the status chip, the publication text, the created date and the row actions.
  - Row actions: View (links to `NoteTarget`) and Edit, which is shown only if `item.actions.update` is set and links to `NoteEdit`. The visible template also starts a delete action beyond that point.

## Relationships
- `../store` (`src/modules/notes/store.ts`): the source of the search, the delete action and all list state and filters.
- `../enums.ts`: `NoteStatus` supplies the filter options, chip colours and URL param values. `NoteSortItem` supplies the sortable columns.
- `../domain` (`index.ts`, `publication.ts`): `publicationOf` gives the publication state and first-published date shown in the publication column.
- `src/modules/notes/tests/notes-list-view.spec.ts`: the spec for this view. The `data-test` attributes in the template (`filter-text`, `filter-status`, `note-create`, `note-status`, `note-publication`, `row-view`, `row-edit`, `notes-list-row-action-error`) are the hooks it can target.
- Shared infrastructure it imports: the session store, the `ui` composables and molecules, `DataTable`, i18n router links and the formatters.

## Notes
- Edit and Delete follow each row's `actions`. Only Create, which has no row, asks `session.can`.
- `staleTime: 0` means a cached answer is never reused, because staff act on these rows.
- The locale watcher uses `refetch`, not `search`. `search` would send words that were typed but not submitted.
- When the search fails, the table's empty text becomes the "load failed" message and `total` is `undefined`. If the last results are only a placeholder, the rows are cleared. A failed refresh keeps its rows.
- Row-action buttons use `useTouchFriendlySize` so touch targets are bigger on small screens.
