---
tags:
  - 2brain
  - 2brain/module
  - project/target-repo
type: module
module: docs/modules/
files: 4
updated: 2026-12-14T09:34:16.467771+00:00
---

# docs/modules/

## Purpose

`docs/modules/` is the vertical cut through the codebase: one documentation page per frontend module (domain), plus an index page. Each page says what the module owns, what it depends on, and what breaks if it changes. The aim is that deleting a module in `src/modules/` kills exactly one page here.

## Key parts

- **`start.md`** is the index and context map. It has the Mermaid map of every module, a legend for node fill (subdomain) and arrow style (relationship), a table of the three modules with their subdomain and tier, and the rule that horizontal pages own a mechanism while module pages own a decision.
- **`admin-key.md`** covers the `empty`-tier sign-in: one field for the shared admin key. It checks the key with `GET /admin-key`, keeps it in `sessionStorage` for the tab, and sends it as the bearer. The route is `Login`.
- **`site.md`** covers the `core`-tier module for who runs the site: the footer operator line, the privacy page with its cookies and storage table, and the legal notice. It reads `operator` from `GET /config` and fills or owns the slots `app-footer`, `operator-identity`, `privacy-storage` and `privacy-sections`.
- **`notes.md`** covers the `core`-tier user notes (list, write, publish, archive). The server decides which actions a caller may take (`Note.actions`). It is also the template to copy when starting a new domain.

Module pages share a layout: an "At a glance" box (Owns, Depends on, Breaks if you change), a facts table, then the module's story, screens and wiring.

## How it connects

- **Repository root (`/`)**: the pages describe code under `src/modules/<name>/` and each module's `module.yaml`. `scripts/module-manifest.ts` reads the tier and `dependsOn` from those files, and `eslint.config.ts` enforces tier import rules. The root `CLAUDE.md` says a library used by only one module is recorded in that module's page under a `## Libraries` section.
- **`docs/reference/`**: `start.md` sends readers there when they have landed on a filename. `src-modules.md` is in that folder, but its content was not checked for this page. Module pages link instead to `docs/understand/` and the generated sitemap for mechanisms and screen lists.
- **Backend**: most modules have a same-named backend module that owns the rules. The pages here describe only the screens, state and client-side rules.

## Where to start

Read **`start.md`** first. It has the module map, the legend, and the tier and subdomain vocabulary the other pages assume. Then read **`notes.md`**, which is the fullest example of a module page and the template for new domains.

## Connected modules
```mermaid
flowchart LR
    m_docs_modules["docs/modules/"]
    m_docs_reference["docs/reference/<br/>15 files"]
    m_docs_understand["docs/understand/<br/>31 files"]
    m_docs_modules --- m_docs_reference
    m_docs_modules --- m_docs_understand
    style m_docs_modules stroke-width:3px
```

[[target-repo_ROOT|/ (repository root)]] · [[target-repo_docs_reference|docs/reference/]] · [[target-repo_docs_understand|docs/understand/]]

## Files
- `docs/modules/admin-key.md` — type: concept
- `docs/modules/notes.md` — type: concept
- `docs/modules/site.md` — type: concept
- `docs/modules/start.md` — type: concept

---
[[target-repo_INDEX|← target-repo index]]
