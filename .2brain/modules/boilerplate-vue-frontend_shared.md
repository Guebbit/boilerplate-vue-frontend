---
tags:
  - 2brain
  - 2brain/module
  - project/boilerplate-vue-frontend
type: module
module: shared/
files: 3
updated: 2026-12-29T05:37:18.654187+00:00
---

# shared/

## Purpose

`shared/` holds declarative YAML rules for the frontend shell. They are plain data files that other parts of the build and audit tooling read. They cover three things: which browser storage the shell uses, which words interface copy must avoid, and how the shell's static prose pages are ordered. Each file is a single source of truth, so these decisions are made in one place.

## Key parts

- **`rules/browser-storage.yaml`** declares what the shell itself stores in a visitor's browser (cookies, `localStorage`, `sessionStorage`). It feeds the storage table on the privacy page. It lists only the shell's own entries. Backend cookies come from `contracts/cookies.yaml`, which `sync:frontend` copies from the backend. Modules add their own entries in `src/modules/<module>/browser-storage.yaml`. The build joins all three sources.
- **`rules/copy-terms.yaml`** is a per-locale list of banned words, each mapped to its preferred replacement. It keeps UI wording consistent, for example by favouring device-agnostic verbs and using one verb per action. Each entry has a comment giving its reason, so an editor can tell a house term from a matter of taste.
- **`rules/static-pages.yaml`** declares the shell's prose pages (terms, privacy, legal and similar). It also fixes the order in which they are linked everywhere, including the footer and cross-links.

## How it connects

- **`src/modules/`**: modules contribute their own `browser-storage.yaml` files. The build merges these with the shell's `browser-storage.yaml` and the backend's cookie contract.
- **`scripts/audit/`**: this is a connected module in the dependency graph. The provided material doesn't say which rules the audit scripts read or how. A plausible use is checking copy against `copy-terms.yaml`, but that is not confirmed.
- **Repository root**: `contracts/cookies.yaml` is mentioned as a backend-sourced input that `sync:frontend` copies in. Beyond that, the root relationship is just the graph link.

## Where to start

- **`rules/browser-storage.yaml`**: it shows how the three storage sources are combined and how modules add to them.
- **`rules/copy-terms.yaml`**: read this before editing any interface copy. Its per-entry comments explain why each term is banned.

## Connected modules
```mermaid
flowchart LR
    m_shared["shared/"]
    m_scripts_audit["scripts/audit/<br/>37 files"]
    m_src_modules["src/modules/<br/>36 files"]
    m_shared --- m_scripts_audit
    m_shared --- m_src_modules
    style m_shared stroke-width:3px
```

[[boilerplate-vue-frontend_ROOT|/ (repository root)]] · [[boilerplate-vue-frontend_scripts_audit|scripts/audit/]] · [[boilerplate-vue-frontend_src_modules|src/modules/]]

## Files
- `shared/rules/browser-storage.yaml` — Declares what the frontend shell itself stores in a visitor's browser (cookies, `localStorage`, `sessionStorage`). It feeds the privacy page's storage table. Backend cookies are not listed here: they come from `contracts/cookies.yaml`, which `sync:frontend` copies from the backend. Modules declare their own entries in `src/modules/<module>/browser-storage.yaml`, and the build joins the three sources.
- `shared/rules/copy-terms.yaml` — A per-locale list of words the interface copy must not use, each mapped to the preferred replacement. It keeps UI wording consistent, for example device-agnostic verbs and a single verb for one action. Each entry has a comment giving its reason, so an editor can tell a house term from a matter of taste.
- `shared/rules/static-pages.yaml` — Declares the shell's prose pages (static content such as terms, privacy and legal) and fixes the order in which they're linked everywhere, including the footer and cross-links.

---
[[boilerplate-vue-frontend_INDEX|← boilerplate-vue-frontend index]]
