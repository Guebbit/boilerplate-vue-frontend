---
source: docs/.vitepress/config.mts
source_sha256: e55f7baa786e0b8469ec96a886b8a124a544c585703c7463cbcb31afcb4f05f4
context_sha256: 1db6f1e92515af6467e76d17917651897685b578d8c480dda6db78731674b2a0
generated_at: 2026-12-24T23:23:14.736919+00:00
model: claude-code:claude-sonnet-5-5
---

# docs/.vitepress/config.mts

## Purpose

This is the VitePress configuration for the "Boilerplate Vue Frontend" documentation site. It sets the site metadata, wires up Mermaid diagram rendering, and defines the top navigation and the per-section sidebars. The Modules sidebar is generated from the markdown files in `docs/modules`. The other sidebars are written out by hand.

## Key elements

- **`ModulePage` interface**: `name`, `title`, `group` and optional `parent` for one module page.
- **`modulesDirectory`**: resolves to `../modules` relative to this config file, using `import.meta.url`.
- **`modulePages`**: reads every `.md` file in `docs/modules` except `start`, which is an overview page and not a module. For each file it parses these from the text with regexes:
  - `title` comes from the first `# ` heading, falling back to the file name.
  - `group` comes from a `group:` frontmatter line, defaulting to `generic`.
  - `parent` comes from a `parent:` frontmatter line.
  - The list is sorted by `name`.
- **`moduleItem(page)`**: builds one sidebar item linking to `/modules/<name>`. Pages whose `parent` is this page are nested under it as child items.
- **`moduleGroups`**: builds sidebar sections in the fixed order `core`, `supporting`, `generic`. Each section is non-collapsed and lists only top-level pages (those without a `parent`). Sections with no pages are dropped.
- **`mermaidAliases`**: maps Mermaid's CommonJS-only helpers (`dayjs` plugins, `cytoscape` UMD) to their ESM builds so `docs:dev` can bundle them. The comment says this is the same list the retired `vitepress-plugin-mermaid` carried.
- **Default export (`defineConfig`)**:
  - Sets the site `title` and `description`, and turns on `lastUpdated`.
  - `markdown.config` overrides the markdown-it `fence` rule. A ```` ```mermaid ```` fence renders as `<MermaidDiagram code="…" />`, with the content passed through `encodeURIComponent`. Any other fence uses the original renderer.
  - `vite.optimizeDeps.include` pre-bundles `@braintree/sanitize-url`, `dayjs`, `debug`, `cytoscape-cose-bilkent` and `cytoscape`. `vite.resolve.alias` is set to `mermaidAliases`.
  - `themeConfig` uses local search. The nav links are Home, Understand, Build, Modules, Operate and Reference. Most of them point to `/<section>/start`, and Home points to `/`.
  - `themeConfig.sidebar` has hand-written sidebars for `/understand/` and `/build/`. The `/understand/` sidebar has the groups "The shape", "Mechanisms" and "Design". The `/build/` sidebar has "Run it", "Change it", "Test it" and further groups that lie beyond what is shown here. Several entries nest a secondary page under a main one, such as Layers with "Layers: decisions".

## Relationships

No dependency-graph neighbours are listed. The file imports only `node:fs`, `node:path`, `node:url` and `vitepress`. At config load time it reads the markdown files in `docs/modules`, and the nav and sidebar entries link to pages under `/understand/`, `/build/` and `/modules/`. It also emits a `MermaidDiagram` component tag. That component must be registered elsewhere in the docs theme, but its definition is not in this file.

## Notes

- Adding or removing a file in `docs/modules` changes the Modules sidebar without editing this config. The code comment says this keeps the file identical across tiers.
- Frontmatter and the title are matched with plain regexes (`^group: …`, `^parent: …`, `^# …`) rather than a frontmatter parser. A page needs those lines in that exact form to be picked up.
- Because `start` is excluded, `/modules/start` is reachable only through the nav link.
- Sidebar links for `/understand/` and `/build/` are hardcoded. A page renamed or removed there needs a manual update here.
