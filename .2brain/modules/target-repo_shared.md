---
tags:
  - 2brain
  - 2brain/module
  - project/target-repo
type: module
module: shared/
files: 6
updated: 2026-12-14T09:36:18.073291+00:00
---

# shared/

## Purpose

`shared/` holds the declarative data that the frontend shell uses for its static content and wording rules: which browser storage the shell leaves behind, which prose pages exist and in what order they are linked, and which words the interface copy must avoid. The files are plain YAML plus JSON Schemas that describe their shape. They contain no runtime logic.

## Key parts

- **`rules/browser-storage.yaml`**: lists the cookies, `localStorage` and `sessionStorage` entries the shell itself sets, so the privacy page can show them. Backend cookies are not repeated here. They come from `contracts/cookies.yaml`, which `sync:frontend` copies from the backend. Modules add their own entries in `src/modules/<module>/browser-storage.yaml`, and the build joins all three sources.
- **`rules/copy-terms.yaml`**: for each locale, a list of banned words and the word to use instead. It keeps UI wording consistent (device-agnostic verbs, one verb per action). Each entry has a comment giving the reason, so an editor can tell a house term from a matter of taste.
- **`rules/static-pages.yaml`**: declares the shell's prose pages (terms, privacy, legal and similar) and the order in which they are linked in the footer and in cross-links.
- **`rules/schemas/*.generated.schema.json`**: JSON Schemas (draft 2020-12), one per YAML file above.
  - The browser-storage schema validates entries that record who sets each one, its kind, whether it needs consent, and its feature group.
  - The copy-terms schema validates a mapping of two-letter language codes to lowercase term-to-term pairs.
  - The static-pages schema requires an object containing a list of page names.
  - The `.generated` suffix marks them as produced by tooling, so don't edit them by hand. The files don't say which tool produces them.

## How it connects

The dependency graph links `shared/` to `scripts/audit/` and `src/modules/admin-key/`. The evidence available here doesn't show how those links work, so this page doesn't describe them.

What the file descriptions do show:
- Modules contribute their own `browser-storage.yaml` files under `src/modules/<module>/`, and the build joins them with the shell's entries.
- Backend cookies arrive through `contracts/cookies.yaml`, copied in by `sync:frontend`.

## Where to start

- `rules/static-pages.yaml`: the smallest file, and it shows how these declarative rule files are laid out.
- `rules/browser-storage.yaml`: read it next for the three-source join, and for the entry fields that the generated schema in `rules/schemas/` enforces.

## Connected modules
```mermaid
flowchart LR
    m_shared["shared/"]
    m_scripts_audit["scripts/audit/<br/>40 files"]
    m_src_modules_admin_key["src/modules/admin-key/<br/>13 files"]
    m_shared --- m_scripts_audit
    m_shared --- m_src_modules_admin_key
    style m_shared stroke-width:3px
```

[[target-repo_scripts_audit|scripts/audit/]] · [[target-repo_src_modules_admin-key|src/modules/admin-key/]]

## Files
- `shared/rules/browser-storage.yaml` — Declares what the frontend shell itself leaves in a visitor's browser (cookies, localStorage, sessionStorage), so the privacy page can list it. Backend cookies are not repeated here; they come from `contracts/cookies.yaml`, which `sync:frontend` copies from the backend. Modules declare their own entries in `src/modules/<module>/browser-storage.yaml`, and the build joins all three sources.
- `shared/rules/copy-terms.yaml` — A per-locale list of words the interface copy must not use, each paired with the word to use instead. It keeps UI wording consistent (device-agnostic verbs, one verb per action). Each entry has a comment giving the reason, so an editor can tell a house term from a matter of taste.
- `shared/rules/schemas/browser-storage.generated.schema.json` — A generated JSON Schema (draft 2020-12) that validates a registry of browser storage entries (cookies, `localStorage`, `sessionStorage`). Each entry records who sets it, what kind it is, whether it needs consent, and which feature group it belongs to. The `.generated` name indicates it is produced by tooling and should not be edited by hand.
- `shared/rules/schemas/copy-terms.generated.schema.json` — A generated JSON Schema (draft 2020-12) that validates a "copy terms" data object: a mapping of two-letter language codes to dictionaries of lowercase term-to-term string pairs. It gives a machine-checkable contract for the terminology data. The `.generated` name indicates it is produced by tooling and is not meant to be edited by hand.
- `shared/rules/schemas/static-pages.generated.schema.json` — A JSON Schema (draft 2020-12) that validates a "static pages" data file. The file must be an object containing a list of page names. The `.generated` in the filename suggests it is produced by tooling, but the file itself does not say how or by what.
- `shared/rules/static-pages.yaml` — Declares the shell's prose pages (static content such as terms, privacy, legal) and the order in which they are linked throughout the app, for example in the footer and in cross-links.

---
[[target-repo_INDEX|← target-repo index]]
