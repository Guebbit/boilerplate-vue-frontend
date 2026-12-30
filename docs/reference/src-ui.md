---
type: reference
audience: [developer]
---

# UI Kit

`src/ui/` holds the design system: the components that know **no domain**, and the one store that
serves them. Anything here can be dropped into any module — or into a different project — because
nothing in it names a product, an order or a user.

This directory has no counterpart in the paired backend. It is the one place where being a
frontend changes the shape of the repository rather than just the contents.

::: tip Where a component belongs
If it renders a domain's data, it belongs to that module (`src/modules/*/components/`). If it
renders a _shape_ — a table, a paginator, a labelled field — it belongs here. The test is whether
removing a module would make the component meaningless.
:::

---

## Molecules

Small, single-purpose, and composed into the organisms below.

| File                                      | What it is                                                                                                                                                                                                                  | Read next                                             |
| ----------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------- |
| `src/ui/molecules/CopyButton.vue`         | An icon button that copies one text to the clipboard and toasts the outcome — the one copy control in the app.                                                                                                              | [UI Kit](./src-ui.md)                                 |
| `src/ui/molecules/BrowserStorageRow.vue`  | One row of the privacy page's cookies-and-storage table, drawn the same by its owner and by every module that lists a key.                                                                                                  | [Browser Storage](../understand/browser-storage.md)   |
| `src/ui/molecules/DefinitionRow.vue`      | One label/value row of a `<dl>` — the dense list shape, for a panel stating a dozen facts at once.                                                                                                                          | [UI Kit](./src-ui.md)                                 |
| `src/ui/molecules/LegalChecklistItem.vue` | One line of the red box's checklist: a "[Legal text needed] Describe …" description in English or Italian, then Latin filler. Used by the privacy page and the Terms page, and by every module that adds an item to either. | [Browser Storage](../understand/browser-storage.md)   |
| `src/ui/molecules/LegalPlaceholder.vue`   | The red LEGAL TEXT MISSING box and the Latin text the operator replaces with their lawyer's text on the terms and privacy pages, and on the legal notice while the operator is not set. Its default slot adds to the box.   | [Browser Storage](../understand/browser-storage.md)   |
| `src/ui/molecules/StaticPageLinks.vue`    | The cross-links at the bottom of every prose page: the other of `STATIC_PAGES` that this build routes.                                                                                                                      | [Sitemap & Access Control](../understand/sitemap.md)  |
| `src/ui/molecules/FormImageUpload.vue`    | The image field: file picker, preview, and the client-side limits before a request is made.                                                                                                                                 | [Infrastructure](./src-infrastructure.md)             |
| `src/ui/molecules/ItemDetailField.vue`    | One read-only label/value pair, the atom every detail page is built from; `RecordAsideCard` lists them.                                                                                                                     | [UI Kit](./src-ui.md)                                 |
| `src/ui/molecules/ListEmptyState.vue`     | The "no rows" state of a list: a title, the 64px secondary icon it owns, and an `#actions` slot.                                                                                                                            | [UI Kit](./src-ui.md)                                 |
| `src/ui/molecules/ListPagination.vue`     | The paginator: page count in, page changes out, no knowledge of what is being paged.                                                                                                                                        | [State & Routing](../understand/state-and-routing.md) |
| `src/ui/molecules/SortSelect.vue`         | The "Sort by" picker for a card list: server sort tokens, with a default order first.                                                                                                                                       | [UI Kit](./src-ui.md)                                 |
| `src/ui/molecules/TableLoadingBar.vue`    | The loading bar a `v-data-table` renders through its `#loader` slot.                                                                                                                                                        | [UI Kit](./src-ui.md)                                 |

`src/ui/composables/use-translation-tab-order.ts` derives "which tabs are open, fallback first"
from any per-locale record — the one piece of logic `TranslationTabs.vue` below does not own,
since it differs per caller's own state shape.

Four more composables carry logic several screens shared, so it is written once:
`use-list-url-state.ts` and `use-list-search.ts` are a filtered list page's whole search wiring —
filters and page kept in the URL, and the apply and reset handlers — `use-server-sort.ts` binds
`filters.sort` to a table's header or a select and re-searches from page 1, and `use-fullscreen-dialog.ts`
is the one flag every dialog binds so it fills the screen below 600 px.

