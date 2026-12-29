---
tags:
  - 2brain
  - 2brain/module
  - project/boilerplate-vue-frontend
type: module
module: src/ui/molecules/
files: 20
updated: 2026-12-29T05:19:49.184806+00:00
---

# src/ui/molecules/

## Purpose

`src/ui/molecules/` holds small, reusable Vue single-file components that sit between bare Vuetify widgets and full views. Each one fixes a piece of repeated UI (list pagination, empty states, detail fields, legal placeholders, error alerts) so every page renders it the same way. Several also carry accessibility fixes, such as announcing errors and naming loading bars.

## Key parts

- **List controls**
  - `ListPagination.vue` wraps `v-pagination`. It renders nothing for a single page, names the pager for assistive tech, and handles the current page vanishing and focus being lost on unmount.
  - `PageSizeSelect.vue` is the page-size picker. Its default options live in `page-size-options.ts`, which is separate because `<script setup>` can't carry a runtime named export.
  - `SortSelect.vue` is the sort picker for card lists. Tables sort from their column headers instead.
  - `ListSearchActions.vue` is the Search/Reset button row that closes admin filter forms. It submits the enclosing form, so the form's own `@submit.prevent` stays the one place a search starts.
  - `ListEmptyState.vue` is the shared "no rows" state.
  - `TableLoadingBar.vue` is an accessible `#loader` for `v-data-table`. It replaces Vuetify's bar, which has no accessible name.
  - `RowDeletedChip.vue` is the "Deleted" chip for soft-deletable rows.
- **Detail and data display**
  - `DefinitionRow.vue` is a dense label/value `<dl>` row for panels listing many facts.
  - `ItemDetailField.vue` is a read-only label/value tile with an accent icon for detail pages. The accent follows `--detail-accent`.
  - `BrowserStorageRow.vue` is the shared `<tr>` for the privacy page's cookies-and-storage table.
- **Media and form inputs**
  - `LazyImage.vue` shows a blurred thumbnail, then the lazily loaded full image, then a placeholder icon. It resolves API paths against the API host and reserves the box so the layout doesn't jump.
  - `FormImageUpload.vue` is an image picker around `v-file-input`. It previews the chosen or existing image and has an optional progress bar.
  - `CopyButton.vue` is an icon-only copy-to-clipboard button that toasts success or failure.
- **Feedback and navigation**
  - `InlineErrorAlert.vue` shows a blocked workflow's error as a `role="alert"` `v-alert`. It pairs with `useBlockingError`.
  - `PageHeader.vue` is the page hero. Views whose title isn't just `route.meta.title` render it themselves.
  - `TourButton.vue` is the "?" button. It adds `?tour=<id>` to the route query, and it is hidden when tours are disabled.
- **Legal and static pages**
  - `LegalPlaceholder.vue` and `LegalChecklistItem.vue` render the red "legal text missing" box with lorem ipsum filler. They contain no real legal wording.
  - `StaticPageLinks.vue` is the cross-link row at the bottom of prose pages. It is built from `STATIC_PAGES` and omits routes that aren't registered.

## How it connects

The dependency graph lists no connections for this module. From the source descriptions, these relationships are visible:

- Many components wrap Vuetify widgets (`v-select`, `v-pagination`, `v-file-input`, `v-alert`).
- `InlineErrorAlert` pairs with the `useBlockingError` composable.
- `PageSizeSelect` binds to a search composable's `pageSize` ref.
- `TourButton` hands off to the app shell's `AppTourHost` through the `?tour=` query.
- `StaticPageLinks` uses the `STATIC_PAGES` set that the footer also uses.

## Where to start

- `ListPagination.vue` and `ListSearchActions.vue` show the module's usual pattern: a thin wrapper that fixes one behavior and one set of accessibility details.
- `InlineErrorAlert.vue` is worth reading for the error-handling convention. Its source points to `docs/understand/request-flow.md` for which failures belong inline versus in a toast.

## Connected modules
_(none)_

## Files
- `src/ui/molecules/BrowserStorageRow.vue` — A Vue single-file component that renders one `<tr>` of the privacy page's cookies-and-storage table. The table's owner and each module that fills it use this same row component, so the cells stay consistent.
- `src/ui/molecules/CopyButton.vue` — A Vue single-file component that renders an icon-only button which copies a given text to the clipboard and toasts the outcome (success or failure). The copy icon is built into the button, so callers can't render one without a glyph.
- `src/ui/molecules/DefinitionRow.vue` — A Vue single-file component that renders one label/value row of a `<dl>`. It gives a dense, underlined row suited to a panel listing many facts at once. The module doc contrasts it with `ItemDetailField`, which is a bordered tile with an icon meant for a detail page.
- `src/ui/molecules/FormImageUpload.vue` — An image picker field for forms. It wraps Vuetify's `v-file-input`, shows a live preview of the chosen file (or the record's existing image on an edit form), and optionally shows an upload-progress bar controlled by the parent.
- `src/ui/molecules/InlineErrorAlert.vue` — A single-root Vue molecule that renders a blocked workflow's error inline as a Vuetify `<v-alert>` with `role="alert"`, so assistive tech announces it as soon as it appears. It exists instead of a toast because a screen reader has usually moved past a toast by the time the user returns to the form. The source says it pairs with `useBlockingError` and points to `docs/understand/request-flow.md` for which failures belong inline versus in a toast.
- `src/ui/molecules/ItemDetailField.vue` — A read-only atomic field that detail pages use to show one label/value pair. It sits beside an accent-coloured icon tile, and the tile follows the page accent (`--detail-accent`, set by the view).
- `src/ui/molecules/LazyImage.vue` — A Vue single-file component that renders one record's picture in three tiers: a blurred thumbnail first, the full image lazily on top of it, and a bundled placeholder icon when there is no usable image. It replaces a bare `<img>` so every caller gets the same four behaviors. It resolves API paths against the API host, shows a stand-in for missing images, loads below-the-fold images lazily, and reserves the box up front so the layout doesn't jump.
- `src/ui/molecules/LegalChecklistItem.vue` — Renders one line (`<li>`) of the red missing-text box's checklist. It shows a description of the legal text the operator must write, followed by Latin filler. It carries no legal wording itself. Its text is a constant passed in through props, not a locale key, because legal text never goes through the runtime dictionary (same convention as `LegalPlaceholder`).
- `src/ui/molecules/LegalPlaceholder.vue` — A placeholder shown on the Terms, Privacy and Legal notice pages (the Legal notice only while the operator is not set) until the operator supplies the real legal text. It renders a red error box saying the legal text is missing and describing what it must contain, followed by lorem ipsum filler. It deliberately contains no actual legal wording, so a template that is not yet a product cannot ship text someone might mistake for their own.
- `src/ui/molecules/ListEmptyState.vue` — A shared empty state for lists with no rows. It renders a title, a 64px secondary-coloured icon and an optional `#actions` slot. It owns the icon's styling, so individual lists don't repeat it.
- `src/ui/molecules/ListPagination.vue` — A thin wrapper around Vuetify's `v-pagination` for paged lists. It renders nothing when there is only one page. It gives the pager an accessible name. It handles two edge cases: the current page vanishing when the list shrinks, and focus being lost when the pager unmounts.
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
[[boilerplate-vue-frontend_INDEX|← boilerplate-vue-frontend index]]
