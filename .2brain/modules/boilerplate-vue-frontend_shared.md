---
tags:
  - 2brain
  - 2brain/module
  - project/boilerplate-vue-frontend
type: module
module: shared/
files: 6
updated: 2026-12-24T23:37:24.589572+00:00
---

# shared/

## Purpose

`shared/` holds the declarative data and rules that the frontend shell uses for content and compliance: which browser storage the site leaves behind, which words interface copy must avoid, and which prose pages exist and in what order. It contains YAML source files plus JSON Schemas that describe their shape.

## Key parts

- **`rules/browser-storage.yaml`**: Lists the cookies, `localStorage` and `sessionStorage` entries that the frontend shell and its libraries set. The privacy page's storage table is built from these rows. Backend cookies are not listed here. They come from `contracts/cookies.yaml`, which `sync:frontend` copies from the backend.
- **`rules/copy-terms.yaml`**: A per-locale list of banned words, each mapped to a preferred replacement. Examples are device-agnostic verbs and a single verb per action. Each entry has a comment giving its reason, so editors can tell a house term from a matter of taste.
- **`rules/static-pages.yaml`**: Declares the shell's prose pages (terms, privacy, legal and similar). It fixes the order in which they are linked everywhere, including the footer and cross-links.
- **`rules/schemas/*.generated.schema.json`**: JSON Schemas (draft 2020-12), one for each YAML file above.
  - The browser-storage schema records who sets each entry, its kind, whether it needs consent, and its feature group.
  - The copy-terms schema maps two-letter language codes to lowercase term-to-term pairs.
  - The static-pages schema requires an object containing a list of page names.
  - The `.generated` names mean tooling produces them, so don't hand-edit them. Only the browser-storage and copy-terms schema descriptions say so. The static-pages file doesn't say what generates it.

## How it connects

The supplied evidence doesn't describe the relationships with `scripts/audit/` or `src/modules/admin-key/`, beyond the two being linked to this module in the dependency graph. The one cross-boundary link the files do document is with the backend. Backend cookies come from `contracts/cookies.yaml`, which `sync:frontend` copies in, and they are kept out of `browser-storage.yaml`.

## Where to start

- `rules/static-pages.yaml`: the smallest file, and a quick way to see how the rules are written.
- `rules/browser-storage.yaml`: the most consequential file, since it feeds the privacy page's storage table. Read it together with its schema to see which fields each entry needs.

## Connected modules
```mermaid
flowchart LR
    m_shared["shared/"]
    m_scripts_audit["scripts/audit/<br/>36 files"]
    m_src_modules_admin_key["src/modules/admin-key/<br/>15 files"]
    m_shared --- m_scripts_audit
    m_shared --- m_src_modules_admin_key
    style m_shared stroke-width:3px
```

[[boilerplate-vue-frontend_scripts_audit|scripts/audit/]] · [[boilerplate-vue-frontend_src_modules_admin-key|src/modules/admin-key/]]

## Files
- `shared/rules/browser-storage.yaml` — Declares the browser storage entries (cookies, `localStorage`, `sessionStorage`) that the frontend shell and its libraries leave in a visitor's browser. The privacy page's storage table is built from these rows. Backend cookies are not listed here. They come from `contracts/cookies.yaml`, which `sync:frontend` copies from the backend.
- `shared/rules/copy-terms.yaml` — A per-locale list of words the interface copy must not use, each mapped to the preferred replacement. It keeps UI wording consistent, for example device-agnostic verbs and a single verb for one action. Each entry has a comment giving its reason, so an editor can tell a house term from a matter of taste.
- `shared/rules/schemas/browser-storage.generated.schema.json` — A generated JSON Schema (draft 2020-12) that validates a registry of browser storage entries (cookies, `localStorage`, `sessionStorage`). Each entry records who sets it, what kind it is, whether it needs consent, and which feature group it belongs to. The `.generated` name indicates it is produced by tooling and should not be edited by hand.
- `shared/rules/schemas/copy-terms.generated.schema.json` — A generated JSON Schema (draft 2020-12) that validates a "copy terms" data object: a mapping of two-letter language codes to dictionaries of lowercase term-to-term string pairs. It gives a machine-checkable contract for the terminology data. The `.generated` name indicates it is produced by tooling and is not meant to be edited by hand.
- `shared/rules/schemas/static-pages.generated.schema.json` — A JSON Schema (draft 2020-12) that validates a "static pages" data file. The file must be an object containing a list of page names. The `.generated` in the filename suggests it is produced by tooling, but the file itself does not say how or by what.
- `shared/rules/static-pages.yaml` — Declares the shell's prose pages (static content such as terms, privacy and legal) and fixes the order in which they're linked everywhere, including the footer and cross-links.

---
[[boilerplate-vue-frontend_INDEX|← boilerplate-vue-frontend index]]
