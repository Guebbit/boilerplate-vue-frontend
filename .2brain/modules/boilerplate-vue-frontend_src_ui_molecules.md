---
tags:
  - 2brain
  - 2brain/module
  - project/boilerplate-vue-frontend
type: module
module: src/ui/molecules/
files: 20
updated: 2026-12-29T06:25:52.400975+00:00
---

# src/ui/molecules/

## Purpose

`src/ui/molecules/` holds small, reusable Vue components that sit between Vuetify primitives and full views. Each one fixes a single UI pattern in one place: list controls, empty states, detail fields, legal placeholders, image display and accessibility-minded helpers. Views then stay consistent and don't each repeat the same markup.

## Key parts

- **List controls**
  - `ListSearchActions.vue`: the Search/Reset button row that ends an admin filter form. It submits the enclosing `<form>`, so the form's own `@submit.prevent` is the only place a search starts. A default slot takes extra controls.
  - `ListPagination.vue`: wraps `v-pagination`. It renders nothing for a one-page list, labels the pager, clamps the page when the list shrinks, and rescues focus when the pager unmounts.
  - `PageSizeSelect.vue` with `page-size-options.ts`: the rows-per-page picker and its default choices. The options sit in a plain `.ts` file because `<script setup>` can't export them.
  - `SortSelect.vue`: the "Sort by" picker for card lists. Labels arrive already translated.
  - `ListEmptyState.vue`: the shared empty state, with an optional `#actions` slot.
  - `TableLoadingBar.vue`: a labelled replacement for the `v-data-table` `#loader` slot, so the progress bar has an accessible name.
  - `RowDeletedChip.vue`: the "Deleted" chip for soft-deleted rows.
- **Detail and row display**
  - `DefinitionRow.vue`: a dense label/value row for a `<dl>`.
  - `ItemDetailField.vue`: a read-only label/value tile with an optional icon, coloured by `--detail-accent`.
  - `BrowserStorageRow.vue`: one row of the privacy page's cookies-and-storage table. Its text comes from the `browser-storage` translation keys.
- **Images and forms**
  - `LazyImage.vue`: a blurred thumbnail, then the lazily loaded full image, then a placeholder icon. It resolves API paths against the API host and reserves the box size up front.
  - `FormImageUpload.vue`: wraps `v-file-input` with a preview and an optional upload-progress bar that the parent controls.
  - `CopyButton.vue`: an icon-only copy-to-clipboard button that toasts success or failure.
- **Page chrome and navigation**
  - `PageHeader.vue`: the hero title with an accent bar, for views whose title isn't just `route.meta.title`.
  - `TourButton.vue`: the "?" button. It adds `?tour=<id>` to the route query and contains no tour logic. It is hidden when tours are disabled.
  - `StaticPageLinks.vue`: cross-links at the bottom of prose pages, built from `STATIC_PAGES`. Routes the build doesn't ship are left out.
- **Errors and legal text**
  - `InlineErrorAlert.vue`: an inline `<v-alert role="alert">` for a blocked workflow. It is designed to pair with `useBlockingError`.
  - `LegalPlaceholder.vue` and `LegalChecklistItem.vue`: a red "legal text missing" box with a checklist and Latin filler. They deliberately contain no real legal wording, and the operator is expected to replace them.

## How it connects

The dependency graph lists no connections to other modules. The files themselves point to a few collaborators outside this directory:

- Vuetify components, which many of these wrap.
- `useBlockingError`, which `InlineErrorAlert` pairs with.
- A search composable whose `pageSize` ref `PageSizeSelect` binds to.
- `AppTourHost` in the app shell, which opens the tour that `TourButton` requests through the route query.
- `STATIC_PAGES`, which the footer also uses.

## Where to start

- `ListSearchActions.vue` and `ListPagination.vue`: they show the typical pattern here, a thin wrapper that centralizes behaviour and accessibility for list pages.
- `InlineErrorAlert.vue`: its header comment explains the inline-versus-toast error approach and points to `docs/understand/request-flow.md`.

## Connected modules
_(none)_

## Files
- `src/ui/molecules/BrowserStorageRow.vue` — A Vue single-file component that renders one `<tr>` of the privacy page's cookies-and-storage table. The table's owner and each module that fills it use this same row component, so the cells stay consistent. Every cell's text comes from a translation key under `browser-storage`.
- `src/ui/molecules/CopyButton.vue` — A Vue single-file component that renders an icon-only button which copies a given text to the clipboard and toasts the outcome (success or failure). The copy icon is built in, so callers cannot ship a button without a glyph.
- `src/ui/molecules/DefinitionRow.vue` — A single label/value row for a `<dl>`. It renders a dense, underlined row, which suits a panel that lists many facts at once. `ItemDetailField` is the alternative: a bordered tile with an icon, for detail pages.
- `src/ui/molecules/FormImageUpload.vue` — An image picker field for forms. It wraps Vuetify's `v-file-input` and adds a live preview of the picked file (or the record's existing image on an edit form). It also shows an optional upload-progress bar that the parent controls through a prop.
- `src/ui/molecules/InlineErrorAlert.vue` — A small Vue single-file component that renders a blocked workflow's error inline as a `<v-alert>` with `role="alert"`, so assistive tech announces it as soon as it appears. It renders inline rather than through the toast queue because a screen reader has usually moved past a toast by the time the user looks back at the form. It is designed to pair with `useBlockingError`. The file's comment points to `docs/understand/request-flow.md` for which failures belong inline and which belong in a toast.
- `src/ui/molecules/ItemDetailField.vue` — A read-only Vue molecule that detail pages use to render one label/value pair. Each field has an optional icon tile on the left. The tile's color follows the page accent (`--detail-accent`, set by the view).
- `src/ui/molecules/LazyImage.vue` — A Vue single-file component that renders one record's picture in three tiers: a blurred thumbnail first, the full image lazily loaded on top, and a bundled placeholder icon when there is no image. It centralizes four concerns that each call site would otherwise handle separately: resolving API paths against the API host, showing a stand-in for missing images, deferring offscreen fetches, and reserving the box size up front so rows don't jump on load.
- `src/ui/molecules/LegalChecklistItem.vue` — Renders one `<li>` line of the checklist inside the red missing-text box. It shows a description of the legal text the operator must write, followed by Latin filler. Like `LegalPlaceholder`, it carries no legal wording. Its text is a constant passed in as a prop, not a locale key, because legal text never goes through the runtime dictionary.
- `src/ui/molecules/LegalPlaceholder.vue` — A placeholder shown on the Terms and Privacy pages, and on the Legal notice page while the operator is not set. It shows a red error box saying the legal text is missing and describing what that text must cover. Below the box it renders Latin lorem ipsum. It deliberately contains no real legal wording, so a base template doesn't ship words someone could mistake for their own. The operator is expected to replace it in the view before going live.
- `src/ui/molecules/ListEmptyState.vue` — A shared empty state for lists with no rows. It shows a title, a 64px secondary-coloured icon and an optional `#actions` slot. The component owns the icon's look, so individual lists don't repeat it. It wraps Vuetify's `v-empty-state`.
- `src/ui/molecules/ListPagination.vue` — A thin wrapper around Vuetify's `v-pagination` for list pages. It renders nothing for a one-page list, gives the pager an accessible name, keeps the current page valid when the list shrinks, and rescues keyboard/screen-reader focus when the pager unmounts.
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
[[boilerplate-vue-frontend_INDEX|← boilerplate-vue-frontend index]]
