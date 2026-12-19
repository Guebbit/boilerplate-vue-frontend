---
tags:
  - 2brain
  - 2brain/module
  - project/target-repo
type: module
module: src/ui/organisms/
files: 14
updated: 2026-12-19T06:55:28.179061+00:00
---

# src/ui/organisms/

## Purpose

`src/ui/organisms/` holds the app's shared, composed UI building blocks, mostly Vuetify-based. They sit above the basic atoms and are reused by feature modules. They cover three areas: the page skeleton for detail, edit and create pages, the cards and tiles that fill those pages, and the shared dialog and table machinery. The components are largely presentational. Callers supply already-translated and formatted data and own any per-record state.

## Key parts

- **Detail-page skeleton**
  - `ItemDetailLayout.vue` arranges the hero, optional stat tiles, main card with optional aside, and optional actions row. It sets the `--detail-accent` CSS variable, which `ItemDetailField`, `ItemDetailHero` and chips pick up.
  - `ItemDetailHero.vue` shows the record's picture, or a fallback icon tile, with the title, optional eyebrow and description. The `hasImage` prop describes the record's type and is not inferred from `imageUrl`.
  - `FormCard.vue` is the card for single-form pages (such as `ProductCreate` and `UserCreate`). It holds the fields, one submit button and an optional text link. It does not use `LayoutDefault`.
- **Cards and tiles**
  - `CardDetail.vue` is the bare bordered card shell, with an optional heading block (title, subtitle, actions slot).
  - `CardInfo.vue` is an icon tile with a title and description.
  - `CardMaterialStat.vue` is a stat tile with a title, headline value, optional subtitle, and a top border keyed to a theme accent.
  - `RecordAsideCard.vue` is the right-hand summary card. It shows an accent tile, title and description, labelled field rows, and a default slot for extra content. It knows nothing about the record.
- **Dialogs**
  - `DialogHost.vue` is mounted once by the layout. It renders the front entry of the dialog store's queue as an `alertdialog`. Components call `useDialogStore().confirm(...)` instead of rendering their own confirmation.
  - `DialogShell.vue` wraps `v-dialog` for form and step dialogs. It goes fullscreen on phones, labels the dialog by its heading, and restores focus on close. The caller supplies the `v-card`.
  - `SecretRevealModal.vue` is a blocking dialog that shows a plaintext secret once (for example a webhook secret or an API key). Each call site supplies its own wording.
  - `dialog-width.ts` defines three named dialog width tiers.
- **Tables**
  - `DataTable.vue` is a generic wrapper around `v-data-table`. It converts `CoreDataTableHeader<T>` columns to Vuetify headers and forwards the `header.*` and `item.*` slots. It adds opt-in single-row selection and sorting, and uses `TableLoadingBar`. It has no pagination: the footer is hidden and all items are shown.
  - `data-table-headers.ts` defines the column type, so a column naming a missing row field fails at compile time. It is a separate file because `<script setup>` can export an `interface` but not a `type`.
- **Forms**
  - `TranslationTabs.vue` is the per-locale tab bar, with an optional error badge per tab, an add-language picker and a remove button for the active tab. The caller owns the per-locale data and its ordering (`useTranslationTabOrder`).

## How it connects

The listed dependencies are the repository root and `scripts/audit/` and `scripts/mutation/`. The provided material doesn't show any code-level link to these. The root is presumably just the build and config context, and the two script directories are likely tooling that scans or tests this code. The relationships that are documented sit inside the app:

- Feature modules (product, user, order, account and others) consume these components and feed them data.
- `DialogHost` depends on the dialog store.
- `SecretRevealModal` is modeled on `src/modules/account/components/TwoFactorBackupCodes.vue`.
- `ItemDetailLayout` sets `--detail-accent` for `ItemDetailField`, which lives elsewhere.

## Where to start

- `ItemDetailLayout.vue` shows how a detail page is composed from the hero, tiles, main card and aside.
- `DialogHost.vue`, read with `DialogShell.vue`, shows how the app handles confirmations versus form dialogs.

## Connected modules
```mermaid
flowchart LR
    m_src_ui_organisms["src/ui/organisms/"]
    m_scripts_audit["scripts/audit/<br/>39 files"]
    m_scripts_mutation["scripts/mutation/<br/>10 files"]
    m_src_ui_organisms --- m_scripts_audit
    m_src_ui_organisms --- m_scripts_mutation
    style m_src_ui_organisms stroke-width:3px
```

[[target-repo_ROOT|/ (repository root)]] · [[target-repo_scripts_audit|scripts/audit/]] · [[target-repo_scripts_mutation|scripts/mutation/]]

