---
tags:
  - 2brain
  - 2brain/module
  - project/boilerplate-vue-frontend
type: module
module: docs/
files: 9
updated: 2026-12-24T23:35:21.572266+00:00
---

# docs/

## Purpose

`docs/` is the VitePress documentation site for the "Boilerplate Vue Frontend". It holds the site configuration, a custom theme that renders Mermaid diagrams, and the Markdown content pages, including a home page and a set of module concept pages.

## Key parts

- **Site configuration** (`docs/.vitepress/config.mts`): sets site metadata, wires in the Mermaid renderer, and defines the top navigation and sidebars. The Modules sidebar is generated from the `docs/modules` directory, so it isn't hand-written.
- **Custom theme** (`docs/.vitepress/theme/index.ts`): extends the default VitePress theme and registers `MermaidDiagram` globally. It also adds a click-to-zoom overlay for rendered diagrams.
- **Diagram rendering** (`docs/.vitepress/theme/MermaidDiagram.vue`, `mermaid-options.ts`):
  - `MermaidDiagram.vue` takes diagram source as a prop and draws it client-side as SVG. It redraws when the site switches between light and dark.
  - `mermaid-options.ts` is the single shared Mermaid config for layout and brand colors, so all diagrams look consistent. `MermaidDiagram.vue` adds the theme name and security level on top of it.
- **Content pages**:
  - `docs/index.md` is the home page (`layout: home`).
  - `docs/modules/` holds concept pages (`type: concept`): `admin-key.md`, `notes.md`, `site.md` and `start.md`.

## How it connects

The dependency graph links `docs/` to the repository root (`/`) and to `src/infrastructure/utils/`. The provided evidence doesn't show the details of either link. Beyond that, the module is mostly self-contained: the config, theme and content pages reference each other inside `docs/`.

## Where to start

- `docs/.vitepress/config.mts` shows how the site is assembled: the navigation, the sidebars, and how `docs/modules` feeds the Modules sidebar.
- `docs/.vitepress/theme/index.ts` shows how the theme registers Mermaid support. Read it before adding diagrams to a page.

## Connected modules
```mermaid
flowchart LR
    m_docs["docs/"]
    m_src_infrastructure_utils["src/infrastructure/utils/<br/>20 files"]
    m_docs --- m_src_infrastructure_utils
    style m_docs stroke-width:3px
```

[[boilerplate-vue-frontend_ROOT|/ (repository root)]] · [[boilerplate-vue-frontend_src_infrastructure_utils|src/infrastructure/utils/]]

## Files
- `docs/.vitepress/config.mts` — VitePress site configuration for the "Boilerplate Vue Frontend" documentation. It sets site metadata, wires in a Mermaid diagram renderer, defines the top navigation, and builds the sidebars. The Modules sidebar is generated from the `docs/modules` directory rather than hand-written.
- `docs/.vitepress/theme/MermaidDiagram.vue` — A Vue single-file component that renders one Mermaid diagram inside the VitePress docs site. It takes the diagram source as a prop, draws it client-side as SVG, and redraws it when the site's light/dark appearance changes.
- `docs/.vitepress/theme/index.ts` — VitePress custom theme entry point. It extends the default VitePress theme, registers the `MermaidDiagram` component globally, and adds a click-to-zoom overlay for rendered Mermaid diagrams in the docs.
- `docs/.vitepress/theme/mermaid-options.ts` — Exports a single shared Mermaid configuration object used for every diagram on the documentation site. It centralizes layout settings and brand colors so all diagrams look consistent. Per the file's own comment, `MermaidDiagram.vue` layers the theme name (light or dark) and the security level on top of these options.
- `docs/index.md` — layout: home
- `docs/modules/admin-key.md` — type: concept
- `docs/modules/notes.md` — type: concept
- `docs/modules/site.md` — type: concept
- `docs/modules/start.md` — type: concept

---
[[boilerplate-vue-frontend_INDEX|← boilerplate-vue-frontend index]]
