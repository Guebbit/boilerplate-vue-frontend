---
tags:
  - 2brain
  - 2brain/module
  - project/target-repo
type: module
module: src/ui/molecules/
files: 20
updated: 2026-12-14T09:38:11.418908+00:00
---

# src/ui/molecules/

## Purpose

`src/ui/molecules/` holds small, reusable Vue single-file components that sit between Vuetify primitives and full views. Each one fixes a piece of UI that would otherwise be repeated across pages, such as list controls, empty states, detail fields, error alerts and legal placeholders. This keeps appearance, accessibility and test hooks consistent.

## Key parts

- **List and table controls**
  - `ListPagination.vue` wraps `v-pagination`. It renders nothing when there is one page, names the pager for accessibility, and keeps focus from being lost when the pager disappears.
  - `PageSizeSelect.vue` is a page-size picker bound to a search composable's `pageSize` ref. Its default options live in `page-size-options.ts`, because `<script setup>` can't carry a runtime named export.
  - `SortSelect.vue` is the "Sort by" picker for card lists. It takes server sort tokens and pre-translated labels, and adds a leading default-order entry.
  - `ListSearchActions.vue` is the Search/Reset button row that closes admin filter forms. It submits the enclosing `<form>`, so the form's `@submit.prevent` stays the single place a search starts.
  - `ListEmptyState.vue` is a shared empty state with a title, an icon and an optional `#actions` slot.
  - `TableLoadingBar.vue` goes in a `v-data-table`'s `#loader` slot. It replaces Vuetify's bar with a `v-progress-linear` that has an `aria-label`.
  - `RowDeletedChip.vue` is the "Deleted" chip for soft-deletable rows. The parent decides when to show it.
- **Detail and display**
  - `ItemDetailField.vue` is a read-only label/value tile with an accent icon that follows `--detail-accent`. It is meant for detail pages.
  - `DefinitionRow.vue` is a dense, underlined `<dl>` row for panels listing many facts.
  - `LazyImage.vue` renders a blurred thumbnail, then the lazily loaded full image, then a placeholder icon. It resolves API paths against the API host and reserves the box up front so the layout doesn't jump.
  - `BrowserStorageRow.vue` is one `<tr>` of the privacy page's cookies-and-storage table.
- **Page chrome and navigation**
  - `PageHeader.vue` is the page hero. Views whose title isn't simply `route.meta.title` render it themselves.
  - `TourButton.vue` is a "?" button that adds `?tour=<id>` to the route query. It is hidden when tours are disabled.
  - `StaticPageLinks.vue` is the cross-link row at the bottom of the prose pages. It is built from `STATIC_PAGES` and omits routes that aren't registered in this build.
- **Forms and feedback**
  - `FormImageUpload.vue` wraps `v-file-input` with a live preview, the existing image on edit forms, and an optional parent-controlled progress bar.
  - `CopyButton.vue` is an icon-only button that copies text to the clipboard and toasts the outcome.
  - `InlineErrorAlert.vue` shows a blocked workflow's error inline with `role="alert"`. It is meant to pair with `useBlockingError`.
- **Legal placeholders**
  - `LegalPlaceholder.vue` is the red "legal text missing" box with lorem ipsum filler, shown on the Terms, Privacy and Legal notice pages until the operator supplies real text.
  - `LegalChecklistItem.vue` is one checklist line inside that box.
  - Both deliberately contain no real legal wording. Their text is passed as constants, not locale keys.

## How it connects

The dependency graph lists no connections for this module. The documentation does mention some collaborators:

- `v-*` Vuetify components such as `v-pagination`, `v-select`, `v-file-input` and `v-progress-linear`.
- A search composable, whose `pageSize` ref `PageSizeSelect` binds to.
- `useBlockingError`, which `InlineErrorAlert` pairs with.
- `STATIC_PAGES`, which `StaticPageLinks` uses.
- The app shell's `AppTourHost`, which handles the `?tour=` query that `TourButton` sets.

## Where to start

- `ListSearchActions.vue` and `ListPagination.vue` show the module's pattern: thin, accessible wrappers that leave control flow to the parent.
- `InlineErrorAlert.vue` shows how its doc comments record why a component exists, and it points to `docs/understand/request-flow.md` for guidance on inline errors versus toasts.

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
- `src/ui/molecules/TourButton.vue` — A small "?" help button that a page with a guided tour places in its UI. It contains no tour logic. Clicking it adds `?tour=<id>` to the current route's query string. This is the same entry point the account menu and docs links use, and the app shell's `AppTourHost` handles the rest. The button is hidden when the deployment has tours disabled.
- `src/ui/molecules/page-size-options.ts` — Holds the default row-count options that `PageSizeSelect.vue` offers. It lives in its own file because `<script setup>` cannot carry a runtime named export that a caller might want independently of the component.

---
[[target-repo_INDEX|← target-repo index]]
