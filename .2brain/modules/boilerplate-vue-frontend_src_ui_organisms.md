---
tags:
  - 2brain
  - 2brain/module
  - project/boilerplate-vue-frontend
type: module
module: src/ui/organisms/
files: 14
updated: 2026-12-24T04:35:59.228246+00:00
---

# src/ui/organisms/

## Purpose

`src/ui/organisms/` holds the shared, composed UI building blocks of the app. These are mostly Vue single-file components built on Vuetify: card shells, detail-page layout pieces, a data table wrapper, dialog infrastructure, and a few reusable widgets. Feature modules use them so that detail pages, single-form pages, dialogs and tables look and behave the same way. Each feature supplies its own data, and the organisms stay generic.

## Key parts

- **Detail-page layout**
  - `ItemDetailLayout.vue` is the skeleton for entity detail/edit pages. It arranges a hero, optional stat tiles, a main card with an optional aside, and optional page actions. It sets a per-entity accent through a CSS custom property.
  - `ItemDetailHero.vue` is the hero block with the record's picture, or a fallback icon tile, plus title, eyebrow and description.
  - `RecordAsideCard.vue` is the right-hand summary card. It shows an accent tile and labelled rows from `fields` that arrive already translated and formatted.
- **Cards**
  - `CardDetail.vue` is a flat, bordered card shell with an optional heading block (title, subtitle, actions slot).
  - `CardInfo.vue` is an icon-tile info card with a title and description, tinted by a theme accent.
  - `CardMaterialStat.vue` is a stat tile with a headline value and a colored top border keyed to an accent.
  - `FormCard.vue` is the card for single-form pages (the create pages). It holds the fields, one submit button and an optional back link.
- **Tables**
  - `DataTable.vue` is a generic wrapper over Vuetify's `v-data-table`. It translates `CoreDataTableHeader<T>` into Vuetify headers, forwards `header.*` and `item.*` slots, and uses the accessible `TableLoadingBar`. Single-row selection and sorting are enabled only when the parent binds the matching `v-model` listener.
  - `data-table-headers.ts` defines the column type `DataTable` accepts. It is a separate module because `<script setup>` can't export a `type`.
- **Dialogs**
  - `DialogHost.vue` is mounted once by the layout. It renders the front entry of the dialog store's queue as a Vuetify `alertdialog`, so components call `useDialogStore().confirm(...)` instead of rendering their own confirmation.
  - `DialogShell.vue` wraps `v-dialog` for form and step dialogs. It goes fullscreen on phones, is named by its own heading for screen readers, and returns focus to the opener on close.
  - `dialog-width.ts` defines the three named dialog width tiers.
  - `SecretRevealModal.vue` is a blocking one-time reveal of a plaintext secret, with a copy button. The user can only proceed after ticking an "I have saved this secret" checkbox. Modules that mint machine credentials (webhook secrets, API keys) share it.
- **Translations**
  - `TranslationTabs.vue` is a presentational per-locale tab bar. It has error badges, a remove button for the active tab and an "add language" picker. The caller owns the per-locale data and its ordering.

## How it connects

- The wiki's dependency graph links this module to the repository root and to `scripts/audit/` and `scripts/mutation/`. The provided material doesn't describe those relationships, so they are most likely repo-level tooling and configuration rather than runtime coupling.
- The documented runtime relationships are to other app modules:
  - `DialogHost` depends on the dialog store.
  - `DataTable` swaps in `TableLoadingBar`.
  - `SecretRevealModal` is modeled on the account module's two-factor backup-codes component.
  - `TranslationTabs` is used with `useTranslationTabOrder`.
  - Product, user, order and other feature views consume the layout, form and card components.

## Where to start

- `ItemDetailLayout.vue` shows how the hero, stat tiles, main card and aside fit together. Most of the cards here are used inside it.
- `DataTable.vue`, together with `data-table-headers.ts`, shows the opt-in `v-model` behavior and the column type. Read `DialogHost.vue` next if you need to understand how confirmations work.

