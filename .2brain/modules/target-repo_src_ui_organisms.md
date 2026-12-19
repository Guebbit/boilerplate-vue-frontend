---
tags:
  - 2brain
  - 2brain/module
  - project/target-repo
type: module
module: src/ui/organisms/
files: 14
updated: 2026-12-19T04:54:46.296299+00:00
---

# src/ui/organisms/

## Purpose

`src/ui/organisms/` holds the shared, composite Vue components of the UI kit: cards, dialogs, tables, and page-level layout skeletons. Feature modules build their pages from these pieces. Each one takes already-formatted data and slots, and none knows about a specific domain record.

## Key parts

- **Detail-page layout**
  - `ItemDetailLayout.vue` is the skeleton for entity detail/edit pages. It arranges a hero, optional stat tiles, a main card with an optional aside, and optional actions. It sets a per-entity accent through a CSS custom property.
  - `ItemDetailHero.vue` is the top block. It shows a picture, or a fallback icon tile, next to the title, eyebrow and description.
  - `RecordAsideCard.vue` is the right-hand summary card. It shows an accent tile and labelled field rows from pre-translated values.
- **Cards**
  - `CardDetail.vue` is a flat, bordered card shell with an optional heading block.
  - `CardInfo.vue` is an icon-tile info card with a gradient tile tinted by a theme accent.
  - `CardMaterialStat.vue` is a stat tile with a top border in the accent colour.
  - `FormCard.vue` is the skeleton for single-form pages. It has a width-constrained card, a `novalidate` form, a block submit button and an optional back link. Pages own their own layout.
- **Dialogs**
  - `DialogHost.vue` is mounted once by the layout. It renders the front entry of the dialog store's queue as a Vuetify `alertdialog`. Callers use `useDialogStore().confirm(...)` instead of rendering their own confirmation dialogs.
  - `DialogShell.vue` wraps `v-dialog` for form and step dialogs. It goes fullscreen on phones, is named by its heading for screen readers, and returns focus to the opener on close.
  - `SecretRevealModal.vue` is a blocking one-time secret display with a copy button. The user can only proceed after ticking an "I have saved this secret" checkbox.
  - `dialog-width.ts` defines the three named dialog width tiers.
- **Tables**
  - `DataTable.vue` is a generic wrapper over `v-data-table`. It converts `CoreDataTableHeader<T>` into Vuetify headers, forwards the `header.*` and `item.*` slots, and uses the accessible `TableLoadingBar`. Single-row selection and sorting are enabled only when the parent binds the matching `v-model` listener.
  - `data-table-headers.ts` holds the column type. It lives in its own file because `<script setup>` cannot export a `type`.
- **Translations**
  - `TranslationTabs.vue` is a presentational per-locale tab bar. It has error badges, a remove button for the active tab, and an add-language picker. The caller owns the per-locale data and its ordering.

## How it connects

- Components here depend on Vuetify (`v-card`, `v-dialog`, `v-data-table`) and on the dialog store (`useDialogStore`), which `DialogHost.vue` reads.
- The headers' `CoreDataTableHeader<T>` type and `TableLoadingBar` come from elsewhere in the UI kit.
- Feature modules consume these components: `ProductCreate`, `UserCreate`, the product and entity-translation screens, and every module that mints a machine credential. `SecretRevealModal.vue` follows the two-factor backup-codes pattern from the account module.
- The listed dependency-graph neighbours are the repository root and `scripts/audit/` and `scripts/mutation/`. Nothing in the evidence describes a runtime link to them, so they are most likely tooling that scans or tests this directory.

## Where to start

- `ItemDetailLayout.vue` shows how the detail-page pieces (hero, stat tiles, cards, aside) compose.
- `DialogHost.vue` and `DialogShell.vue` show the two dialog patterns: store-driven confirmations and caller-supplied form dialogs.

## Connected modules
```mermaid
flowchart LR
    m_src_ui_organisms["src/ui/organisms/"]
    m_scripts_audit["scripts/audit/<br/>40 files"]
    m_scripts_mutation["scripts/mutation/<br/>10 files"]
    m_src_ui_organisms --- m_scripts_audit
    m_src_ui_organisms --- m_scripts_mutation
    style m_src_ui_organisms stroke-width:3px
```

[[target-repo_ROOT|/ (repository root)]] · [[target-repo_scripts_audit|scripts/audit/]] · [[target-repo_scripts_mutation|scripts/mutation/]]

