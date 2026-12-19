---
tags:
  - 2brain
  - 2brain/module
  - project/target-repo
type: module
module: shared/
files: 6
updated: 2026-12-19T04:53:20.224028+00:00
---

# shared/

## Purpose

`shared/` holds the declarative rule data for the frontend shell: YAML files that describe what the shell stores in the browser, which words UI copy may not use, and which prose pages exist. Alongside them are JSON Schemas for validating that data. The data is meant to be read by the build and by tests, not executed at runtime.

## Key parts

- **`rules/browser-storage.yaml`**: lists what the shell itself stores in a visitor's browser (cookies, `localStorage`, `sessionStorage`). The build turns these rows into the privacy page's browser-storage table. Backend cookies and module-specific entries are declared elsewhere and merged in at build time.
- **`rules/copy-terms.yaml`**: for each locale, a list of banned words and the word to use instead. It keeps interface wording consistent, for example by preferring device-agnostic verbs. A style test enforces it.
- **`rules/static-pages.yaml`**: the single list of the shell's prose pages and their order. The router and the page links (footer, cross-links) are built from it.
- **`rules/schemas/*.generated.schema.json`**: JSON Schemas (draft 2020-12), one each for browser storage, copy terms and static pages.
  - The browser-storage schema validates entries that record who sets the item, its kind, whether it needs consent, and its feature group.
  - The copy-terms schema validates a map of two-letter language codes to lowercase term-to-term pairs.
  - The static-pages schema requires an object holding a list of page names.
  - The `.generated` suffix marks them as tool-produced, so don't edit them by hand.

## How it connects

The dependency graph links `shared/` to `src/modules/admin-key/`. The files here don't show how that link works. The browser-storage file does say that module-specific entries are declared elsewhere and merged in at build time. This may be the route by which a module such as `admin-key` adds its own storage declarations, but the evidence here doesn't confirm that. Check `src/modules/admin-key/` for the actual relationship.

## Where to start

- `rules/static-pages.yaml`: the shortest file, and it shows the pattern the other rule files follow.
- `rules/browser-storage.yaml`: the richest rule file. It shows how shell data is combined with data declared in other modules at build time.

## Connected modules
```mermaid
flowchart LR
    m_shared["shared/"]
    m_src_modules_admin_key["src/modules/admin-key/<br/>13 files"]
    m_shared --- m_src_modules_admin_key
    style m_shared stroke-width:3px
```

[[target-repo_src_modules_admin-key|src/modules/admin-key/]]

## Files
- `shared/rules/browser-storage.yaml` — Declares what the frontend shell itself stores in a visitor's browser (cookies, localStorage, sessionStorage). The build uses these rows to produce the privacy page's browser-storage table. Backend cookies and module-specific entries are declared elsewhere and merged in at build time.
- `shared/rules/copy-terms.yaml` — A per-locale list of words the interface copy must not use, each paired with the word to use instead. It keeps UI wording consistent, for example by using device-agnostic verbs. A style test enforces the list.
- `shared/rules/schemas/browser-storage.generated.schema.json` — A generated JSON Schema (draft 2020-12) that validates a registry of browser storage entries (cookies, `localStorage`, `sessionStorage`). Each entry records who sets it, what kind it is, whether it needs consent, and which feature group it belongs to. The `.generated` name indicates it is produced by tooling and should not be edited by hand.
- `shared/rules/schemas/copy-terms.generated.schema.json` — A generated JSON Schema (draft 2020-12) that validates a "copy terms" data object: a mapping of two-letter language codes to dictionaries of lowercase term-to-term string pairs. It gives a machine-checkable contract for the terminology data. The `.generated` name indicates it is produced by tooling and is not meant to be edited by hand.
- `shared/rules/schemas/static-pages.generated.schema.json` — A JSON Schema (draft 2020-12) that validates a "static pages" data file. The file must be an object containing a list of page names. The `.generated` in the filename suggests it is produced by tooling, but the file itself does not say how or by what.
- `shared/rules/static-pages.yaml` — Declares the shell's prose pages (static content pages) and the order in which they are linked everywhere, such as the footer and cross-links. It is the single list the router and the page links are built from.

---
[[target-repo_INDEX|← target-repo index]]