## Connected modules
```mermaid
flowchart LR
    m_src_ui_organisms["src/ui/organisms/"]
    m_scripts_audit["scripts/audit/<br/>36 files"]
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
- `src/ui/organisms/DataTable.vue` — A generic (`T extends object`) thin wrapper over Vuetify's `v-data-table`. It translates the app's `CoreDataTableHeader<T>` definitions into Vuetify headers, forwards the `header.*` and `item.*` slots the caller provides, and swaps in the accessible `TableLoadingBar`. It adds two opt-in behaviours, single-row selection and sorting. Each is enabled only when the parent has bound the matching `v-model` listener.
- `src/ui/organisms/DialogHost.vue` — A confirmation dialog host mounted once by the layout. It reads the front entry of the dialog store's queue and renders it as a Vuetify `alertdialog`. Components that need a confirmation call `useDialogStore().confirm(...)` instead of rendering their own dialog. This file is the single place that knows confirmations are Vuetify dialogs.
- `src/ui/organisms/DialogShell.vue` — A shared wrapper around Vuetify's `v-dialog` for form and step dialogs. It makes the dialog fullscreen on phones, names it by its own heading for screen readers, and returns focus to the opener when it closes. It renders no markup of its own beyond the `v-dialog`. The caller supplies the `v-card` and its content through the default slot.
- `src/ui/organisms/FormCard.vue` — A Vue single-file component that renders the card used by single-form pages. It holds the fields, one submit button, and an optional text link back. It exists because the create pages (`ProductCreate`, `UserCreate`) shared the same skeleton, so each view now keeps only its own fields and script. It is a sibling of `ItemDetailLayout`. It deliberately does not use `LayoutDefault`, because the page owns its layout.
- `src/ui/organisms/ItemDetailHero.vue` — The hero block at the top of a detail page. It shows the record's picture, or a fallback icon tile when the record type has no picture, next to the title, optional eyebrow and description. It is a Vue 3 `<script setup lang="ts">` component.
- `src/ui/organisms/ItemDetailLayout.vue` — Shared layout skeleton for entity detail/edit pages (product, order, user, etc.). It arranges a hero, an optional row of stat tiles, a main card with an optional aside, and optional page-level actions. It also sets a per-entity accent color through a CSS custom property.
- `src/ui/organisms/RecordAsideCard.vue` — The right-hand summary card of a detail or edit page. It renders an accent tile with the record's title and description, then one labelled row per entry in `fields`, then any extra content from the default slot. It knows nothing about the record. Labels and values arrive already translated and formatted, so any module can use it.
- `src/ui/organisms/SecretRevealModal.vue` — A blocking, one-time secret-reveal dialog. It shows a plaintext secret (e.g. a webhook subscription secret or a minted API key) exactly once, with a copy button, and only lets the user proceed after ticking an "I have saved this secret" checkbox. It is shared by every module that mints a machine credential; only the wording differs per call site. Its blocking, checkbox-only-exit design follows the two-factor backup-codes component in the account module.
- `src/ui/organisms/TranslationTabs.vue` — A presentational tab bar shared by every per-locale translation screen (product create/edit forms and the generic entity-translations screen). It shows one tab per open locale, an optional error badge per tab, a single remove button for the active tab, and an "add language" picker for locales not yet open. The caller owns the actual per-locale data and its ordering (see `useTranslationTabOrder`).
- `src/ui/organisms/data-table-headers.ts` — Defines the column definition type that `DataTable` accepts. It lives in its own module rather than as `<script setup>` exports because the column type is a union, and `<script setup>` allows an exported `interface` but not an exported `type`.
- `src/ui/organisms/dialog-width.ts` — Defines the three named dialog widths used across the app, so a dialog states which tier it belongs to instead of repeating a pixel value. It is intentionally not a `VDialog` default: some dialogs need a different width, and a default would hide which width a given call site gets.

---
[[boilerplate-vue-frontend_INDEX|← boilerplate-vue-frontend index]]
