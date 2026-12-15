---
source: src/modules/site/routes.ts
source_sha256: 8346fedee2e18c17f52d79f9cbfa0f9c9f844f12745182f15bc741a76bd505da
context_sha256: 217220c9a86d2ddfe8f933f8a9e484d91b9616da59d31b2d47cb9d3f02ba5b5d
generated_at: 2026-12-15T05:22:25.466034+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/site/routes.ts

## Purpose
Defines the site module's route table: two prose pages, the privacy page and the legal notice. These pages say who runs the site and what it leaves in a visitor's browser. The file default-exports the routes so the module can contribute them to the app's router.

## Key elements
- **Default export**: an array of `RouteRecordRaw` entries, checked with `satisfies RouteRecordRaw[]`.
  - `privacy` route: path `privacy`, name `staticPageRouteName('privacy')`, title key `static-pages.privacy.title`. It lazy-loads `src/modules/site/views/PrivacyPage.vue`.
  - `legal` route: path `legal`, name `staticPageRouteName('legal')`, title key `static-pages.legal.title`. It lazy-loads `src/modules/site/views/LegalPage.vue`.
- **`staticPageRouteName`**: imported from `src/infrastructure/static-pages.ts`. It generates the route names.

## Relationships
- `src/modules/site/module.ts` is the module's entry point. It is the likely consumer of this route table, but that wiring isn't visible in this file.

## Notes
- Paths are relative (`privacy`, `legal`, with no leading slash). They are presumably nested under a parent route that the consumer provides.
- `meta.title` holds i18n keys, not literal text.
- The page components are loaded on demand through dynamic `import()`.
