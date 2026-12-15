---
source: src/app/views/Home.vue
generated_at: 2026-12-14T09:53:59.915198+00:00
model: claude-code:claude-sonnet-5-5
---

# src/app/views/Home.vue

## Purpose
The Home page view. It is an empty shell that renders whatever components modules contribute to the `home` slot. With no contributions, the page shows only the layout hero (`home-page.page-title`). In development builds it also renders the development panel.

## Key elements
- **Named script block** (`export default { name: 'HomePage' }`): gives the SFC a stable `name` for devtools and `<KeepAlive>`. It is needed because `<script setup>` cannot declare a name.
- **`homeContributions`**: the result of `useSlot('home')` (imported from `@/kernel/slots.ts`). It holds the components modules contribute to this page.
- **`DevelopmentPanel`**: an async component (`defineAsyncComponent`) that lazy-loads `@/app/dev/DevelopmentPanel.vue` when `import.meta.env.DEV` is true. Otherwise it is `undefined`.
- **Template**: a `<div id="home-page">` containing a `<component :is>` for each contribution (keyed by index), followed by the development panel if defined.

## Relationships
- `@/app/dev/DevelopmentPanel.vue`: loaded through a dynamic `import()` only in development. It is rendered after the slot contributions.

## Notes
- The dev-only gate uses `import.meta.env.DEV` on purpose. Vite folds it to `false` at build time, so production bundles contain neither the panel nor its chunk.
- `HAS_PSEUDO_LOCALE` (from `main.ts`) is deliberately not used for the gate. The `build:e2e` build enables the pseudo-locale, and that build must not include the panel.
- Contributions are keyed by their index in the slot list, not by an identifier.
