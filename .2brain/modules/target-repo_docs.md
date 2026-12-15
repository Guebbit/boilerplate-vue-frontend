---
tags:
  - 2brain
  - 2brain/module
  - project/target-repo
type: module
module: docs/
files: 10
updated: 2026-12-14T12:50:35.168221+00:00
---

# docs/

## Purpose

`docs/` is the VitePress documentation site for the "Boilerplate Vue Frontend". It holds the site configuration, a small custom theme with Mermaid diagram support, the home page, and a set of operations guides.

## Key parts

- **`.vitepress/config.mts`**: Site configuration. It sets the metadata, wires in the custom Mermaid renderer, and defines the top nav and sidebars. The sidebar section for modules is generated at build time from the files in `docs/modules`. Module pages therefore appear and disappear along with their modules, and the config file itself doesn't change.
- **`.vitepress/theme/`**: The theme extension.
  - `index.ts` extends the default VitePress theme. It registers `MermaidDiagram` globally and adds a click-to-zoom overlay for rendered diagrams inside `.vp-doc` content.
  - `MermaidDiagram.vue` takes diagram source as a prop, renders it client-side as SVG, and redraws it when the light/dark appearance changes.
  - `mermaid-options.ts` holds the shared Mermaid configuration, so all diagrams get consistent layout and colors. `MermaidDiagram.vue` adds the theme name and security level on top of it.
- **`index.md`**: The home page (`layout: home`).
- **`operate/`**: Operations guides. `start.md` is typed as a concept page. `admin-dashboard.md`, `environment.md`, `observability.md` and `umami.md` are typed as task pages.

## How it connects

- **`docs/modules/`**: The config generates the modules sidebar from the files in this directory at build time.
- **`docs/reference/`**: A neighbouring part of the docs tree, linked in the dependency graph. The evidence here doesn't show how it is wired into the nav or sidebars.
- **Repository root (`/`)** and **`src/infrastructure/utils/`**: Both appear as dependencies in the graph. The files shown here don't say what the link is, so I haven't described it.

## Where to start

- `docs/.vitepress/config.mts`: It shows how the site is assembled, including the nav, the sidebars and the auto-generated modules section.
- `docs/operate/start.md`: The concept page that introduces the operations guides.

## Connected modules
```mermaid
flowchart LR
    m_docs["docs/"]
    m_docs_modules["docs/modules/<br/>12 files"]
    m_docs_reference["docs/reference/<br/>15 files"]
    m_src_infrastructure_utils["src/infrastructure/utils/<br/>20 files"]
    m_docs --- m_docs_modules
    m_docs --- m_docs_reference
    m_docs --- m_src_infrastructure_utils
    style m_docs stroke-width:3px
```

[[target-repo_ROOT|/ (repository root)]] · [[target-repo_docs_modules|docs/modules/]] · [[target-repo_docs_reference|docs/reference/]] · [[target-repo_src_infrastructure_utils|src/infrastructure/utils/]]

## Files
- `docs/.vitepress/config.mts` — VitePress configuration for the "Boilerplate Vue Frontend" documentation site. It sets site metadata, wires a custom Mermaid renderer, and defines the top nav and sidebars. The sidebar section for modules is generated at build time from the files in `docs/modules`, so pages appear and disappear with their module and the file stays identical across tiers.
- `docs/.vitepress/theme/MermaidDiagram.vue` — A Vue single-file component that renders one Mermaid diagram inside the VitePress docs site. It takes the diagram source as a prop, draws it client-side as SVG, and redraws it when the site's light/dark appearance changes.
- `docs/.vitepress/theme/index.ts` — VitePress theme entry point. It extends the default VitePress theme, registers the `MermaidDiagram` component globally, and adds a click-to-zoom overlay for rendered Mermaid diagrams inside `.vp-doc` content.
- `docs/.vitepress/theme/mermaid-options.ts` — Exports a single shared Mermaid configuration object so every diagram on the documentation site has consistent layout and colors. Per its own comment, `MermaidDiagram.vue` layers the theme name (light or dark) and the security level on top of these settings.
- `docs/index.md` — layout: home
- `docs/operate/admin-dashboard.md` — type: task
- `docs/operate/environment.md` — type: task
- `docs/operate/observability.md` — type: task
- `docs/operate/start.md` — type: concept
- `docs/operate/umami.md` — type: task

---
[[target-repo_INDEX|← target-repo index]]
