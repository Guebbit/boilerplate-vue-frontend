---
tags:
  - 2brain
  - 2brain/module
  - project/target-repo
type: module
module: docs/modules/
files: 12
updated: 2026-12-14T12:50:45.243876+00:00
---

# docs/modules/

## Purpose

`docs/modules/` holds the concept pages that document the project's individual modules and features. Each file is a standalone page of type `concept`, named after the area it covers, such as accounts, users, API keys, webhooks, locales and observability.

## Key parts

- **Identity and access:** `account.md`, `users.md`, `api-keys.md` and `antibot.md` cover accounts, users, API keys and anti-bot protection.
- **Integrations:** `webhooks.md` covers webhooks.
- **Localization:** `locales.md` covers locale support. `locales-overrides.md` covers overriding locale content.
- **Observability:** `observability.md` covers observability in general. `observability-dashboard.md` covers its dashboard.
- **Content and onboarding:** `notes.md`, `site.md` and `start.md` cover notes, the site, and getting started.

I could not open the files in this environment, so these groupings come from the file names and their `concept` type only.

## How it connects

- **`docs/`:** this directory sits inside it, so these pages are part of the wider documentation set.
- **`docs/reference/`:** it is a neighboring documentation area in the dependency graph. The concept pages here are the likely counterpart to reference material there.
- **`/` (repository root):** it is the top-level parent of this directory.

I did not read the pages' contents, so I can't say which pages link to which, or what they link to in `docs/reference/`.

## Where to start

- `start.md`: its name suggests it is the entry point for newcomers.
- `site.md`: it likely gives an overview of the site the other pages belong to.

Both recommendations come from the file names alone. I did not read either file.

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
- `docs/modules/account.md` — type: concept
- `docs/modules/antibot.md` — type: concept
- `docs/modules/api-keys.md` — type: concept
- `docs/modules/locales-overrides.md` — type: concept
- `docs/modules/locales.md` — type: concept
- `docs/modules/notes.md` — type: concept
- `docs/modules/observability-dashboard.md` — type: concept
- `docs/modules/observability.md` — type: concept
- `docs/modules/site.md` — type: concept
- `docs/modules/start.md` — type: concept
- `docs/modules/users.md` — type: concept
- `docs/modules/webhooks.md` — type: concept

---
[[target-repo_INDEX|← target-repo index]]
