---
source: src/modules/locales/routes.ts
source_sha256: b3ab9cc6e0dfb1cb69e8eda5ee552bf5177ba036e25ad3be982abf9350ad9001
context_sha256: 9a7dab59959dab3d13456adec93cebc49f37ba2576518554dfeca1363172dc6f
generated_at: 2026-12-14T10:44:38.987715+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/locales/routes.ts

## Purpose
Route table for the locales module: a plain array of `RouteRecordRaw` entries, each lazy-loading its view. The module registry splices it into the app router. It covers locale management screens and the generic entity-translations screen.

## Key elements
- **Default export**: an array typed via `satisfies RouteRecordRaw[]`, with these routes:
  - `locales` → `LocalesList`, the languages board (`src/modules/locales/views/LocalesList.vue`).
  - `locales/dictionary` → `LocalesDictionary`, the all-languages dictionary.
  - `locales/:tag` → `LocaleEntries`, one language's entries behind the board.
  - `locales/translations/:entityType/:id` → `EntityTranslations`, the generic translation screen.
- **Route meta**: every route sets `access: 'auth'`, a `can` permission tuple, and a `title` i18n key (for example `locales-list-page.page-title`).
  - The first three routes require `['update', 'Locale']`.
  - `EntityTranslations` requires `['read', 'Translation']`.
- All components are loaded with dynamic `import('./views/...')`.

## Relationships
- `src/modules/locales/module.ts` is the module definition that supplies this route table to the module registry. This file doesn't import it.
- `src/modules/locales/tests/routes.spec.ts` is the spec for this table.

## Notes
- The param is named `:tag`, not `:locale`. The parent route already owns `:locale` for the interface language, and a nested duplicate would silently shadow it in every guard.
- `locales/dictionary` is declared before `locales/:tag`. vue-router ranks static segments higher anyway, so the order is for readers. A language can't be registered with the literal tag "dictionary".
- `EntityTranslations` is gated on `read:Translation` rather than a product key. This keeps the permission separable, so a translations-only role could get in without `update:Product`. No shipped role has exactly that shape; `editor` carries both.
- Paths are relative (no leading slash), so they resolve under the parent route.
