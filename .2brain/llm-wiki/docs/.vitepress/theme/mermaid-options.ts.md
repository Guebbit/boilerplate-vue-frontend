---
source: docs/.vitepress/theme/mermaid-options.ts
source_sha256: 6ea78438eecc9eda8516f8c574e08f3b9ec73e25a1f6ae31242425a5bb37f316
context_sha256: c092dd6e012d83ebd48033cd538a11d27eb45fbe9fa8f8d9d4fa614dabee53a1
generated_at: 2026-12-14T07:35:38.925155+00:00
model: claude-code:claude-sonnet-5-5
---

# docs/.vitepress/theme/mermaid-options.ts

## Purpose
Exports a single shared Mermaid configuration object used for every diagram on the documentation site. It centralizes layout settings and brand colors so all diagrams look consistent. Per the file's own comment, `MermaidDiagram.vue` layers the theme name (light or dark) and the security level on top of these options.

## Key elements
- `mermaidOptions`: the exported config object, with these settings:
  - `useMaxWidth: true` and `htmlLabels: true`.
  - `flowchart`: `nodeSpacing: 45`, `rankSpacing: 70`, `padding: 15`.
  - `themeVariables`: a color palette of primary (violet), secondary (blue) and tertiary (cyan) fill, border and text colors. It also sets cluster background and border (`clusterBkg`, `clusterBorder`) and `lineColor`.

## Relationships
- Consumed by `docs/.vitepress/theme/MermaidDiagram.vue`, which takes these options and adds the light/dark theme name and the security level. The file does not import anything itself.

## Notes
- The colors are fixed hex values. Light/dark switching is not handled here but by the component that consumes this object.
- The config schema is linked in the file's header comment: https://mermaid.js.org/config/schema-docs/config.html
