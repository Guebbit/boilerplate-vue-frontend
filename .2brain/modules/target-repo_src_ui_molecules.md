---
tags:
  - 2brain
  - 2brain/module
  - project/target-repo
type: module
module: src/ui/molecules/
files: 20
updated: 2026-12-15T05:47:30.452198+00:00
---

# src/ui/molecules/

## Purpose

`src/ui/molecules/` holds small, shared Vue components that sit between bare Vuetify controls and full views. Each one fixes a repeated UI pattern in one place: list chrome (pagination, sorting, empty states), detail-page fields, images, legal placeholders, and accessible feedback. Views therefore look and behave the same across the app.

## Key parts

- **List and table helpers**
  - `ListPagination.vue` wraps `v-pagination`. It renders nothing for a single page, names the pager for assistive tech, and keeps focus when the pager disappears.
  - `PageSizeSelect.vue` is a `v-select` that binds to a search composable's `pageSize`. Its default row-count options live in `page-size-options.ts`, because `<script setup>` can't carry a runtime named export.
  - `SortSelect.vue` is the "Sort by" picker for card lists. Table lists sort from their column headers instead.
  - `ListSearchActions.vue` is the Search/Reset button row that ends admin filter forms. It submits the enclosing `<form>`, so the form's own `@submit.prevent` is the only place a search starts.
  - `ListEmptyState.vue` is the shared empty state, with an `#actions` slot.
  - `TableLoadingBar.vue` goes in a `v-data-table`'s `#loader` slot. It gives the progress bar an `aria-label`, which Vuetify's built-in bar lacks.
  - `RowDeletedChip.vue` is the "Deleted" chip for soft-deletable rows. The parent decides when to show it.
  - `BrowserStorageRow.vue` is the shared row for the privacy page's cookies-and-storage table.
- **Detail and display**
  - `DefinitionRow.vue` is a dense, underlined `<dl>` row for panels listing many facts.
  - `ItemDetailField.vue` is a read-only label/value pair with an accent-coloured icon tile. It follows the page's `--detail-accent`.
  - `PageHeader.vue` is the page hero. Views whose title isn't just the translated `route.meta.title` render it themselves.
- **Images and forms**
  - `LazyImage.vue` replaces a bare `<img>`. It shows a blurred thumbnail, then the lazily loaded full image, then a placeholder icon. It resolves API paths against the API host and reserves the box up front so layout doesn't jump.
  - `FormImageUpload.vue` wraps `v-file-input`. It previews the chosen file or the record's existing image, and can show a parent-controlled progress bar.
- **Feedback and actions**
  - `InlineErrorAlert.vue` is an in-place `role="alert"` error. It pairs with `useBlockingError` and is used instead of a toast so screen readers announce it.
  - `CopyButton.vue` is an icon-only clipboard button that toasts success or failure.
  - `TourButton.vue` is a "?" button that adds `?tour=<id>` to the current route's query. It is hidden when tours are disabled.
- **Static and legal pages**
  - `LegalPlaceholder.vue` and `LegalChecklistItem.vue` render the red "legal text missing" box with lorem ipsum filler. They contain no real legal wording, and their text comes from props rather than locale keys.
  - `StaticPageLinks.vue` is the cross-link row at the bottom of prose pages. It uses `STATIC_PAGES` and skips routes not registered in the build.

## How it connects

The dependency graph lists no connections for this module. The file docs do mention some outside pieces:

- `TourButton` only changes the route query. The app shell's `AppTourHost` opens the tour.
- `InlineErrorAlert` pairs with the `useBlockingError` composable.
- `PageSizeSelect` binds to a search composable's `pageSize` ref.
- `StaticPageLinks` reads `STATIC_PAGES`, the same set the footer links to.
- Views and other modules fill `BrowserStorageRow`'s table.

## Where to start

- `ListSearchActions.vue` and `ListPagination.vue` show the module's pattern: thin, accessibility-minded wrappers that leave logic to the caller.
- `LazyImage.vue` is the most behaviour-heavy component, and most record views use it.

## Connected modules
_(none)_