## Files
- `src/ui/organisms/CardDetail.vue` — A bare card shell that detail-page cards render through. Examples are `ItemDetailHero`, stat tiles and the main content card. It wraps a bordered, flat `v-card` and can optionally render a heading block (title, subtitle and an actions slot) above the content. Detail and edit pages use that heading to open their main card.
- `src/ui/organisms/CardInfo.vue` — An icon-tile info card: a square tile with a gradient background keyed to a theme accent, next to a title and a description. The only logic is choosing the tile's accent classes; everything else is layout.
- `src/ui/organisms/CardMaterialStat.vue` — A small stat tile built on Vuetify's `v-card`. It shows an uppercase title, a large headline value, and an optional subtitle. A colored top border is keyed to a theme accent. The border string is the only logic in the file, and the rest is layout.
- `src/ui/organisms/DataTable.vue` — A generic (`T extends object`) wrapper around Vuetify's `v-data-table`. It converts the app's `CoreDataTableHeader<T>` definitions into Vuetify headers and forwards the `header.*` and `item.*` slots that callers provide. It swaps in the accessible `TableLoadingBar` and adds two opt-in behaviours: single-row selection and sorting. Pagination is not handled here. The footer is always hidden and all items are shown (`items-per-page="-1"`).
- `src/ui/organisms/DialogHost.vue` — A confirmation dialog host that the layout mounts once. It reads the dialog store's queue and renders the front entry as a Vuetify `v-dialog` with `role="alertdialog"`. Components that need a confirmation call `useDialogStore().confirm(...)` and never render a dialog of their own. This file is the one place that knows confirmations are Vuetify dialogs, so restyling every "Are you sure?" means editing it.
- `src/ui/organisms/DialogShell.vue` — A thin wrapper around `v-dialog` that every form or step dialog sits in. It makes the dialog fullscreen on phones, labels it by its own heading for screen readers, and returns focus to the opener when it closes. It renders no markup of its own: the caller supplies the `v-card` and its content.
- `src/ui/organisms/FormCard.vue` — A Vue single-file component that renders the card for a single-form page: the fields, one submit button, and an optional text link back. It exists because the create pages (`ProductCreate`, `UserCreate`) shared the same skeleton (card width, `novalidate` form, block submit button, centred text link) and differed only in their fields. It is a sibling of `ItemDetailLayout` and deliberately does not use `LayoutDefault`, because the page owns its layout.
- `src/ui/organisms/ItemDetailHero.vue` — The hero block at the top of a detail page. It shows the record's picture, or a fallback icon tile if the record's type has no picture. Beside it are the title, an optional eyebrow and a description. Whether a picture renders is decided by the `hasImage` prop, which describes the record's *type*. It is not inferred from `imageUrl`.
- `src/ui/organisms/ItemDetailLayout.vue` — Shared page skeleton for entity detail/edit pages (product, order, user, etc.). It arranges a hero, an optional row of stat tiles, a main card with an optional aside, and an optional actions row. It also sets the `--detail-accent` CSS variable so descendant components (`ItemDetailField`, `ItemDetailHero`, chips) pick up a per-entity accent color automatically.
- `src/ui/organisms/RecordAsideCard.vue` — The right-hand summary card of a detail or edit page. It renders an accent tile with the record's title and description, then one labelled row per entry in `fields`, then any extra content from the default slot. It knows nothing about the record. Labels and values arrive already translated and formatted, so any module can feed it.
- `src/ui/organisms/SecretRevealModal.vue` — A blocking dialog that shows a plaintext secret exactly once, for credentials that can't be retrieved again. Examples are a webhook subscription secret and a minted API key. The mechanism is shared across modules, and each call site supplies its own wording. It is modeled on `src/modules/account/components/TwoFactorBackupCodes.vue`.
- `src/ui/organisms/TranslationTabs.vue` — The shared per-locale tab bar used by the product create/edit forms and the generic entity-translations screen. It shows one tab per open locale, an optional error badge per tab, an "add language" picker for locales not yet open, and a single remove button that acts on the active tab. It is purely presentational. The caller owns the per-locale data and its ordering (see `useTranslationTabOrder`).
- `src/ui/organisms/data-table-headers.ts` — Defines the column definition type that the `DataTable` component takes. It lives in its own module because the column type is a union, and `<script setup>` accepts an exported `interface` but not an exported `type`. The file exists to make column keys type-safe: a column that names a field the row doesn't have is rejected at compile time, not silently rendered as empty cells.
- `src/ui/organisms/dialog-width.ts` — Defines the three named dialog widths used across the app. A dialog picks a tier by name instead of repeating a pixel value. It is deliberately not a `VDialog` default, because some dialogs need a different width and a default would hide which width a given call site gets.

---
[[target-repo_INDEX|← target-repo index]]
