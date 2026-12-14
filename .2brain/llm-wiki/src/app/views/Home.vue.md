---
source: src/app/views/Home.vue
source_sha256: 99be372ec9df78d01e47756c99b47f01b51e27dfdf85ea7f6d385696034b094a
context_sha256: f8d8861c5fef3a6dd24982f43c527a089b2c092b685dec33b94ff561396c91d6
generated_at: 2026-12-14T08:06:05.461904+00:00
model: claude-code:claude-sonnet-5-5
---

# src/app/views/Home.vue

## Purpose
The Home page view. It is an empty shell that renders whatever components modules contribute to the `home` slot. With no contributions, the page shows only the layout hero (`home-page.page-title`). In development builds it also renders a development panel.

## Key elements
- **Named script block** – a plain `<script>` exporting `{ name: 'HomePage' }`. This gives the SFC a stable name for devtools and `<KeepAlive>`, because `<script setup>` cannot declare one.
- **`homeContributions`** – the result of `useSlot('home')` (imported from `src/kernel/slots.ts`). The template iterates over it and renders each entry with `<component :is>`, keyed by index.
- **`DevelopmentPanel`** – an async component (`defineAsyncComponent`) when `import.meta.env.DEV` is true, otherwise `undefined`. The template renders it only if it is defined.
- **Template** – a `<div id="home-page">` wrapping the slot contributions, followed by the optional development panel.

## Relationships
- **`@/app/dev/DevelopmentPanel.vue`** – lazily imported with a dynamic `import()` and rendered at the end of the page, in development only.

## Notes
- The dev-only gate is `import.meta.env.DEV` alone, on purpose. Vite folds it to `false` at build time, so production bundles contain neither the panel nor its chunk.
- `HAS_PSEUDO_LOCALE` (`main.ts`) is deliberately not used for the gate. `build:e2e` turns the pseudo-locale on, and that build must not include the panel.
- Contributions are keyed by array index, so their order is significant.