## Files
- `src/ui/molecules/BrowserStorageRow.vue` — A Vue single-file component that renders one `<tr>` of the privacy page's cookies-and-storage table. The table's owner and each module that fills it use this same row component, so the cells stay consistent.
- `src/ui/molecules/CopyButton.vue` — A Vue single-file component that renders an icon-only button which copies a given text to the clipboard and toasts the outcome (success or failure). The copy icon is built into the button, so callers can't render one without a glyph.
- `src/ui/molecules/DefinitionRow.vue` — A Vue single-file component that renders one label/value row of a `<dl>`. It gives a dense, underlined row suited to a panel listing many facts at once. The module doc contrasts it with `ItemDetailField`, which is a bordered tile with an icon meant for a detail page.
- `src/ui/molecules/FormImageUpload.vue` — An image picker field for forms. It wraps Vuetify's `v-file-input`, shows a live preview of the chosen file (or the record's existing image on an edit form), and optionally shows an upload-progress bar controlled by the parent.
- `src/ui/molecules/InlineErrorAlert.vue` — A small Vue molecule that renders a blocked workflow's error as an inline alert. It uses `role="alert"` so assistive tech announces it as soon as it appears. This is why it renders in place rather than going through the toast queue, which a screen reader may have already moved past. It is meant to pair with `useBlockingError`. The file's doc comment points to `docs/understand/request-flow.md` for which failures belong here versus in a toast.
- `src/ui/molecules/ItemDetailField.vue` — A read-only atomic field that detail pages use to show one label/value pair. It sits beside an accent-coloured icon tile, and the tile follows the page accent (`--detail-accent`, set by the view).
- `src/ui/molecules/LazyImage.vue` — A Vue single-file component that renders one record's picture in three tiers: a blurred thumbnail first, the full image lazily on top of it, and a bundled placeholder icon when there is no usable image. It replaces a bare `<img>` so every caller gets the same four behaviors. It resolves API paths against the API host, shows a stand-in for missing images, loads below-the-fold images lazily, and reserves the box up front so the layout doesn't jump.
- `src/ui/molecules/LegalChecklistItem.vue` — Renders one line (`<li>`) of the red missing-text box's checklist. It shows a description of the legal text the operator must write, followed by Latin filler. It carries no legal wording itself. Its text is a constant passed in through props, not a locale key, because legal text never goes through the runtime dictionary (same convention as `LegalPlaceholder`).
- `src/ui/molecules/LegalPlaceholder.vue` — A placeholder shown on the Terms, Privacy and Legal notice pages (the Legal notice only while the operator is not set) until the operator supplies the real legal text. It renders a red error box saying the legal text is missing and describing what it must contain, followed by lorem ipsum filler. It deliberately contains no actual legal wording, so a template that is not yet a product cannot ship text someone might mistake for their own.
- `src/ui/molecules/ListEmptyState.vue` — A shared empty state for lists with no rows. It renders a title, a 64px secondary-coloured icon and an optional `#actions` slot. It owns the icon's styling, so individual lists don't repeat it.
- `src/ui/molecules/ListPagination.vue` — A thin wrapper around Vuetify's `v-pagination` for paged lists. It renders nothing when there is only one page, gives the pager an accessible name, and keeps keyboard and screen-reader focus from being lost when the pager disappears.
- `src/ui/molecules/ListSearchActions.vue` — The button row that closes every admin list's filter form. It renders a Search submit button and a Reset button, plus a default slot for page-specific additions after them, such as a spacer and a Create link, or an Export. It submits the enclosing `<form>` and does not emit a search event, so the form's own `@submit.prevent` remains the one place a search starts.
- `src/ui/molecules/PageHeader.vue` — The page hero component. A view whose title isn't simply the translated `route.meta.title` (a dynamic title, or richer markup) renders `PageHeader` itself at the top of its own body.
- `src/ui/molecules/PageSizeSelect.vue` — A reusable page-size picker for paginated lists. It wraps a Vuetify `v-select` over a small set of row counts and binds directly to a search composable's `pageSize` ref, so each list doesn't repeat the same markup.
- `src/ui/molecules/RowDeletedChip.vue` — A small "Deleted" chip that soft-deletable lists (products, users, orders) show on a row whose `deletedAt` is set. The parent decides when to render it; this component only fixes its appearance and its `row-deleted` test hook.
- `src/ui/molecules/SortSelect.vue` — The "Sort by" picker for lists displayed as cards rather than tables. It wraps a `v-select` over a small set of server sort tokens (e.g. `-price`, `title`) and adds a leading entry for the default order. It does no i18n itself: all labels arrive already translated. A table sorts from its column headers instead.
- `src/ui/molecules/StaticPageLinks.vue` — Renders the cross-link row shown at the bottom of every prose page (terms, privacy, legal). It lists the other pages in `STATIC_PAGES`, the same set the footer links to. Having a single component keeps the pages from drifting on which siblings they link. Pages whose route is not registered in this build are omitted rather than linked to a nonexistent route.
- `src/ui/molecules/TableLoadingBar.vue` — A loading bar for a `v-data-table`, supplied through the table's `#loader` slot. It replaces Vuetify's built-in progress bar, which has `role="progressbar"` but no accessible name (a `serious` axe violation on every list screen). This version renders a `v-progress-linear` with an `aria-label`.
- `src/ui/molecules/TourButton.vue` — A small "?" help button that pages offering a guided tour display. It holds no tour logic. Clicking it adds `?tour=<id>` to the current route's query, the same entry point used by the account menu and docs links. The app shell's `AppTourHost` then opens the tour. It is hidden when the deployment has disabled tours.
- `src/ui/molecules/page-size-options.ts` — Holds the default row-count options that `PageSizeSelect.vue` offers. It lives in its own file because `<script setup>` cannot carry a runtime named export that a caller might want independently of the component.

---
[[target-repo_INDEX|← target-repo index]]
