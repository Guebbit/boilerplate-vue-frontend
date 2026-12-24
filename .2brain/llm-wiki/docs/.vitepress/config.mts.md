---
source: docs/.vitepress/config.mts
source_sha256: e55f7baa786e0b8469ec96a886b8a124a544c585703c7463cbcb31afcb4f05f4
context_sha256: 1db6f1e92515af6467e76d17917651897685b578d8c480dda6db78731674b2a0
generated_at: 2026-12-24T04:12:11.096143+00:00
model: claude-code:claude-sonnet-5-5
---

# docs/.vitepress/config.mts

## Purpose
VitePress site configuration for the "Boilerplate Vue Frontend" documentation. It sets site metadata, wires in a Mermaid diagram renderer, defines the top navigation, and builds the sidebars. The Modules sidebar is generated from the `docs/modules` directory rather than hand-written.

## Key elements
- **`ModulePage` (interface)**: A module page's `name`, `title`, `group` (sidebar section), and optional `parent` (nests the page under another module's page).
- **`modulePages`**: Built at load time by reading every `.md` file in `docs/modules` (resolved relative to this config file). It skips `start`, which is an overview page and not a module. For each page it extracts:
  - `title` from the first `# ` heading, falling back to the file name.
  - `group` from a `group:` frontmatter line, defaulting to `generic`.
  - `parent` from a `parent:` frontmatter line.
  
  The list is sorted by name.
- **`moduleItem(page)`**: Returns a sidebar item linking to `/modules/<name>`. Pages that name it as `parent` are nested below it as children, shown with their titles.
- **`moduleGroups`**: Sidebar sections in the fixed order `core`, `supporting`, `generic`. Each is non-collapsed and lists only top-level pages (those without a `parent`). Sections with no pages are dropped.
- **`mermaidAliases`**: Aliases that point Mermaid's CommonJS-only helpers (`dayjs` plugins, `cytoscape`) at their ESM builds so `docs:dev` can bundle them. The comment says this is the list the retired `vitepress-plugin-mermaid` carried.
- **Default export (`defineConfig`)**:
  - Title `Boilerplate Vue Frontend`, `lastUpdated: true`, and a description.
  - `markdown.config`: overrides the markdown-it `fence` rule. A ```` ```mermaid ```` block renders as `<MermaidDiagram code="…" />` with the content URI-encoded. Any other fence goes to the original renderer.
  - `vite.optimizeDeps.include`: pre-bundles `@braintree/sanitize-url`, `dayjs`, `debug`, `cytoscape-cose-bilkent`, and `cytoscape`. `vite.resolve.alias` is set to `mermaidAliases`.
  - `themeConfig`: local search, plus a nav with Home, Understand, Build, Modules, Operate, and Reference.
  - `sidebar`: hand-written sections keyed by path prefix. `/understand/` has the groups "The shape", "Mechanisms", and "Design". `/build/` has "Run it", "Change it", "Test it", and further groups beyond what is shown here. Several entries nest a secondary page under a main one, for example Layers and Layers: decisions.

## Relationships
No dependency-graph neighbors. It imports only Node built-ins (`node:fs`, `node:path`, `node:url`) and `vitepress`. It depends at runtime on the contents of `docs/modules/*.md` and on the doc pages that the nav and sidebar links point to. The `<MermaidDiagram>` component it emits must be registered elsewhere in the theme. That registration is not visible in this file.

## Notes
- Module pages are discovered by file system scan and parsed with regexes, so the frontmatter must contain a literal `group: ` or `parent: ` line. A missing `group` falls back to `generic`.
- Adding or removing a file in `docs/modules` changes the sidebar with no edit to this file. The comment says this keeps the file identical across tiers.
- The `/understand/` and `/build/` sidebars are hardcoded, so new pages there need manual entries.
- `docs/modules` is read with `readdirSync` at config load, so the directory must exist or the config will throw.
- The Mermaid fence handler is an `<img>`-free component embed: diagram source passes through `encodeURIComponent` into an attribute, so the component has to decode it.
