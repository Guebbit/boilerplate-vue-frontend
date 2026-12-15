---
tags:
  - 2brain
  - 2brain/module
  - project/target-repo
type: module
module: src/ui/molecules/
files: 20
updated: 2026-12-14T12:55:44.437668+00:00
---

# src/ui/molecules/

## Purpose

`src/ui/molecules/` holds small, shared Vue components that combine Vuetify primitives into reusable pieces of UI. They cover list controls (pagination, sorting, search buttons, empty states), form and detail fields, page chrome, and the placeholder pieces for legal pages. Each component fixes one look or behavior in one place, so views don't repeat the same markup or drift apart.

## Key parts

- **List controls**
  - `ListPagination.vue` wraps `v-pagination`. It hides itself when there is one page, labels the pager for assistive tech, and adapts the visible page count to screen size.
  - `PageSizeSelect.vue` is a page-size picker that binds to a search composable's `pageSize` ref. Its default row counts live in `page-size-options.ts`, because `<script setup>` can't export them.
  - `SortSelect.vue` is the "Sort by" picker for card-style lists. Tables sort from their column headers instead.
  - `ListSearchActions.vue` is the Search/Reset button row that ends admin filter forms. It submits the enclosing `<form>`, and a default slot takes extra controls.
  - `ListEmptyState.vue` is the shared empty state for lists with no rows.
  - `TableLoadingBar.vue` goes in a `v-data-table`'s `#loader` slot. It replaces Vuetify's loader with a bar that has an `aria-label`.
  - `RowDeletedChip.vue` is the "Deleted" marker for soft-deleted rows.
- **Fields and rows**
  - `DefinitionRow.vue` is a dense label/value row for a `<dl>`.
  - `ItemDetailField.vue` is a bordered tile with an icon for detail pages. Its icon follows the `--detail-accent` colour that the view sets.
  - `FormImageUpload.vue` wraps `v-file-input`. It adds a preview and an optional progress bar.
  - `LazyImage.vue` renders a record's picture as a blurred thumbnail, then the lazily loaded full image, then a bundled placeholder. It resolves API paths and reserves the box size up front.
  - `BrowserStorageRow.vue` is one row of the privacy page's cookies-and-storage table.
- **Page chrome and actions**
  - `PageHeader.vue` is the page hero for views whose title isn't just `route.meta.title`.
  - `TourButton.vue` is the "?" help button. It adds `?tour=<id>` to the route query and is hidden when tours are disabled.
  - `CopyButton.vue` is an icon-only copy-to-clipboard button that toasts the result.
  - `InlineErrorAlert.vue` shows a blocked workflow's error in place with `role="alert"`, rather than through the toast queue.
- **Legal pages**
  - `LegalPlaceholder.vue` and `LegalChecklistItem.vue` show a red "legal text is missing" box and lorem ipsum. They contain no real legal wording.
  - `StaticPageLinks.vue` cross-links the prose pages from `STATIC_PAGES`. It skips pages whose route isn't registered in this build.

## How it connects

The dependency graph lists no connections for this module. From the file descriptions, these components are consumed by views and wrap Vuetify components.

Some pieces are meant to work with code elsewhere:
- `InlineErrorAlert.vue` pairs with the `useBlockingError` composable.
- `PageSizeSelect.vue` binds to a search composable's `pageSize` ref.
- `TourButton.vue` hands off to the app shell's `AppTourHost`.
- `StaticPageLinks.vue` reads `STATIC_PAGES`, which the footer also links.

## Where to start

- `ListPagination.vue` and `ListSearchActions.vue` are typical list-control molecules. Together they show how a molecule wraps Vuetify and what it leaves to the caller.
- `LazyImage.vue` is the most involved component here. It shows how a molecule centralizes several concerns that each call site would otherwise handle separately.

## Connected modules
_(none)_

