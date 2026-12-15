---
source: docs/.vitepress/theme/MermaidDiagram.vue
source_sha256: c3c93eee79f42c55a081a974161dd48dcdba1f66f360e90e47f1c56ee6947d57
context_sha256: c3e24d8b7f600aa2f8e37278cc64e7e6f6aedf6a280ec80b29f0109b4ffb4ee8
generated_at: 2026-12-14T09:23:11.356725+00:00
model: claude-code:claude-sonnet-5-5
---

# docs/.vitepress/theme/MermaidDiagram.vue

## Purpose

A Vue single-file component that renders one Mermaid diagram inside the VitePress docs site. It takes the diagram source as a prop, draws it client-side as SVG, and redraws it when the site's light/dark appearance changes.

## Key elements

- **`code` prop** (`string`): the Mermaid fence source, URL-encoded by a markdown rule in `config.mts` so it can sit in an HTML attribute. It is decoded with `decodeURIComponent` before rendering.
- **`isDark`** (from VitePress `useData()`): selects Mermaid's `dark` theme when true and `neutral` otherwise. A `watch` on it triggers a re-render.
- **`host` ref**: the `<div class="mermaid">` the SVG is placed into. The `mermaid` class is what the zoom overlay and `custom.css` select on.
- **`render()`**: dynamically imports `mermaid`, initializes it, then renders the diagram. The SVG is parsed with `DOMParser` as `text/html` and swapped into the host with `replaceChildren`. It returns a promise that never rejects.
- **`renderCounter`**: guards against stale renders. A slower earlier render cannot overwrite a newer one, and it also makes each render's element id unique.
- **`idPrefix`**: a random per-component prefix so ids of different diagrams don't collide.
- **`unmounted` flag**: set in `onBeforeUnmount` so late renders stop touching the DOM.
- **Lifecycle**: `onMounted` triggers the first render.

## Relationships

- **`docs/.vitepress/theme/mermaid-options.ts`**: `mermaidOptions` is imported from it and spread first into the Mermaid initialization options. The component then overrides or adds `startOnLoad: false`, `suppressErrorRendering: true`, `securityLevel: 'strict'`, `layout: 'dagre'`, `look: 'classic'` and `theme`.
- **`docs/.vitepress/theme/index.ts`**: not imported here. As the theme entry in the same directory it presumably registers this component, but that is not visible in this file.
- **`src/infrastructure/utils/logger.ts`**: not imported here. Errors are reported directly to the browser console instead.

## Notes

- Mermaid is imported lazily inside `render()`, never at the top of the file, so the server-side build does not load it.
- `suppressErrorRendering: true` is set because Mermaid 12 otherwise leaves an error node on `document.body`. Failures are shown inside the host element instead, as `Diagram not drawn: <message>`, and are also logged to the console.
- `layout: 'dagre'` and `look: 'classic'` keep diagrams looking as they did on Mermaid 11, since Mermaid 12 defaults to ELK and the `neo` look.
- The SVG is parsed as HTML rather than XML because Mermaid's HTML labels (`<br>`, `<i>`) are not well-formed XML. The string is already sanitised under `securityLevel: 'strict'`.
- Mermaid is initialized again on every render, so each render picks up the current theme.
