---
source: docs/.vitepress/theme/MermaidDiagram.vue
source_sha256: c3c93eee79f42c55a081a974161dd48dcdba1f66f360e90e47f1c56ee6947d57
context_sha256: c3e24d8b7f600aa2f8e37278cc64e7e6f6aedf6a280ec80b29f0109b4ffb4ee8
generated_at: 2026-12-14T07:35:22.767260+00:00
model: claude-code:claude-sonnet-5-5
---

# docs/.vitepress/theme/MermaidDiagram.vue

## Purpose

A Vue single-file component that renders one Mermaid diagram inside the VitePress docs site. It takes the diagram source as a prop, draws it client-side as SVG, and redraws it when the site's light/dark appearance changes.

## Key elements

- **`code` prop**: the Mermaid fence source. It is URL-encoded by a markdown rule in `config.mts` so it can be written into an HTML attribute. The component calls `decodeURIComponent` on it before rendering.
- **`isDark`** (from VitePress `useData()`): selects Mermaid's `dark` theme, or `neutral` when light. A `watch` on it triggers a re-render.
- **`host` ref**: the `<div class="mermaid">` the SVG is placed into. The `mermaid` class is what the zoom overlay and `custom.css` select.
- **`render()`**: dynamically imports `mermaid`, initializes it, renders the source, and replaces the host's children with the resulting SVG. It never rejects.
  - Initialization spreads `mermaidOptions`, then forces `startOnLoad: false`, `suppressErrorRendering: true`, `securityLevel: 'strict'`, `layout: 'dagre'`, `look: 'classic'` and the theme.
  - The SVG string is parsed with `DOMParser` as `text/html`, not XML, because Mermaid's HTML labels such as `<br>` and `<i>` are not well-formed XML.
- **`renderCounter`**: increments on every render. It discards stale results from slower earlier renders and gives each render a unique element id.
- **`idPrefix`**: a random per-component prefix, so ids of two diagrams on a page don't collide.
- **`unmounted`**: set in `onBeforeUnmount` so a late render stops touching the DOM.
- **Error handling**: on failure, the error is logged to the browser console with the message `Mermaid diagram not drawn`, and the host shows `Diagram not drawn: <message>`, unless the render is stale or the component is gone.

## Relationships

- **`docs/.vitepress/theme/mermaid-options.ts`**: imported as `mermaidOptions` and spread into the Mermaid initialization. The component's own settings (listed above) override it.
- **`docs/.vitepress/theme/index.ts`**: not imported here. As a neighbor in the theme folder, it is presumably where the component is registered, but this file doesn't show that.
- **`src/infrastructure/utils/logger.ts`**: not used by this file. Errors are written directly to the browser console.

## Notes

- Mermaid is imported inside `render()`, never at module top level, so the server-side build doesn't load it. Rendering happens only in `onMounted` and on theme change.
- `suppressErrorRendering: true` avoids a Mermaid 12 problem: it otherwise leaves a temporary error node on `document.body`. The error is shown inside the host instead.
- `layout: 'dagre'` and `look: 'classic'` pin the Mermaid 11 appearance, because Mermaid 12 defaults to the ELK layout and the `neo` look.
- `securityLevel: 'strict'` sanitises labels and turns off `click` callbacks, which is why inserting the SVG into the DOM is considered safe here.
