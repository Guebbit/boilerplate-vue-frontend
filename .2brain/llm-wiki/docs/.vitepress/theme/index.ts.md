---
source: docs/.vitepress/theme/index.ts
source_sha256: 3e6a44f7d7238b096b8dfa3a54638a43ef2c5999957e16ea88d919a6e1728fc1
context_sha256: c092dd6e012d83ebd48033cd538a11d27eb45fbe9fa8f8d9d4fa614dabee53a1
generated_at: 2026-12-14T07:35:35.124327+00:00
model: claude-code:claude-sonnet-5-5
---

# docs/.vitepress/theme/index.ts

## Purpose
VitePress custom theme entry point. It extends the default VitePress theme, registers the `MermaidDiagram` component globally, and adds a click-to-zoom overlay for rendered Mermaid diagrams in the docs.

## Key elements
- **Default export** – theme object with `extends: DefaultTheme` and an `enhanceApp` hook.
- **`enhanceApp({ app })`** – registers `MermaidDiagram` via `app.component(...)`. In the browser only, it starts a `MutationObserver` on `document.documentElement` (`childList`, `subtree`) that calls `attachToUnprocessed` on DOM changes.
- **`attachToUnprocessed()`** – finds `.vp-doc .mermaid` elements that contain an `<svg>` and have no `data-zoom-attached` flag. It sets the flag and adds a click listener that calls `openOverlay`.
- **`openOverlay(container)`** – clones the container's SVG into a `div.mermaid-zoom-overlay` (`role="dialog"`, with an aria-label), appended to `document.body`. The clone has its `width`/`height` attributes and inline styles cleared. It adds the `mermaid-zoom-active` class to `body` and the `mermaid-zoom-overlay--visible` class to the overlay after a forced reflow so the CSS transition plays.
- **`close()` (inner)** – removes the visible class and the body class, unregisters the `keydown` listener, and removes the overlay. A `closing` flag makes repeat calls no-ops.
- **`OVERLAY_FADE_FALLBACK_MS`** (400) – timeout fallback for removing the overlay if `transitionend` does not fire.

## Relationships
- Imports and globally registers `MermaidDiagram.vue` as `MermaidDiagram`, so Markdown pages can use it without a local import. This file does not render the diagram itself. The zoom logic only operates on `.mermaid` elements that already contain an SVG in the DOM.

## Notes
- The component is registered before the SSR check (`globalThis.window === undefined`) because server rendering needs it. The observer is only created in the browser.
- The overlay closes on Escape or on a click on the backdrop. Clicks on the SVG itself do not close it.
- Closing uses both `transitionend` and a timer, because `transitionend` does not fire when transitions are off (reduced motion, hidden tab). `remove()` is idempotent, so double removal is harmless.
- The observer is never disconnected and re-scans on every DOM mutation. The `data-zoom-attached` flag prevents duplicate listeners.
