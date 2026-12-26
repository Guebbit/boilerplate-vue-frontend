---
source: src/app/views/Home.vue
source_sha256: 99be372ec9df78d01e47756c99b47f01b51e27dfdf85ea7f6d385696034b094a
context_sha256: f8d8861c5fef3a6dd24982f43c527a089b2c092b685dec33b94ff561396c91d6
generated_at: 2026-12-24T23:28:58.093676+00:00
model: claude-code:claude-sonnet-5-5
---

# src/app/views/Home.vue

## Purpose
The Home page view. It is an empty shell that renders whatever components modules contribute to the `home` slot. With no contributions, the page shows only the layout hero (`home-page.page-title`). In development builds it also renders a development panel.

## Key elements
- **`<script lang="ts">` block**: exports a default object with `name: 'HomePage'`. It gives the SFC a stable name for devtools and `<KeepAlive>`, because `<script setup>` cannot declare one.
- **`homeContributions`**: the result of `useSlot('home')`, imported from `@/kernel/slots.ts`. These are the components modules contribute to this page.
- **`DevelopmentPanel`**: an async component made with `defineAsyncComponent`. It loads `@/app/dev/DevelopmentPanel.vue` when `import.meta.env.DEV` is true and is `undefined` otherwise.
- **Template**: a `<div id="home-page">`. It renders each contribution with `<component :is>` in a `v-for` keyed by index, then the development panel if one is defined.

## Relationships
- `@/app/dev/DevelopmentPanel.vue`: lazily imported, in development only, and rendered after the module contributions.

## Notes
- The panel gate uses `import.meta.env.DEV` on its own, deliberately. Vite folds it to `false` at build time, so production bundles contain neither the panel nor its chunk.
- `HAS_PSEUDO_LOCALE` (`main.ts`) is deliberately not used for the gate. `build:e2e` turns the pseudo-locale on, and that build must not include the panel.
- Contributions are keyed by array index.
