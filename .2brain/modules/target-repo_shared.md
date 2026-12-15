---
tags:
  - 2brain
  - 2brain/module
  - project/target-repo
type: module
module: shared/
files: 6
updated: 2026-12-15T05:45:45.595950+00:00
---

# shared/

## Purpose

`shared/` holds the frontend shell's declarative data: small YAML rule files plus the JSON Schemas that validate them. It covers three things: which static prose pages exist and how they are ordered, which words interface copy must avoid, and which browser storage the shell itself uses.

## Key parts

- **`rules/static-pages.yaml`**: the single list of the shell's static content pages. Its order is the order in which pages are linked in the footer and cross-links. The router and navigation use it to know which pages exist.
- **`rules/copy-terms.yaml`**: per-locale pairs of a banned word and its replacement, used to keep UI wording consistent (for example device-agnostic verbs, and one verb per action). Each entry has a comment giving the reason, so editors can tell a house term from a matter of taste.
- **`rules/browser-storage.yaml`**: declares the cookies, `localStorage` and `sessionStorage` entries the shell itself creates, so the privacy page can list them. Backend cookies are not repeated here. They come from `contracts/cookies.yaml`, which `sync:frontend` copies from the backend. Modules add their own entries in `src/modules/<module>/browser-storage.yaml`, and the build joins all three sources.
- **`rules/schemas/*.generated.schema.json`**: JSON Schemas (draft 2020-12), one for each of the three rule files:
  - `browser-storage` entries record who sets the item, its kind, whether it needs consent, and its feature group.
  - `copy-terms` maps two-letter language codes to lowercase term-to-term pairs.
  - `static-pages` requires an object containing a list of page names.

  The `.generated` suffix marks them as tool-produced, so don't edit them by hand. The static-pages schema file doesn't say what generates it.

## How it connects

- **`src/modules/admin-key/`**: this module is linked to `shared/` in the dependency graph. The browser-storage file describes a convention where each module declares its own entries in `src/modules/<module>/browser-storage.yaml`, and the build merges them with the shell's. The provided material doesn't show what `admin-key` itself declares.
- **`scripts/audit/`**: this module is also linked to `shared/` in the dependency graph. The provided material doesn't say what the audit scripts read or check.
- **Outside the listed dependencies**: backend cookie declarations arrive via `contracts/cookies.yaml`, copied in by `sync:frontend`. The router and navigation read the static-pages list.

## Where to start

- `rules/static-pages.yaml`: the shortest file, and it shows the shell's page list and the shared declarative style.
- `rules/browser-storage.yaml`: its header comment explains how the three storage sources (shell, backend contracts, per-module files) are combined.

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
- `shared/rules/static-pages.yaml` — Declares the shell's prose pages (static content pages) and the order they are linked everywhere, such as the footer and cross-links. It is the single list the router and navigation use to know which static pages exist.

---
[[target-repo_INDEX|← target-repo index]]
