---
tags:
  - 2brain
  - 2brain/module
  - project/target-repo
type: module
module: src/ui/organisms/
files: 14
updated: 2026-12-15T05:47:39.754506+00:00
---

# src/ui/organisms/

## Purpose

`src/ui/organisms/` holds the shared, multi-part UI building blocks that feature modules compose into pages. It contains the detail-page skeleton and its cards, a form-page card, dialog infrastructure, a Vuetify data table wrapper, and a few single-purpose widgets (secret reveal, translation tabs). Most components are presentational. They take already-translated and formatted data and know nothing about specific records.

## Key parts

- **Detail-page layout**
  - `ItemDetailLayout.vue` is the skeleton for entity detail and edit pages. It arranges a hero, optional stat tiles, a main card with an optional aside, and optional page actions. It sets a per-entity accent through a CSS custom property.
  - `ItemDetailHero.vue` is the top block, with a picture or fallback icon tile, a title, and an optional eyebrow and description.
  - `RecordAsideCard.vue` is the right-hand summary card, with an accent tile and labelled field rows.
  - `CardDetail.vue` is the bare card shell with an optional heading and actions slot. The hero, stat tiles and main content card render through it.
  - `CardMaterialStat.vue` is a stat tile with a title, a headline value and an accent-colored top border.
  - `CardInfo.vue` is an icon-tile info card.
- **Forms**
  - `FormCard.vue` is the shared skeleton for single-form create pages. It has a `novalidate` form, a block submit button and an optional link back. It does not use `LayoutDefault`, because the page owns its layout.
  - `TranslationTabs.vue` is the per-locale tab bar, with error badges, remove and add-language controls. The caller owns the per-locale data and its ordering.
- **Dialogs**
  - `DialogHost.vue` is mounted once by the layout. It renders the front of the dialog store's queue as a Vuetify `alertdialog`, so callers use `useDialogStore().confirm(...)` instead of rendering their own.
  - `DialogShell.vue` wraps `v-dialog` for form and step dialogs. It goes fullscreen on phones, is named by its heading for screen readers, and returns focus to the opener on close.
  - `dialog-width.ts` defines the three named dialog width tiers.
  - `SecretRevealModal.vue` is a blocking, one-time dialog for showing a minted secret. It has a copy button and requires an "I have saved this secret" checkbox before the user can continue.
- **Tables**
  - `DataTable.vue` is a generic wrapper over `v-data-table`. It maps `CoreDataTableHeader<T>` to Vuetify headers, forwards the caller's `header.*` and `item.*` slots, and uses `TableLoadingBar`. Single-row selection and sorting turn on only when the parent binds the matching `v-model`.
  - `data-table-headers.ts` defines the column type. It is a separate module because `<script setup>` cannot export a `type`.

## How it connects

- The listed dependencies are the repository root and `scripts/audit/` and `scripts/mutation/`. This page has no evidence of how those relate to individual components, so no relationship is described beyond them being connected in the dependency graph. These are most likely tooling or config links rather than runtime imports.
- Within the UI, feature modules supply the data and wording. Examples are product, order and user pages, and the account module whose backup-codes component `SecretRevealModal` follows.
- `DialogHost` depends on the dialog store, and `DataTable` depends on `TableLoadingBar` and the app's `CoreDataTableHeader` type.

## Where to start

- `ItemDetailLayout.vue`, to see how the detail-page pieces fit together (hero, stat tiles, main card, aside).
- `DialogHost.vue` together with `DialogShell.vue`, to see the two dialog patterns (store-driven confirmations versus caller-owned form dialogs).

## Connected modules
```mermaid
flowchart LR
    m_src_ui_organisms["src/ui/organisms/"]
    m_scripts_audit["scripts/audit/<br/>40 files"]
    m_scripts_mutation["scripts/mutation/<br/>5 files"]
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
- `src/ui/organisms/FormCard.vue` — A presentational card for single-form pages: it wraps the fields, one submit button, and an optional text link back. It exists so create-style pages (the header names `ProductCreate` and `UserCreate`) can share the same skeleton (card width, `novalidate` form, block submit button, centred link under it) and keep only their own fields and script. It is a sibling of `ItemDetailLayout` and does not use `LayoutDefault`, because the page owns its layout.
- `src/ui/organisms/ItemDetailHero.vue` — The hero block at the top of a detail page. It shows the record's picture, or a fallback icon tile when the record type has no picture, next to the title, optional eyebrow and description. It is a Vue 3 `<script setup lang="ts">` component.
- `src/ui/organisms/ItemDetailLayout.vue` — Shared layout skeleton for entity detail/edit pages (product, order, user, etc.). It arranges a hero, an optional row of stat tiles, a main card with an optional aside, and optional page-level actions. It also sets a per-entity accent color through a CSS custom property.
- `src/ui/organisms/RecordAsideCard.vue` — The right-hand summary card of a detail or edit page. It renders an accent tile with the record's title and description, then one labelled row per entry in `fields`, then any extra content from the default slot. It knows nothing about the record. Labels and values arrive already translated and formatted, so any module can use it.
- `src/ui/organisms/SecretRevealModal.vue` — A blocking, one-time secret-reveal dialog. It shows a plaintext secret (e.g. a webhook subscription secret or a minted API key) exactly once, with a copy button, and only lets the user proceed after ticking an "I have saved this secret" checkbox. It is shared by every module that mints a machine credential; only the wording differs per call site. Its blocking, checkbox-only-exit design follows the two-factor backup-codes component in the account module.
- `src/ui/organisms/TranslationTabs.vue` — A presentational tab bar shared by every per-locale translation screen (product create/edit forms and the generic entity-translations screen). It shows one tab per open locale, an optional error badge per tab, a single remove button for the active tab, and an "add language" picker for locales not yet open. The caller owns the actual per-locale data and its ordering (see `useTranslationTabOrder`).
- `src/ui/organisms/data-table-headers.ts` — Defines the column definition type that `DataTable` accepts. It lives in its own module rather than as `<script setup>` exports because the column type is a union, and `<script setup>` allows an exported `interface` but not an exported `type`.
- `src/ui/organisms/dialog-width.ts` — Defines the three named dialog widths used across the app, so a dialog states which tier it belongs to instead of repeating a pixel value. It is intentionally not a `VDialog` default: some dialogs need a different width, and a default would hide which width a given call site gets.

---
[[target-repo_INDEX|← target-repo index]]