`use-return-focus.ts` hands focus back to the control that opened a dialog once it closes. A dialog
with no `activator` has nobody for Vuetify to return focus to, so Escape would otherwise drop a
keyboard user on the page body; a dialog calls it with its open flag (`DialogShell` and `DialogHost`
do so for everything built on them), and the
[FR12 journey](./tests-e2e.md#journeys-—-stories-that-cross-modules) proves it end to end. Two dialogs
do not: the two-factor backup codes window, whose opener has left the page by the time it closes, puts
the focus on its panel's heading instead, and the idle session warning (`IdleSessionDialog.vue`)
hands nothing back.
`use-form-notice.ts` hides the "fix the errors" notice once its form is sent again, left, or closed
with its dialog; the shell and `DialogShell` call it, a form never does.

`use-leave-guard.ts` stops a half-typed record form being thrown away: the router's leave hook asks
through the confirm dialog ("Leave / Stay"), and a tab close or reload gets the browser's own
prompt, registered only while the form is dirty. A third parameter, `commit`, is for a screen that saves on blur: it saves what it can when an in-app leave would lose work and answers whether anything is still unsaved, so the question is asked only about that (the dictionary board and the entries page; a tab close never calls it). It stays silent for a clean form, a form just
saved (`markSaved()`, for the values as they stand then), and a session that has already ended, since a forced sign-out is not a
choice to leave. Every routed page whose form creates or edits a lasting record for a signed-in viewer calls it (staff create and edit pages, the profile, the translations screen, the dictionary board, the entries page, the `notes` template); one-shot forms (login, signup, reset, contact) and dialogs do not. `form-idiom.spec.ts` enforces it, with a listed reason for each exemption.

`use-theme-color-meta.ts` keeps the browser's address-bar colour in step with the theme. `index.html`
ships a `theme-color` pair keyed to the OS preference; this writes the active Vuetify theme's
`surface` into both tags, so a visitor who forces dark on a light OS gets a dark address bar too.
`App.vue` calls it once.

## Organisms

| File                                    | What it is                                                                                                                                                                             | Read next                                                  |
| --------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------- |
| `src/ui/organisms/DataTable.vue`        | The list surface every admin screen uses: columns declared as data, with server sorting (`serverSortKeys`), loading and pagination wired in.                                           | [Admin Dashboard](../operate/admin-dashboard.md)           |
| `src/ui/organisms/ItemDetailLayout.vue` | The shared skeleton for entity detail and edit pages — product, order, user. What keeps twelve detail screens looking like one app.                                                    | [Admin Dashboard](../operate/admin-dashboard.md)           |
| `src/ui/organisms/ItemDetailHero.vue`   | The header band of that skeleton: title, subtitle, actions.                                                                                                                            | [UI Kit](./src-ui.md)                                      |
| `src/ui/organisms/CardDetail.vue`       | A card presenting one entity's fields; with `title`/`subtitle`/`#title-actions` it opens with the page heading.                                                                        | [UI Kit](./src-ui.md)                                      |
| `src/ui/organisms/CardInfo.vue`         | A gradient tile keyed to the theme accent, for summary panels; pages mount it through `RecordAsideCard`.                                                                               | [UI Kit](./src-ui.md)                                      |
| `src/ui/organisms/RecordAsideCard.vue`  | The right-hand summary card of a detail or edit page: an accent tile plus labelled rows the caller supplies.                                                                           | [UI Kit](./src-ui.md)                                      |
| `src/ui/organisms/CardMaterialStat.vue` | A statistic tile with a coloured top border keyed to the theme accent — the dashboard's number cards.                                                                                  | [Admin Dashboard](../operate/admin-dashboard.md)           |
| `src/ui/organisms/DialogHost.vue`       | Renders the head of the confirmation queue and answers it, with the question's link and note when it has them. Mounted once by the layout; every `confirm()` in the app resolves here. | [Accessibility testing](../build/accessibility-testing.md) |
| `src/ui/organisms/TranslationTabs.vue`  | The per-locale tab bar shared by the product create/edit forms and the generic entity-translations screen — open tabs, an "add language" picker, per-tab remove and error badges.      | [UI Kit](./src-ui.md)                                      |

## The dialog store

The one non-component in this tier, and it earns the place: `globalThis.confirm()` as an async,
themeable, queued promise. It knows no domain and imports no Vuetify — the copy arrives already
translated, so the store holds a queue and the promises and nothing else.

| File               | What it is                                                                                                                                                                                                                                                              | Read next                                                  |
| ------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------- |
| `src/ui/dialog.ts` | The confirmation queue: `confirm(request)` resolves `true` or `false`, questions queue rather than replace, and `DialogHost.vue` above renders them. A request may carry one `link` and a note, opened in a new tab, shown outside the text the dialog is described by. | [Accessibility testing](../build/accessibility-testing.md) |

## Vuetify

| File                            | What it is                                                                                                                                                                                          | Read next                                         |
| ------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------- |
| `src/ui/vuetify/index.ts`       | The Vuetify instance: the theme, its accent colours, and the defaults every component inherits. Changing the palette is one edit here.                                                              | [Runtime](../understand/runtime.md)               |
| `src/ui/vuetify/breakpoints.ts` | The breakpoint thresholds (Tailwind's, mirrored) and the width under which `useDisplay().mobile` is true (`sm`, 600 px). The one home for display config; the layout matrix imports the thresholds. | [Design System](../understand/design-system.md)   |
| `src/ui/vuetify/theme.ts`       | The light and dark colour maps and the generated variations, as plain data. The lint, the specs and `ThemeColor` read it; `index.ts` builds the instance from it.                                   | [Design System](../understand/design-system.md)   |
| `src/ui/vuetify/icons.ts`       | The icon set registration, kept apart so the icon library can be swapped without touching the theme.                                                                                                | [Package Dependencies](./package-dependencies.md) |
| `src/ui/vuetify/field-error.ts` | `fieldErrorProps(errors)`: binds `error-messages` and `aria-invalid` on a field, the hook `useStructureFormValidation` focuses after a failed submit.                                               | [UI Kit](./src-ui.md)                             |