## Files
- `src/ui/molecules/BrowserStorageRow.vue` — A Vue single-file component that renders one `<tr>` of the privacy page's cookies-and-storage table. Each cell is a translation key under `browser-storage`. The table's owner and every module that fills the table render this same row component, so the cells stay consistent.
- `src/ui/molecules/CopyButton.vue` — A Vue single-file component that renders an icon-only button which copies a given text to the clipboard and toasts the outcome (success or failure). The copy icon is built in, so callers cannot ship a button without a glyph.
- `src/ui/molecules/DefinitionRow.vue` — A single label/value row for a `<dl>`. It renders a dense, underlined row, which suits a panel that lists many facts at once. `ItemDetailField` is the alternative: a bordered tile with an icon, for detail pages.
- `src/ui/molecules/FormImageUpload.vue` — An image picker field for forms. It wraps Vuetify's `v-file-input` and adds a live preview of the picked file (or the record's existing image on an edit form). It also shows an optional upload-progress bar that the parent controls through a prop.
- `src/ui/molecules/InlineErrorAlert.vue` — A small Vue molecule that renders a blocked workflow's error as an inline alert. It uses `role="alert"`, so assistive tech announces it as soon as it appears. That is why it renders in place instead of going through the toast queue. It pairs with the `useBlockingError` composable. `docs/understand/request-flow.md` explains which failures belong here and which belong in a toast.
- `src/ui/molecules/ItemDetailField.vue` — A read-only Vue component that detail pages use to show one label/value pair. It sits inside a rounded card with an accent-colored icon tile beside the text. The tile follows the page accent, `--detail-accent`, which the view sets.
- `src/ui/molecules/LazyImage.vue` — A Vue single-file component that renders one record's picture in three tiers: a blurred thumbnail first, the full image lazily loaded on top, and a bundled placeholder icon when there is no image. It centralizes four concerns that each call site would otherwise handle separately: resolving API paths against the API host, showing a stand-in for missing images, deferring offscreen fetches, and reserving the box size up front so rows don't jump on load.
- `src/ui/molecules/LegalChecklistItem.vue` — Renders one `<li>` line of the checklist inside the red missing-text box. It shows a description of the legal text the operator must write, followed by Latin filler. Like `LegalPlaceholder`, it carries no legal wording. Its text is a constant passed in as a prop, not a locale key, because legal text never goes through the runtime dictionary.
- `src/ui/molecules/LegalPlaceholder.vue` — A placeholder shown on the Terms and Privacy pages, and on the Legal notice page while the operator is not set. It shows a red error box saying the legal text is missing and describing what that text must cover. Below the box it renders Latin lorem ipsum. It deliberately contains no real legal wording, so a base template doesn't ship words someone could mistake for their own. The operator is expected to replace it in the view before going live.
- `src/ui/molecules/ListEmptyState.vue` — A shared empty state for lists with no rows. It shows a title, a 64px secondary-coloured icon and an optional `#actions` slot. The component owns the icon's look, so individual lists don't repeat it. It wraps Vuetify's `v-empty-state`.
- `src/ui/molecules/ListPagination.vue` — A thin wrapper around Vuetify's `v-pagination` for paged lists. It renders nothing when there is only one page, gives the pager an accessible name, adapts the number of visible pages to screen size, and moves focus to a fallback landmark if the pager disappears while focus is inside it.
- `src/ui/molecules/ListSearchActions.vue` — The button row that closes every admin list's filter form. It renders a Search submit button and a Reset button, and a default slot lets each page add extra controls after them, such as a spacer and a Create link, or an Export. It submits the enclosing `<form>` and doesn't emit a search event. The form's own `@submit.prevent` is therefore the only place a search starts.
- `src/ui/molecules/PageHeader.vue` — A Vue single-file component that renders the page hero (header with title and a decorative accent bar). It is used by views whose title is not simply the translated `route.meta.title`, such as a dynamic title or richer markup. Those views render it themselves at the top of their own body.
- `src/ui/molecules/PageSizeSelect.vue` — A reusable page-size picker for paginated lists. It wraps a `v-select` over a small set of row counts and binds directly to a search composable's `pageSize` ref. This replaces the same markup that every paginated list had repeated.
- `src/ui/molecules/RowDeletedChip.vue` — A small Vue component that renders the "Deleted" marker for a row in a soft-deletable list (products, users, orders) whose `deletedAt` is set. It only fixes the chip's appearance and its test hook. The caller decides when to show it.
- `src/ui/molecules/SortSelect.vue` — The "Sort by" picker for lists displayed as cards rather than a table. It wraps a `v-select` over a small set of server sort tokens (e.g. `-price`, `title`) and adds a leading entry for the default order. It does no i18n of its own, so all labels arrive already translated. A table sorts from its column headers instead.
- `src/ui/molecules/StaticPageLinks.vue` — A Vue single-file component that renders the cross-links at the bottom of every prose page (terms, privacy, legal). It links to the other pages in `STATIC_PAGES`, which the footer also links. Using one component keeps the pages from drifting on which siblings they link. A page whose route this build doesn't register is left out, so no link points to a missing route.
- `src/ui/molecules/TableLoadingBar.vue` — A loading bar meant to be supplied through the `#loader` slot of a `v-data-table`. It replaces Vuetify's built-in loader, whose `v-progress-linear` has `role="progressbar"` but no accessible name. That is an unlabelled control for screen readers and a `serious` axe violation. This component renders the same kind of bar with an `aria-label`.
- `src/ui/molecules/TourButton.vue` — The "?" help button that a page with a guided tour shows. It contains no tour logic. Clicking it adds `?tour=<id>` to the current route's query. The app shell's `AppTourHost` then opens the tour. The account menu and docs links use the same entry point. The button is hidden when the deployment has tours disabled.
- `src/ui/molecules/page-size-options.ts` — Holds the default page-size choices (rows per page) that `PageSizeSelect.vue` offers. It lives in its own file because `<script setup>` cannot carry a runtime named export that a caller might want independently of the component.

---
[[target-repo_INDEX|← target-repo index]]
