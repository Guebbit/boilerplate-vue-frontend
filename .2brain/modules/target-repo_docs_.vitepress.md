---
tags:
  - 2brain
  - 2brain/module
  - project/target-repo
type: module
module: docs/.vitepress/
files: 4
updated: 2026-12-14T09:34:00.296141+00:00
---

# docs/.vitepress/

## Purpose

`docs/.vitepress/` holds the VitePress setup for the "Boilerplate Vue Frontend" documentation site. It defines the site configuration (title, description, search, nav, sidebars) and a small custom theme that adds Mermaid diagram support, with a shared look and a click-to-zoom view.

## Key parts

- **`config.mts`**: The site configuration. It sets the title, description, search, top nav and sidebars. It builds the `/modules/` sidebar at config-load time by scanning `docs/modules`, so module pages appear and disappear along with their modules. The same file is used on every tier.
- **`theme/index.ts`**: The custom theme entry point. It extends the default VitePress theme, registers `MermaidDiagram` globally, and adds a click-to-zoom overlay for rendered diagrams.
- **`theme/MermaidDiagram.vue`**: A component that renders one Mermaid diagram. It takes the diagram source as a prop, draws it client-side as SVG, and redraws when the site switches between light and dark.
- **`theme/mermaid-options.ts`**: A single shared Mermaid configuration object. It holds layout settings and brand colors so every diagram looks consistent. `MermaidDiagram.vue` adds the theme name (light or dark) and the security level on top of it.

## How it connects

The dependency graph links this module to `src/infrastructure/utils/`. The provided file descriptions don't say what the link is, so I can't describe it here. Inside the module, `index.ts` registers `MermaidDiagram.vue`, which layers its settings on top of `mermaid-options.ts`. `config.mts` reads `docs/modules` at load time to build the sidebar.

## Where to start

- **`config.mts`**: It shows how the site is assembled, including the nav, the sidebars, and the automatic `/modules/` sidebar.
- **`theme/index.ts`**: It shows how the theme is extended and where `MermaidDiagram` is registered, which is the way into the Mermaid code.

## Connected modules
```mermaid
flowchart LR
    m_docs_vitepress["docs/.vitepress/"]
    m_src_infrastructure_utils["src/infrastructure/utils/<br/>20 files"]
    m_docs_vitepress --- m_src_infrastructure_utils
    style m_docs_vitepress stroke-width:3px
```

[[target-repo_src_infrastructure_utils|src/infrastructure/utils/]]

## Files
- `docs/.vitepress/config.mts` — VitePress site configuration for the "Boilerplate Vue Frontend" docs. It sets the title, description, search, top nav and sidebars. It also builds the `/modules/` sidebar at config-load time by scanning `docs/modules`, so module pages appear and disappear with their module. The same file is used on every tier.
- `docs/.vitepress/theme/MermaidDiagram.vue` — A Vue single-file component that renders one Mermaid diagram inside the VitePress docs site. It takes the diagram source as a prop, draws it client-side as SVG, and redraws it when the site's light/dark appearance changes.
- `docs/.vitepress/theme/index.ts` — VitePress custom theme entry point. It extends the default VitePress theme, registers the `MermaidDiagram` component globally, and adds a click-to-zoom overlay for rendered Mermaid diagrams in the docs.
- `docs/.vitepress/theme/mermaid-options.ts` — Exports a single shared Mermaid configuration object used for every diagram on the documentation site. It centralizes layout settings and brand colors so all diagrams look consistent. Per the file's own comment, `MermaidDiagram.vue` layers the theme name (light or dark) and the security level on top of these options.

---
[[target-repo_INDEX|← target-repo index]]
