---
tags:
  - 2brain
  - 2brain/module
  - project/target-repo
type: module
module: src/ui/organisms/
files: 14
updated: 2026-12-14T12:55:54.521370+00:00
---

# src/ui/organisms/

## Purpose

`src/ui/organisms/` holds the app's shared, composed UI building blocks: cards, page skeletons, dialogs, a data table and a per-locale tab bar. They sit above the basic Vuetify components. Views and feature modules use them so that detail pages, create forms, confirmations and tables look and behave the same everywhere. Most of these components are presentational. Callers supply data that is already translated and formatted.

## Key parts

- **Detail-page skeleton**
  - `ItemDetailLayout.vue` arranges a hero, optional stat tiles, a main card with an optional aside, and an optional actions row. It also sets the `--detail-accent` CSS variable, which descendants such as `ItemDetailHero` and `ItemDetailField` use for a per-entity accent.
  - `ItemDetailHero.vue` shows the picture or a fallback icon tile, plus title, eyebrow and description. The `hasImage` prop describes the record's type and is not inferred from `imageUrl`.
  - `RecordAsideCard.vue` is the right-hand summary card. It renders an accent tile, then label/value rows from `fields`, then a default slot.
- **Card primitives**
  - `CardDetail.vue` is a bordered, flat card shell with an optional heading (title, subtitle, actions slot).
  - `CardMaterialStat.vue` is a stat tile with a title, a headline value, an optional subtitle and an accent top border.
  - `CardInfo.vue` is an icon tile with a gradient accent, next to a title and a description.
  - `FormCard.vue` is the skeleton for single-form create pages. It has a fields slot, a block submit button and an optional back link.
- **Dialogs**
  - `DialogHost.vue` is mounted once by the layout. It renders the front entry of the dialog store's queue as a `role="alertdialog"` confirmation. Callers use `useDialogStore().confirm(...)` and never render a dialog themselves.
  - `DialogShell.vue` wraps `v-dialog` for form and step dialogs. It goes fullscreen on phones, is labelled by its heading, and returns focus to the opener on close. The caller supplies the `v-card`.
  - `SecretRevealModal.vue` is a blocking dialog that shows a plaintext secret exactly once, for example a webhook secret or an API key. Each call site supplies its own wording.
  - `dialog-width.ts` defines three named dialog widths. They are not a `VDialog` default, so each call site's width stays visible.
- **Tables**
  - `DataTable.vue` is a generic wrapper around `v-data-table`. It converts column definitions to Vuetify headers, forwards the `header.*` and `item.*` slots, and uses the accessible `TableLoadingBar`. It offers opt-in single-row selection and sorting. It has no pagination, because the footer is hidden and all items are shown.
  - `data-table-headers.ts` holds the `CoreDataTableHeader<T>` column type. It is a separate module because `<script setup>` can export an `interface` but not a `type`. A column that names a field the row lacks fails at compile time.
- **Localization**
  - `TranslationTabs.vue` is the per-locale tab bar used by the product create/edit forms and the generic entity-translations screen. It has an error badge per tab, an "add language" picker and a remove button for the active tab. The caller owns the per-locale data and its ordering (see `useTranslationTabOrder`).

## How it connects

The dependency graph links this module only to the repository root, `scripts/` and `scripts/audit/`. The source material doesn't describe those links, so I won't guess at them. Beyond that, the files describe these relationships:

- `DialogHost.vue` reads from the dialog store, and `SecretRevealModal.vue` is modeled on `src/modules/account/components/TwoFactorBackupCodes.vue`.
- Feature views (`ProductCreate`, `UserCreate` and the entity detail/edit pages) consume these components.
- Because labels and values arrive already formatted, any module can feed `RecordAsideCard.vue` or `SecretRevealModal.vue`.

## Where to start

- `ItemDetailLayout.vue`: it shows how the hero, stat tiles, main card, aside and accent variable fit together on a detail page.
- `DataTable.vue`, with `data-table-headers.ts`: this is the most logic-heavy component here, and it shows the type-safe column pattern.

## Connected modules
```mermaid
flowchart LR
    m_src_ui_organisms["src/ui/organisms/"]
    m_scripts["scripts/<br/>27 files"]
    m_scripts_audit["scripts/audit/<br/>39 files"]
    m_src_ui_organisms --- m_scripts
    m_src_ui_organisms --- m_scripts_audit
    style m_src_ui_organisms stroke-width:3px
```

[[target-repo_ROOT|/ (repository root)]] · [[target-repo_scripts|scripts/]] · [[target-repo_scripts_audit|scripts/audit/]]

