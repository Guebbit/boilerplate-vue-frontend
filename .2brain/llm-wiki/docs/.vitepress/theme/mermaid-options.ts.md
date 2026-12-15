---
source: docs/.vitepress/theme/mermaid-options.ts
source_sha256: 6ea78438eecc9eda8516f8c574e08f3b9ec73e25a1f6ae31242425a5bb37f316
context_sha256: c092dd6e012d83ebd48033cd538a11d27eb45fbe9fa8f8d9d4fa614dabee53a1
generated_at: 2026-12-14T09:23:22.489818+00:00
model: claude-code:claude-sonnet-5-5
---

# docs/.vitepress/theme/mermaid-options.ts

## Purpose
Exports a single shared Mermaid configuration object so every diagram on the documentation site has consistent layout and colors. Per its own comment, `MermaidDiagram.vue` layers the theme name (light or dark) and the security level on top of these settings.

## Key elements
- `mermaidOptions`: the exported config object, with these settings:
  - `useMaxWidth: true` and `htmlLabels: true` apply globally.
  - `flowchart`: `nodeSpacing: 45`, `rankSpacing: 70`, `padding: 15`.
  - `themeVariables`: a fixed palette.
    - Primary: violet (`#f5f3ff` fill, `#7c3aed` border, `#111827` text).
    - Secondary: blue (`#eff6ff` fill, `#2563eb` border).
    - Tertiary: cyan (`#ecfeff` fill, `#0891b2` border).
    - Clusters: `clusterBkg` `#f8fafc`, `clusterBorder` `#cbd5e1`.
    - Lines: `lineColor` `#64748b`.

## Relationships
- `MermaidDiagram.vue` is the consumer. It adds the theme name and security level to `mermaidOptions`. The file's comment says the options are shared by every diagram on the site.

## Notes
- The file sets neither the theme name nor the security level. Those come from `MermaidDiagram.vue`.
- The `themeVariables` colors are hard-coded hex values. They are not switched for light or dark mode within this file.
- The option names follow the Mermaid config schema: https://mermaid.js.org/config/schema-docs/config.html
