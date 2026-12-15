---
source: docs/.vitepress/config.mts
source_sha256: 04c07c53ef2c669a35ee8f493f6e8affbc2b7093f111ae4c6f0cb29f0695044e
context_sha256: 1db6f1e92515af6467e76d17917651897685b578d8c480dda6db78731674b2a0
generated_at: 2026-12-14T09:22:58.153570+00:00
model: claude-code:claude-sonnet-5-5
---

# docs/.vitepress/config.mts

## Purpose

VitePress configuration for the "Boilerplate Vue Frontend" documentation site. It sets site metadata, wires a custom Mermaid renderer, and defines the top nav and sidebars. The sidebar section for modules is generated at build time from the files in `docs/modules`, so pages appear and disappear with their module and the file stays identical across tiers.

## Key elements

- **`ModulePage` interface**: `name`, `title`, `group`, optional `parent`, read from a module page's contents.
- **`modulePages`**: Reads every `.md` file in `docs/modules` (resolved relative to this file via `import.meta.url`), skips `start` (an overview page, not a module), and parses each page with regexes:
  - `title` comes from the first `# ` heading, falling back to the file name.
  - `group` comes from a `group:` frontmatter line, defaulting to `generic`.
  - `parent` comes from a `parent:` line.
  - The list is sorted by name.
- **`moduleItem(page)`**: Builds one sidebar item (`/modules/<name>`). Pages whose `parent` equals this page's name are nested below it, shown by their `title`.
- **`moduleGroups`**: Sections in the fixed order `core`, `supporting`, `generic`. Each is non-collapsed and lists only top-level pages (no `parent`). Empty sections are dropped.
- **`mermaidAliases`**: Maps Mermaid's CommonJS-only helpers (`dayjs` plugins, `cytoscape` UMD) to their ESM builds so `docs:dev` can bundle them. It replaces the retired `vitepress-plugin-mermaid`.
- **Default export (`defineConfig`)**:
  - `title`, `description`, and `lastUpdated: true`.
  - `markdown.config`: overrides the markdown-it `fence` rule. A ```` ```mermaid ```` block renders as `<MermaidDiagram code="…" />` with the content URI-encoded. Any other fence uses the original renderer.
  - `vite.optimizeDeps.include`: pre-bundles `@braintree/sanitize-url`, `dayjs`, `debug`, `cytoscape-cose-bilkent` and `cytoscape`.
  - `vite.resolve.alias`: `mermaidAliases`.
  - `themeConfig`: local search, a top nav (Home, Understand, Build, Modules, Operate, Reference), and hand-written sidebars. `/understand/` and `/build/` are visible here, with sections such as The shape, Mechanisms, Design, Run it, Change it, Test it and Check the interface.

## Relationships

No graph neighbors. It relies on external pieces:
- the `vitepress` package (`defineConfig`);
- Node's `fs`, `path` and `url` modules;
- the markdown files in `docs/modules`;
- a `MermaidDiagram` Vue component that the generated HTML expects to be registered in the theme (not defined here).

## Notes

- Module pages must follow the conventions the regexes expect: a `# Title` line, and optional `group:` and `parent:` lines at the start of a line. Otherwise the defaults apply.
- A page whose `parent` names a page that doesn't exist is omitted from the sidebar. Top-level items only include pages without a `parent`, and children appear only under an existing parent. Nesting is one level deep.
- The module list is read once when the config loads, so adding or removing a module page needs a config reload (restart the dev server) to show up.
- The `/understand/` and `/build/` sidebars are maintained by hand. Adding a page there means editing this file.