## Files
- `src/ui/organisms/CardDetail.vue` — A bare card shell that detail-page cards render through. Examples are `ItemDetailHero`, stat tiles and the main content card. It wraps a bordered, flat `v-card` and can optionally render a heading block (title, subtitle and an actions slot) above the content. Detail and edit pages use that heading to open their main card.
- `src/ui/organisms/CardInfo.vue` — An icon-tile info card. It shows a square tile with a gradient background keyed to a theme accent, next to a title and a description. Its only logic is choosing the tile's accent classes. Everything else is layout.
- `src/ui/organisms/CardMaterialStat.vue` — A small stat tile built on Vuetify's `v-card`. It shows an uppercase title, a large headline value, and an optional subtitle. A colored top border is keyed to a theme accent. The border string is the only logic in the file, and the rest is layout.
- `src/ui/organisms/DataTable.vue` — A generic (`T extends object`) wrapper around Vuetify's `v-data-table`. It converts the app's `CoreDataTableHeader<T>` definitions into Vuetify headers and forwards the `header.*` and `item.*` slots that callers provide. It swaps in the accessible `TableLoadingBar` and adds two opt-in behaviours: single-row selection and sorting. Pagination is not handled here. The footer is always hidden and all items are shown (`items-per-page="-1"`).
- `src/ui/organisms/DialogHost.vue` — A confirmation dialog host that the layout mounts once. It reads the dialog store's queue and renders the front entry as a Vuetify `v-dialog` with `role="alertdialog"`. Components that need a confirmation call `useDialogStore().confirm(...)` and never render a dialog of their own. This file is the one place that knows confirmations are Vuetify dialogs, so restyling every "Are you sure?" means editing it.
- `src/ui/organisms/DialogShell.vue` — A thin wrapper around `v-dialog` that every form or step dialog sits in. It makes the dialog fullscreen on phones, labels it by its own heading for screen readers, and returns focus to the opener when it closes. It renders no markup of its own: the caller supplies the `v-card` and its content.
- `src/ui/organisms/FormCard.vue` — A reusable card for single-form pages. It renders the fields (via a slot), one block submit button, and an optional text link back. It exists because the create pages (`ProductCreate`, `UserCreate`) shared the same skeleton. Each view now keeps only its own fields and script. It is a sibling of `ItemDetailLayout`. It does not use `LayoutDefault`, because the page owns its layout.
- `src/ui/organisms/ItemDetailHero.vue` — The hero block at the top of a detail page. It shows the record's picture, or a fallback icon tile if the record's type has no picture. Beside it are the title, an optional eyebrow and a description. Whether a picture renders is decided by the `hasImage` prop, which describes the record's *type*. It is not inferred from `imageUrl`.
- `src/ui/organisms/ItemDetailLayout.vue` — Shared page skeleton for entity detail/edit pages (product, order, user, etc.). It arranges a hero, an optional row of stat tiles, a main card with an optional aside, and an optional actions row. It also sets the `--detail-accent` CSS variable so descendant components (`ItemDetailField`, `ItemDetailHero`, chips) pick up a per-entity accent color automatically.
- `src/ui/organisms/RecordAsideCard.vue` — The right-hand summary card of a detail or edit page. It renders an accent tile with the record's title and description, then one labelled row per entry in `fields`, then any extra content from the default slot. It knows nothing about the record. Labels and values arrive already translated and formatted, so any module can feed it.
- `src/ui/organisms/SecretRevealModal.vue` — A blocking dialog that shows a plaintext secret exactly once, for credentials that can't be retrieved again. Examples are a webhook subscription secret and a minted API key. The mechanism is shared across modules, and each call site supplies its own wording. It is modeled on `src/modules/account/components/TwoFactorBackupCodes.vue`.
- `src/ui/organisms/TranslationTabs.vue` — The shared per-locale tab bar used by the product create/edit forms and the generic entity-translations screen. It shows one tab per open locale, an optional error badge per tab, an "add language" picker for locales not yet open, and a single remove button that acts on the active tab. It is purely presentational. The caller owns the per-locale data and its ordering (see `useTranslationTabOrder`).
- `src/ui/organisms/data-table-headers.ts` — Defines the column definition type that the `DataTable` component takes. It lives in its own module because the column type is a union, and `<script setup>` accepts an exported `interface` but not an exported `type`. The file exists to make column keys type-safe: a column that names a field the row doesn't have is rejected at compile time, not silently rendered as empty cells.
- `src/ui/organisms/dialog-width.ts` — Defines the three named dialog widths used across the app. A dialog picks a tier by name instead of repeating a pixel value. It is deliberately not a `VDialog` default, because some dialogs need a different width and a default would hide which width a given call site gets.

---
[[target-repo_INDEX|← target-repo index]]
