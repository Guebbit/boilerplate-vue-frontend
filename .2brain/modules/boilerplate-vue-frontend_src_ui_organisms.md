---
tags:
  - 2brain
  - 2brain/module
  - project/boilerplate-vue-frontend
type: module
module: src/ui/organisms/
files: 14
updated: 2026-12-29T06:26:02.239607+00:00
---

# src/ui/organisms/

## Purpose

`src/ui/organisms/` holds the shared, mid-level Vue building blocks that feature pages are assembled from. It contains page skeletons for detail and edit screens, form and detail cards, dialog infrastructure, a generic data table and a translation tab bar. These components are presentational. Callers pass in already translated and formatted data, and they own their own state and logic.

## Key parts

- **Detail-page skeleton**
  - `ItemDetailLayout.vue` arranges the hero, optional stat tiles, main card, optional aside and optional page actions. It sets the `--detail-accent` CSS variable and shows an error with a retry button if the record failed to load.
  - `ItemDetailHero.vue` shows the record's picture or a fallback icon tile, plus the title, an optional eyebrow and a description. The `hasImage` prop decides whether a picture renders. It is not inferred from `imageUrl`.
  - `RecordAsideCard.vue` is the right-hand summary card. It shows an accent tile, then labelled rows from `fields`, then any slot content.
- **Cards**
  - `CardDetail.vue` is a bordered, flat card shell with an optional heading block (title, subtitle, actions).
  - `CardInfo.vue` is an icon tile with a title and a description.
  - `CardMaterialStat.vue` is a stat tile with a title, a headline value, an optional subtitle and a colored top border.
  - `FormCard.vue` is the skeleton for single-form pages such as create pages. It has a width-limited card, a `novalidate` form, a block submit button and an optional back link. It deliberately doesn't use `LayoutDefault`.
- **Dialogs**
  - `DialogHost.vue` is mounted once by the layout. It renders the front entry of the dialog store's queue as an `alertdialog`. Components request confirmations through `useDialogStore().confirm(...)` and don't render their own.
  - `DialogShell.vue` wraps `v-dialog` for form and step dialogs. It goes fullscreen on phones, is named by its own heading, returns focus to the opener and clears the form notice on close.
  - `SecretRevealModal.vue` shows a plaintext secret with a copy button. It is open exactly while the `secret` prop is set, and it owns its own `DialogShell`.
  - `dialog-width.ts` defines the three named dialog width tiers.
- **Data table**
  - `DataTable.vue` is a generic wrapper around `v-data-table`. It converts `CoreDataTableHeader<T>` columns into Vuetify headers, uses the accessible `TableLoadingBar`, offers opt-in single-row selection and sorting, and announces the result count to screen readers.
  - `data-table-headers.ts` defines the column type. It lives in its own module because `<script setup>` can't export a `type`. Columns that name a field the row lacks fail at compile time.
- **Translations**
  - `TranslationTabs.vue` is the per-locale tab bar. The fallback locale comes first and can't be removed. It can show error-count badges and has an "add language" picker. One remove button acts on the active tab. The caller owns the per-locale data and its ordering.

## How it connects

The listed dependencies are the repository root, `scripts/audit/` and `scripts/mutation/`. The provided evidence doesn't describe any specific code-level relationship with them. They are presumably build, audit and mutation-testing tooling that treats this directory as ordinary source.

What the file descriptions do show:
- The components depend on Vuetify (`v-card`, `v-dialog`, `v-data-table`).
- `DialogHost.vue` reads the dialog store.
- `TableLoadingBar` is used by `DataTable.vue`.
- `useTranslationTabOrder` is referenced from `TranslationTabs.vue`.
- Feature pages such as product, order and user pages consume the layouts, cards and dialogs.

## Where to start

