---
source: src/modules/site/routes.ts
source_sha256: 8346fedee2e18c17f52d79f9cbfa0f9c9f844f12745182f15bc741a76bd505da
context_sha256: 217220c9a86d2ddfe8f933f8a9e484d91b9616da59d31b2d47cb9d3f02ba5b5d
generated_at: 2026-12-14T11:09:52.671979+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/site/routes.ts

## Purpose
Defines the route table for the site module. It contributes two prose pages, the privacy page and the legal notice, which state who runs the site and what it leaves in a visitor's browser.

## Key elements
- **Default export**: an array of `RouteRecordRaw` entries, checked with `satisfies RouteRecordRaw[]`. It contains two routes:
  - `privacy`: path `privacy`, lazy-loads `src/modules/site/views/PrivacyPage.vue`, title key `static-pages.privacy.title`.
  - `legal`: path `legal`, lazy-loads `src/modules/site/views/LegalPage.vue`, title key `static-pages.legal.title`.
- Each route's `name` comes from `staticPageRouteName('privacy' | 'legal')`, imported from `src/infrastructure/static-pages.ts`.
- Each route's `meta.title` is an i18n-style key, not literal text.

## Relationships
- `src/modules/site/module.ts` is the module's entry point and is its graph neighbor. This file only exports the route array. How `module.ts` consumes it is not visible here.

## Notes
- Paths are relative (`privacy`, `legal`, with no leading slash), so they presumably resolve under a parent route that mounts the module's routes. This file does not show that parent.
- Views are loaded with dynamic `import()`, so each page is code-split.
- `vue-router` is imported only for the `RouteRecordRaw` type.
- To add another static page, follow the existing pattern: use `staticPageRouteName(...)`, add a `meta.title` key, and lazy-load a view.
