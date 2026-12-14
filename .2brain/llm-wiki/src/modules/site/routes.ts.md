---
source: src/modules/site/routes.ts
generated_at: 2026-12-14T08:27:29.913514+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/site/routes.ts

## Purpose
Defines the route table for the site module. It contributes two prose pages, the privacy page and the legal notice. According to the file's doc comment, these pages say who runs the site and what it leaves in a visitor's browser.

## Key elements
- **Default export**: an array of `RouteRecordRaw` entries, checked with `satisfies RouteRecordRaw[]`. It holds every route the module contributes.
  - `privacy` route: path `privacy`, name `staticPageRouteName('privacy')`, `meta.title` set to the i18n key `static-pages.privacy.title`. It lazy-loads `src/modules/site/views/PrivacyPage.vue`.
  - `legal` route: path `legal`, name `staticPageRouteName('legal')`, `meta.title` set to the i18n key `static-pages.legal.title`. It lazy-loads `src/modules/site/views/LegalPage.vue`.

## Relationships
- Its graph neighbor is `src/modules/site/module.ts`, the module's own file. This file only exports the route array. How `module.ts` consumes it is not visible here.
- Loads its two view components from the module's `views/` directory with dynamic imports.
- Uses the `staticPageRouteName` helper (imported from `@/infrastructure/static-pages.ts`) to build the route names.

## Notes
- Paths are relative (no leading slash), so they presumably sit under a parent route. The parent is not defined in this file.
- `meta.title` holds translation keys, not literal text.
- Each page's component is loaded on demand, so each gets its own code-split chunk.
