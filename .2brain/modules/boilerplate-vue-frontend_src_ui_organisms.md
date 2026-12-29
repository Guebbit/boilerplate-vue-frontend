---
tags:
  - 2brain
  - 2brain/module
  - project/boilerplate-vue-frontend
type: module
module: src/ui/organisms/
files: 14
updated: 2026-12-29T05:19:57.890701+00:00
---

# src/ui/organisms/

## Purpose

`src/ui/organisms/` holds the shared, composed UI building blocks of the app: cards, detail-page scaffolding, dialogs, a data table and a translation tab bar. They are built on Vuetify and are mostly presentational. Views and feature modules reuse them so they keep only their own fields, data and script.

## Key parts

- **Detail-page scaffolding**
  - `ItemDetailLayout.vue` is the page skeleton for entity detail/edit pages. It arranges the hero, stat tiles, main card, optional aside and page actions. It sets the `--detail-accent` CSS variable, and it shows an error with a retry button when a record fails to load.
  - `ItemDetailHero.vue` is the hero block with a picture or fallback icon tile, title, eyebrow and description.
  - `RecordAsideCard.vue` is the right-hand summary card. It takes already translated and formatted labels and values.
- **Cards**
  - `CardDetail.vue` is a bare, flat card shell with an optional heading and actions slot.
  - `CardMaterialStat.vue` is a stat tile with a headline value and an accent-colored top border.
  - `CardInfo.vue` is an icon-tile info card with a title and description.
  - `FormCard.vue` is a card for single-form pages. It has a fields slot, one block submit button and an optional back link. It brings no page layout of its own.
- **Dialogs**
  - `DialogHost.vue` is mounted once by the layout. It renders the front entry of the dialog store's queue as a Vuetify `alertdialog`. Callers use `useDialogStore().confirm(...)` instead of rendering their own confirmation dialog.
  - `DialogShell.vue` wraps `v-dialog` for form and step dialogs. It goes fullscreen on phones, is named by its heading for screen readers, and returns focus to the opener on close.
  - `SecretRevealModal.vue` shows a plaintext secret with a copy button. It owns its `DialogShell` and is open while the `secret` prop is set.
  - `dialog-width.ts` defines the three named dialog widths. It is deliberately not a `VDialog` default.
- **Data table**
  - `DataTable.vue` is a generic wrapper around `v-data-table`. It maps `CoreDataTableHeader<T>` to Vuetify headers and forwards the `header.*` and `item.*` slots. It uses the accessible `TableLoadingBar`, offers opt-in single-row selection and sorting, and adds a screen-reader results count.
  - `data-table-headers.ts` holds the column definition type. It is a separate module because `<script setup>` can't export a `type`.
- **Translations**
  - `TranslationTabs.vue` is the per-locale tab bar with an error badge per tab, a remove button for the active tab and an "add language" picker. The caller owns the per-locale data and its ordering.

## How it connects

- The dependency graph lists the repository root, `scripts/audit/` and `scripts/mutation/` as neighbours. The supplied file descriptions don't say how this module uses or is used by those paths, so they aren't described here.
- Within the module, `ItemDetailLayout` composes the hero, stat tiles and main card. `CardDetail` is the shell that `ItemDetailHero`, the stat tiles and the main content card render through. `SecretRevealModal` builds on `DialogShell`.
- Outside it, `DialogHost` depends on the dialog store. `DataTable` depends on `TableLoadingBar` and on the app's `CoreDataTableHeader<T>` type. Product and user create views and the entity-translations screen use `FormCard` and `TranslationTabs`.

## Where to start

- `ItemDetailLayout.vue` shows how the detail-page pieces fit together.
- `DialogHost.vue` and `DialogShell.vue` show the two dialog patterns: a store-driven confirmation host, and a shell for form dialogs.

## Connected modules
```mermaid
flowchart LR
    m_src_ui_organisms["src/ui/organisms/"]
    m_scripts_audit["scripts/audit/<br/>37 files"]
    m_scripts_mutation["scripts/mutation/<br/>10 files"]
    m_src_ui_organisms --- m_scripts_audit
    m_src_ui_organisms --- m_scripts_mutation
    style m_src_ui_organisms stroke-width:3px
```

[[boilerplate-vue-frontend_ROOT|/ (repository root)]] · [[boilerplate-vue-frontend_scripts_audit|scripts/audit/]] · [[boilerplate-vue-frontend_scripts_mutation|scripts/mutation/]]

