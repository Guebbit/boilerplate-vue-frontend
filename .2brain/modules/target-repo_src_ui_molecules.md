---
tags:
  - 2brain
  - 2brain/module
  - project/target-repo
type: module
module: src/ui/molecules/
files: 20
updated: 2026-12-19T06:55:18.134219+00:00
---

# src/ui/molecules/

## Purpose

`src/ui/molecules/` holds small, reusable Vue building blocks that sit between raw Vuetify components and full views. Each one fixes a single piece of look-and-behavior that pages would otherwise repeat. Examples are list pagination, empty states, page headers, copy buttons, image display, legal placeholders, and the cookie-table row. Callers pass in data or already-translated labels. The molecule owns the markup, the accessibility details and the styling.

## Key parts

- **List tooling**
  - `ListPagination.vue` wraps `v-pagination`. It renders nothing for a single page, labels the pager, adapts the visible page count to screen size, and rescues focus if the pager disappears.
  - `PageSizeSelect.vue` is a `v-select` that binds to a search composable's `pageSize`. Its default choices live in `page-size-options.ts`, a separate file because `<script setup>` can't export them.
  - `SortSelect.vue` is the "Sort by" picker for card lists. It takes server sort tokens and pre-translated labels.
  - `ListSearchActions.vue` is the Search/Reset button row that ends admin filter forms. It submits the enclosing `<form>`, and a default slot takes extras such as a Create link.
  - `ListEmptyState.vue` wraps `v-empty-state` with a standard icon and an `#actions` slot.
  - `TableLoadingBar.vue` goes in a `v-data-table`'s `#loader` slot. It is a progress bar with an `aria-label`, which Vuetify's built-in loader lacks.
  - `RowDeletedChip.vue` is the "Deleted" chip for soft-deletable rows. The caller decides when to show it.
- **Detail and page chrome**
  - `PageHeader.vue` is the hero with title and accent bar, for views whose title isn't just `route.meta.title`.
  - `DefinitionRow.vue` is a dense `<dl>` label/value row for panels listing many facts.
  - `ItemDetailField.vue` is a read-only label/value tile with an optional icon. Its color follows `--detail-accent`. It is the detail-page alternative to `DefinitionRow.vue`.
  - `TourButton.vue` is the "?" button. It adds `?tour=<id>` to the route query and hides itself when tours are disabled.
- **Images, forms and feedback**
  - `LazyImage.vue` shows a blurred thumbnail, then the lazily loaded full image, then a placeholder icon. It resolves API paths and reserves the box size.
  - `FormImageUpload.vue` wraps `v-file-input` with a preview and an optional parent-controlled progress bar.
  - `CopyButton.vue` is an icon-only copy-to-clipboard button that toasts success or failure.
  - `InlineErrorAlert.vue` shows a blocked workflow's error as a `role="alert"` block in place. It pairs with `useBlockingError`.
- **Static and legal pages**
  - `LegalPlaceholder.vue` and `LegalChecklistItem.vue` form the red "legal text missing" box with lorem ipsum. They contain no real legal wording, and the operator is expected to replace them.
  - `StaticPageLinks.vue` renders cross-links built from `STATIC_PAGES`, skipping routes this build doesn't ship.
  - `BrowserStorageRow.vue` is one `<tr>` of the privacy page's cookies-and-storage table, with cell text from `browser-storage` translation keys.

## How it connects

The dependency graph lists no connections to other modules. The files do refer to things outside the directory:
- `useBlockingError`, which pairs with `InlineErrorAlert.vue`.
- `STATIC_PAGES`, which `StaticPageLinks.vue` reads and the footer also uses.
- `AppTourHost` in the app shell, which opens the tour that `TourButton.vue` requests.
- Vuetify components, which many molecules wrap.
- The views that render these molecules.

## Where to start

- `ListPagination.vue` (or `PageSizeSelect.vue` with `page-size-options.ts`) shows the typical pattern: a thin, accessible wrapper around a Vuetify control.
- `LazyImage.vue` is the most involved molecule, with its three-tier loading and API path resolution.

## Connected modules
_(none)_

## Files
- `src/ui/molecules/BrowserStorageRow.vue` — Renders a single `<tr>` of the privacy page's cookies-and-storage table. Each row shows the item's name followed by its kind, setter, party, purpose, lifetime and necessity, with every cell text coming from a translation key under `browser-storage`. The table's owner and each module that fills it use this same row component, so the cells stay consistent.
- `src/ui/molecules/CopyButton.vue` — A Vue single-file component that renders an icon-only button which copies a given text to the clipboard and toasts the outcome (success or failure). The copy icon is built in, so callers cannot ship a button without a glyph.
- `src/ui/molecules/DefinitionRow.vue` — A single label/value row for a `<dl>`. It renders a dense, underlined row, which suits a panel that lists many facts at once. `ItemDetailField` is the alternative: a bordered tile with an icon, for detail pages.
- `src/ui/molecules/FormImageUpload.vue` — An image picker field for forms. It wraps Vuetify's `v-file-input` and adds a live preview of the picked file (or the record's existing image on an edit form). It also shows an optional upload-progress bar that the parent controls through a prop.
- `src/ui/molecules/InlineErrorAlert.vue` — A small Vue molecule that renders a blocked workflow's error as an inline alert. It uses `role="alert"`, so assistive tech announces it as soon as it appears. That is why it renders in place instead of going through the toast queue. It pairs with the `useBlockingError` composable. `docs/understand/request-flow.md` explains which failures belong here and which belong in a toast.
- `src/ui/molecules/ItemDetailField.vue` — A read-only Vue molecule that detail pages use to render one label/value pair. Each field has an optional icon tile on the left. The tile's color follows the page accent (`--detail-accent`, set by the view).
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
- `src/ui/molecules/StaticPageLinks.vue` — Renders the cross-links shown at the bottom of every prose page (terms, privacy, legal). It lists the other pages from `STATIC_PAGES`, which the footer also links. Keeping this in one component stops the pages from drifting on which siblings they link. A page whose route this build doesn't ship is left out, so there are no links to routes that don't exist.
- `src/ui/molecules/TableLoadingBar.vue` — A loading bar meant to be supplied through the `#loader` slot of a `v-data-table`. It replaces Vuetify's built-in loader, whose `v-progress-linear` has `role="progressbar"` but no accessible name. That is an unlabelled control for screen readers and a `serious` axe violation. This component renders the same kind of bar with an `aria-label`.
- `src/ui/molecules/TourButton.vue` — The "?" help button that a page with a guided tour shows. It contains no tour logic. Clicking it adds `?tour=<id>` to the current route's query. The app shell's `AppTourHost` then opens the tour. The account menu and docs links use the same entry point. The button is hidden when the deployment has tours disabled.
- `src/ui/molecules/page-size-options.ts` — Holds the default page-size choices (rows per page) that `PageSizeSelect.vue` offers. It lives in its own file because `<script setup>` cannot carry a runtime named export that a caller might want independently of the component.

---
[[target-repo_INDEX|← target-repo index]]