## Files
- `src/ui/organisms/CardDetail.vue` — A bare card shell that detail-page cards (`ItemDetailHero`, stat tiles, the main content card) render through. It wraps a flat, bordered `v-card` and optionally renders a heading block (title, subtitle, and an actions slot) above the content.
- `src/ui/organisms/CardInfo.vue` — An icon-tile info card for the UI kit. It shows a gradient square tinted with a theme accent, next to a title and a description. The only logic is picking the tile's gradient classes from the accent. The rest is layout.
- `src/ui/organisms/CardMaterialStat.vue` — A Vue single-file component that renders a stat tile: a title, a large headline value, and an optional subtitle. A colored top border, keyed to a theme accent, is the only logic. Everything else is layout.
- `src/ui/organisms/DataTable.vue` — A generic (`T extends object`) thin wrapper over Vuetify's `v-data-table`. It translates the app's `CoreDataTableHeader<T>` definitions into Vuetify headers, forwards the `header.*` and `item.*` slots the caller provides, and swaps in the accessible `TableLoadingBar`. It adds two opt-in behaviours, single-row selection and sorting. Each is enabled only when the parent has bound the matching `v-model` listener.
- `src/ui/organisms/DialogHost.vue` — A confirmation dialog host mounted once by the layout. It reads the front entry of the dialog store's queue and renders it as a Vuetify `alertdialog`. Components that need a confirmation call `useDialogStore().confirm(...)` instead of rendering their own dialog. This file is the single place that knows confirmations are Vuetify dialogs.
- `src/ui/organisms/DialogShell.vue` — A shared wrapper around Vuetify's `v-dialog` for form and step dialogs. It makes the dialog fullscreen on phones, names it by its own heading for screen readers, and returns focus to the opener when it closes. It renders no markup of its own beyond the `v-dialog`. The caller supplies the `v-card` and its content through the default slot.
- `src/ui/organisms/FormCard.vue` — A reusable card for single-form pages (e.g. `ProductCreate`, `UserCreate`). It provides the shared skeleton: a width-constrained card, a `novalidate` form, one block submit button, and an optional text link back. Each page supplies only its own fields and script. It is a sibling of `ItemDetailLayout` and does not wrap itself in `LayoutDefault`, because the page owns its layout.
- `src/ui/organisms/ItemDetailHero.vue` — The hero block at the top of a detail page. It shows the record's picture, or a fallback icon tile when the record type has no picture, next to the title, optional eyebrow and description. It is a Vue 3 `<script setup lang="ts">` component.
- `src/ui/organisms/ItemDetailLayout.vue` — Shared layout skeleton for entity detail/edit pages (product, order, user, etc.). It arranges a hero, an optional row of stat tiles, a main card with an optional aside, and optional page-level actions. It also sets a per-entity accent color through a CSS custom property.
- `src/ui/organisms/RecordAsideCard.vue` — The right-hand summary card of a detail or edit page. It renders an accent tile with the record's title and description, then one labelled row per entry in `fields`, then any extra content from the default slot. It knows nothing about the record. Labels and values arrive already translated and formatted, so any module can use it.
- `src/ui/organisms/SecretRevealModal.vue` — A blocking, one-time secret-reveal dialog. It shows a plaintext secret (e.g. a webhook subscription secret or a minted API key) exactly once, with a copy button, and only lets the user proceed after ticking an "I have saved this secret" checkbox. It is shared by every module that mints a machine credential; only the wording differs per call site. Its blocking, checkbox-only-exit design follows the two-factor backup-codes component in the account module.
- `src/ui/organisms/TranslationTabs.vue` — A presentational tab bar shared by every per-locale translation screen (product create/edit forms and the generic entity-translations screen). It shows one tab per open locale, an optional error badge per tab, a single remove button for the active tab, and an "add language" picker for locales not yet open. The caller owns the actual per-locale data and its ordering (see `useTranslationTabOrder`).
- `src/ui/organisms/data-table-headers.ts` — Defines the column definition type that `DataTable` accepts. It lives in its own module rather than as `<script setup>` exports because the column type is a union, and `<script setup>` allows an exported `interface` but not an exported `type`.
- `src/ui/organisms/dialog-width.ts` — Defines the three named dialog widths used across the app, so a dialog states which tier it belongs to instead of repeating a pixel value. It is intentionally not a `VDialog` default: some dialogs need a different width, and a default would hide which width a given call site gets.

---
[[target-repo_INDEX|← target-repo index]]