## Files
- `src/ui/organisms/CardDetail.vue` — A bare card shell that detail-page cards (`ItemDetailHero`, stat tiles, the main content card) render through. It wraps a flat, bordered `v-card` and optionally renders a heading block (title, subtitle, and an actions slot) above the content.
- `src/ui/organisms/CardInfo.vue` — An icon-tile info card for the UI kit. It shows a gradient square tinted with a theme accent, next to a title and a description. The only logic is picking the tile's gradient classes from the accent. The rest is layout.
- `src/ui/organisms/CardMaterialStat.vue` — A Vue single-file component that renders a stat tile: a title, a large headline value, and an optional subtitle. A colored top border, keyed to a theme accent, is the only logic. Everything else is layout.
- `src/ui/organisms/DataTable.vue` — A generic (`T extends object`) wrapper around Vuetify's `v-data-table`. It translates the app's `CoreDataTableHeader<T>` shape into Vuetify headers and forwards only the `header.*` and `item.*` slots the caller provides. It swaps in the accessible `TableLoadingBar`. It also adds two opt-in behaviours, single-row selection and sorting, plus a screen-reader results count.
- `src/ui/organisms/DialogHost.vue` — A confirmation dialog host mounted once by the layout. It reads the front entry of the dialog store's queue and renders it as a Vuetify `alertdialog`. Components that need a confirmation call `useDialogStore().confirm(...)` instead of rendering their own dialog. This file is the single place that knows confirmations are Vuetify dialogs.
- `src/ui/organisms/DialogShell.vue` — A shared wrapper around `v-dialog` for form and step dialogs. It makes the dialog fullscreen on phones, names it by its own heading for screen readers, and returns focus to the opener on close. It renders no markup of its own. The caller supplies the `v-card` and its content through the default slot.
- `src/ui/organisms/FormCard.vue` — A shared card for single-form pages (e.g. `ProductCreate`, `UserCreate`). It holds the fields slot, one block submit button and an optional text link back. Views keep only their own fields and script. It is a sibling of `ItemDetailLayout` and brings no page layout of its own, so a page that already has a layout can use it.
- `src/ui/organisms/ItemDetailHero.vue` — The hero block at the top of a detail page. It shows the record's picture, or a fallback icon tile when the record type has no picture, next to the title, optional eyebrow and description. It is a Vue 3 `<script setup lang="ts">` component.
- `src/ui/organisms/ItemDetailLayout.vue` — Shared page skeleton for entity detail/edit pages (product, order, user, etc.). It arranges the hero, stat tiles, main card, optional aside and page-level actions. It also sets the `--detail-accent` CSS variable, so `ItemDetailField`, `ItemDetailHero` and chips inside it pick up the per-entity accent color. When a record fails to load, it shows an error with a retry button in place of the cards.
- `src/ui/organisms/RecordAsideCard.vue` — The right-hand summary card of a detail or edit page. It renders an accent tile with the record's title and description, then one labelled row per entry in `fields`, then any extra content from the default slot. It knows nothing about the record. Labels and values arrive already translated and formatted, so any module can use it.
- `src/ui/organisms/SecretRevealModal.vue` — A shared dialog that shows a plaintext secret (for example a webhook subscription secret or a minted API key) in the clear, with a copy button. It owns its `DialogShell`, which is open exactly while the `secret` prop is set. Callers change only the wording, and the default slot holds anything else they want to show under the secret.
- `src/ui/organisms/TranslationTabs.vue` — The shared per-locale tab bar for translation screens (product create/edit forms and the generic entity-translations screen). It renders one tab per open locale, an optional error badge per tab, a single remove button for the active tab, and an "add language" picker for locales not yet open. It is purely presentational: the caller owns the per-locale data and its ordering (see `useTranslationTabOrder`).
- `src/ui/organisms/data-table-headers.ts` — Defines the column definition type that `DataTable` accepts. It lives in its own module rather than as `<script setup>` exports because the column type is a union, and `<script setup>` allows an exported `interface` but not an exported `type`.
- `src/ui/organisms/dialog-width.ts` — Defines the three named dialog widths used across the app, so a dialog states which tier it belongs to instead of repeating a pixel value. It is intentionally not a `VDialog` default: some dialogs need a different width, and a default would hide which width a given call site gets.

---
[[boilerplate-vue-frontend_INDEX|← boilerplate-vue-frontend index]]
