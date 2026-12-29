---
source: src/modules/notes/views/NotesList.vue
source_sha256: 7a8c744d906002c3b33bb39de9591cc7a0498c9b1a632a39729c833720afdef2
context_sha256: f82e7a33c002885ea04de6fd62dd815290b274f631240311c28e230a5578150b
generated_at: 2026-12-29T06:07:03.020786+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/notes/views/NotesList.vue

## Purpose
The notes list screen (component name `NotesListPage`). It connects the notes store's paginated search to a filter form and a `DataTable`. Filters, page and sort are kept in the URL, so a view can be linked. Row actions follow each row's `actions` permissions. Only the Create button has no row, so it asks `session.can('create', 'Note')`.

## Key elements
- **Two script blocks**: a plain `<script>` sets `name: 'NotesListPage'`, because `<script setup>` can't declare a name. `<script setup lang="ts">` holds the logic.
- **`statusOptions`**: computed, localized status filter options. The "any" option has value `null`, not `undefined`, because Vuetify would read `undefined` as "use the title".
- **`statusChoice`** (`useAnyFilterChoice`): maps the `null` "any" choice onto `filters.status`, with no status filter in the store.
- **`statusColor`**: maps each status to a chip color: draft → warning, published → success, archived → secondary.
- **`tableHeaders`**: computed headers for title, status, owner (`userId`), publication (`publishedAt`), createdAt and a synthetic `actions` column.
- **`publicationText(note)`**: calls `publicationOf(note)` and renders `note-publication.<state>` with the first-published date.
- **`useListUrlState`**: syncs `filters`, `pageCurrent` and `pageSize` with URL params `text`, `status` and `sort`. It exposes `syncUrl`.
- **`watchNotesSearch`**: returns `search`, `refetch` and `error`. It is called with `staleTime: 0` and an `onError` that shows toasts through `notifyErrorMessages`.
- **`watch(locale, refetch)`**: re-runs the search on locale change. It uses `refetch` rather than `search`, so words typed but not submitted aren't sent.
- **`useListSearch`**: provides `handleSearch` and `handleReset`. Both restart from page 1 and call `syncUrl`.
- **`sortableKeys` / `useServerSort`**: `sortFieldsOf(NoteSortItem)` lists the sortable columns, and `sortBy` writes `filters.sort` and re-searches. Other headers stay inert.
- **`useBlockingError` + `useRowActions`**: `runConfirmed` runs confirm → `deleteNote` → success toast. Failures show in the `InlineErrorAlert` above the table.
- **`handleDelete(note)`**: confirms with the note title, then deletes.
- **Template**:
  - A filter form with a text field, a status select (which searches on change) and `PageSizeSelect`.
  - `ListSearchActions` with a Create button linking to the `NoteCreate` route.
  - `DataTable` with slots for status chip, publication text, formatted createdAt and per-row actions.
  - Row buttons: View (always, route `NoteTarget`) and Edit (shown when `item.actions.update`, route `NoteEdit`). The shown part of the file ends in the middle of the Edit button, so later actions aren't described here.

## Relationships
- `src/modules/notes/store.ts`: `useNoteStore` supplies the filters, page items, `isPlaceholder`, pagination counters and `loading` through `storeToRefs`. It also supplies the `watchNotesSearch` and `deleteNote` actions.
- `src/modules/notes/enums.ts`: `NoteStatus` drives the filter options, the chip colors and the URL param validation. `NoteSortItem` defines the sortable columns.
- `src/modules/notes/domain/index.ts` (and `src/modules/notes/domain/publication.ts`): `publicationOf` is imported from `../domain` and yields the `state` and `firstPublishedAt` used in `publicationText`. I haven't confirmed that `index.ts` re-exports from `publication.ts`.
- `src/modules/notes/tests/notes-list-view.spec.ts`: the test for this view. The `data-test` attributes (`filter-text`, `filter-status`, `note-create`, `note-status`, `note-publication`, `row-view`, `row-edit`, `notes-list-row-action-error`) are the hooks it can target.

## Notes
- When a search fails, the table shows `generic.load-failed` and `total` is `undefined`. If `isPlaceholder` is also true, the items are replaced with `[]`. A failed refresh keeps its rows.
- Error reporting is split. Search failures are toasts (ambient). Delete failures use an inline blocking alert.
- The server does the sorting, and a header click re-searches from page 1.
- Row-action buttons use `useTouchFriendlySize()`, which gives a larger size on small screens for touch targets.