- `ItemDetailLayout.vue`: shows how the detail-page pieces (hero, stat tiles, main card, aside) fit together.
- `DialogHost.vue` together with `DialogShell.vue`: explains the two dialog paths, store-driven confirmations and caller-supplied form dialogs.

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
- `src/ui/organisms/CardDetail.vue` — A bare card shell that detail-page cards render through. Examples are `ItemDetailHero`, stat tiles and the main content card. It wraps a bordered, flat `v-card` and can optionally render a heading block (title, subtitle and an actions slot) above the content. Detail and edit pages use that heading to open their main card.
- `src/ui/organisms/CardInfo.vue` — An icon-tile info card: a square tile with a gradient background keyed to a theme accent, next to a title and a description. The only logic is choosing the tile's accent classes; everything else is layout.
- `src/ui/organisms/CardMaterialStat.vue` — A small stat tile built on Vuetify's `v-card`. It shows an uppercase title, a large headline value, and an optional subtitle. A colored top border is keyed to a theme accent. The border string is the only logic in the file, and the rest is layout.
- `src/ui/organisms/DataTable.vue` — A generic (`T extends object`) wrapper around Vuetify's `v-data-table`. It converts the app's `CoreDataTableHeader<T>` definitions into Vuetify headers, forwards the slots the caller provides, and replaces the loading bar with the accessible `TableLoadingBar`. It adds two opt-in behaviours, single-row selection and sorting. It also announces the result count to screen readers.
- `src/ui/organisms/DialogHost.vue` — A confirmation dialog host that the layout mounts once. It reads the dialog store's queue and renders the front entry as a Vuetify `v-dialog` with `role="alertdialog"`. Components that need a confirmation call `useDialogStore().confirm(...)` and never render a dialog of their own. This file is the one place that knows confirmations are Vuetify dialogs, so restyling every "Are you sure?" means editing it.
- `src/ui/organisms/DialogShell.vue` — A shared wrapper around `v-dialog` for form and step dialogs. It makes the dialog fullscreen on phones, names it by its own heading for screen readers, returns focus to the opener on close, and clears the form notice when the dialog closes. It renders no markup of its own. The caller supplies the `v-card` and its content through the slot.
- `src/ui/organisms/FormCard.vue` — A presentational card for single-form pages (e.g. create pages such as `ProductCreate` and `UserCreate`). It provides the shared skeleton: a width-limited card, a `novalidate` form, a block submit button, and an optional centred text link back. Each page supplies only its own fields and logic. It is a sibling of `ItemDetailLayout` and deliberately does not use `LayoutDefault`, so it can sit inside pages that already have a layout.
- `src/ui/organisms/ItemDetailHero.vue` — The hero block at the top of a detail page. It shows the record's picture, or a fallback icon tile if the record's type has no picture. Beside it are the title, an optional eyebrow and a description. Whether a picture renders is decided by the `hasImage` prop, which describes the record's *type*. It is not inferred from `imageUrl`.
- `src/ui/organisms/ItemDetailLayout.vue` — Shared skeleton for entity detail/edit pages (product, order, user, etc.). It arranges a hero, optional stat tiles, a main card, an optional aside, and optional page-level actions. It also sets the `--detail-accent` CSS variable so detail fields, hero and chips inside it pick up the per-entity accent color. If the record failed to load, it shows an error with a retry button in place of the cards.
- `src/ui/organisms/RecordAsideCard.vue` — The right-hand summary card of a detail or edit page. It renders an accent tile with the record's title and description, then one labelled row per entry in `fields`, then any extra content from the default slot. It knows nothing about the record. Labels and values arrive already translated and formatted, so any module can feed it.
- `src/ui/organisms/SecretRevealModal.vue` — A shared dialog that shows a plaintext secret (webhook subscription secret, minted API key, personal token, etc.) with a copy button. It owns its `DialogShell` and is open exactly while the `secret` prop is set. Callers supply the wording; the default slot holds any extra content shown beneath the secret.
- `src/ui/organisms/TranslationTabs.vue` — A presentational tab bar shared by every per-locale translation screen (the product create/edit forms and the generic entity-translations screen). It shows one tab per open locale, with the fallback locale first and not removable. It can show an error-count badge on each tab. It has an "add language" picker for active locales that aren't open yet, and one remove button that acts on the active tab. The caller owns the per-locale data and its ordering (see `useTranslationTabOrder`).
- `src/ui/organisms/data-table-headers.ts` — Defines the column definition type that the `DataTable` component takes. It lives in its own module because the column type is a union, and `<script setup>` accepts an exported `interface` but not an exported `type`. The file exists to make column keys type-safe: a column that names a field the row doesn't have is rejected at compile time, not silently rendered as empty cells.
- `src/ui/organisms/dialog-width.ts` — Defines the three named dialog widths used across the app. A dialog picks a tier by name instead of repeating a pixel value. It is deliberately not a `VDialog` default, because some dialogs need a different width and a default would hide which width a given call site gets.

---
[[boilerplate-vue-frontend_INDEX|← boilerplate-vue-frontend index]]
