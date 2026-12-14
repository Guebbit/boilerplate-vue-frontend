---
source: docs/.vitepress/config.mts
source_sha256: 04c07c53ef2c669a35ee8f493f6e8affbc2b7093f111ae4c6f0cb29f0695044e
context_sha256: 1db6f1e92515af6467e76d17917651897685b578d8c480dda6db78731674b2a0
generated_at: 2026-12-14T07:35:08.814305+00:00
model: claude-code:claude-sonnet-5-5
---

# docs/.vitepress/config.mts

## Purpose

VitePress site configuration for the "Boilerplate Vue Frontend" docs. It sets the title, description, search, top nav and sidebars. It also builds the `/modules/` sidebar at config-load time by scanning `docs/modules`, so module pages appear and disappear with their module. The same file is used on every tier.

## Key elements

- `ModulePage` (interface): `name`, `title`, `group`, optional `parent`, read from a module page's content and frontmatter.
- `modulePages`: reads every `.md` file in `docs/modules` (resolved relative to this config file), skips `start` (an overview page, not a module), and sorts by name. Fields are extracted with regexes:
  - `title` comes from the first `# ` heading, falling back to the file name.
  - `group` comes from `group:` in the frontmatter, defaulting to `generic`.
  - `parent` comes from `parent:` in the frontmatter.
- `moduleItem(page)`: builds one sidebar item (`text` is the module name, link `/modules/<name>`). Pages whose `parent` names this page are nested below it, using their titles.
- `moduleGroups`: sidebar sections in the fixed order `core`, `supporting`, `generic`. Each section is non-collapsed and lists only top-level pages (no `parent`). Sections with no pages are dropped.
- `mermaidAliases`: aliases that point Mermaid's CommonJS-only helpers (`dayjs/plugin/*`, `cytoscape` UMD) at their ESM builds so `docs:dev` can bundle them. They replace the retired `vitepress-plugin-mermaid`.
- Default export `defineConfig({...})`:
  - Site settings: `title`, `description`, `lastUpdated: true`.
  - `markdown.config`: overrides the markdown-it `fence` rule so a ```` ```mermaid ```` block renders as `<MermaidDiagram code="…" />` with the content URI-encoded. Other fences use the original renderer.
  - `vite.optimizeDeps.include`: pre-bundles `@braintree/sanitize-url`, `dayjs`, `debug`, `cytoscape-cose-bilkent` and `cytoscape`.
  - `vite.resolve.alias`: `mermaidAliases`.
  - `themeConfig.search`: local provider.
  - `themeConfig.nav`: Home, Understand, Build, Modules, Operate, Reference, linking to `/understand/start`, `/build/start`, `/modules/start`, `/operate/start` and `/reference/start`.
  - `themeConfig.sidebar`: hand-written sidebars for `/understand/` and `/build/`. The `/understand/` sidebar has the groups "The shape", "Mechanisms" and "Design". The `/build/` sidebar has "Run it", "Change it", "Test it" and "Check the interface". Pages with companion detail pages nest them as child items.

## Relationships

No graph neighbors. It reads the markdown files in `docs/modules` at load time (a filesystem dependency, not an import). It expects a `MermaidDiagram` component to be registered by the theme, and a `start` page in each section.

## Notes

- Module sidebar entries are automatic, but the `/understand/` and `/build/` sidebars are hardcoded. Adding a page there means editing this file.
- Frontmatter and title extraction use line-anchored regexes, not a YAML or markdown parser. `group:` and `parent:` must each be on their own line, and the first `# ` line becomes the title.
- A module's `text` in the sidebar is its file name, but nested children show their parsed title.
- The `mermaid` fence rule needs the `MermaidDiagram` component to exist. Without it, diagrams will not render.
