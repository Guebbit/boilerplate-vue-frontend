---
tags:
  - 2brain
  - 2brain/module
  - project/boilerplate-vue-frontend
type: module
module: scripts/docs/
files: 4
updated: 2026-12-24T23:36:48.799003+00:00
---

# scripts/docs/

## Purpose

`scripts/docs/` holds the checks that keep the project's documentation accurate. `docs:build` only catches dead links between pages. These scripts catch dead facts: cited file paths that no longer exist, `docs/…` links in code that point nowhere, and statements about scripts, dependencies, the API contract or front-matter that no longer match the repo. `check-references.ts` runs as a CLI step of `npm run check:docs-links`.

## Key parts

- **`check-references.ts`**: the CLI sweep. It checks every file path that the `docs/*.md` pages claim exists against the files that actually do. It mirrors the paired backend's script of the same name, but the two are independent. Each reads its own tree, aliases and peer.
- **`code-citations.ts`**: finds dead `docs/…` links cited outside `docs/`, in source comments, scripts, YAML (contracts) and `.env-example`. It checks that the cited page is tracked and that any `#anchor` is a real heading of that page. It does not judge wording, coverage or citation counts. It also mirrors a same-named backend script without sharing code with it.
- **`document-facts.ts`**: pure checks that take text and name lists and return findings. They cover facts that pages state about `package.json` scripts, installed dependencies, the generated API contract and page front-matter. It has no git or filesystem access, so each rule can be tested with a fixture in a spec.
- **`repo-references.ts`**: shared primitives for deciding whether a path cited in prose or a comment still exists in this repo. Caller-specific policies, such as VitePress `./relative` links and paired-repo tokens, stay with the callers.

## How it connects

- `repo-references.ts` is shared by `check-references.ts` (all `docs/*.md` pages) and the `local/comment-links` ESLint rule, which checks `.ts` comments. This is the link to `scripts/eslint/`. Both therefore agree on what counts as a real path.
- The checks cover content from the repository root (`docs/`, `package.json`, source files, `.env-example`) and are run through npm scripts there.
- The paired-repo handling, and the backend counterparts that these scripts mirror but do not share code with, relate to `scripts/pairing/`.
- `scripts/` and `scripts/lighthouse/` are neighbouring script modules in the dependency graph. The evidence here doesn't describe a specific interaction with them.

## Where to start

- `scripts/docs/check-references.ts`: the entry point behind `check:docs-links`. It shows how a page's citations get resolved.
- `scripts/docs/repo-references.ts`: the shared path-existence primitives that both the docs sweep and the ESLint rule build on.

## Connected modules
```mermaid
flowchart LR
    m_scripts_docs["scripts/docs/"]
    m_scripts["scripts/<br/>14 files"]
    m_scripts_eslint["scripts/eslint/<br/>16 files"]
    m_scripts_lighthouse["scripts/lighthouse/<br/>13 files"]
    m_scripts_pairing["scripts/pairing/<br/>4 files"]
    m_scripts_docs --- m_scripts
    m_scripts_docs --- m_scripts_eslint
    m_scripts_docs --- m_scripts_lighthouse
    m_scripts_docs --- m_scripts_pairing
    style m_scripts_docs stroke-width:3px
```

[[boilerplate-vue-frontend_ROOT|/ (repository root)]] · [[boilerplate-vue-frontend_scripts|scripts/]] · [[boilerplate-vue-frontend_scripts_eslint|scripts/eslint/]] · [[boilerplate-vue-frontend_scripts_lighthouse|scripts/lighthouse/]] · [[boilerplate-vue-frontend_scripts_pairing|scripts/pairing/]]

## Files
- `scripts/docs/check-references.ts` — A CLI step of `npm run check:docs-links` that checks every file path the docs claim exists against the files that actually do. `docs:build` only catches dead links between pages. This script catches dead facts, such as a page citing a path that no longer exists. It mirrors the paired backend's `scripts/docs/check-references.ts`, but the two are independent and neither is generated from the other. Each reads its own tree, aliases and peer.
- `scripts/docs/code-citations.ts` — Finds dead `docs/…` links cited outside `docs/`: in source comments, scripts, YAML (contracts) and `.env-example`. It resolves them the way `check-references.ts` resolves a page's own citations. It checks that the cited page is tracked and that any `#anchor` is a real heading of that page. It does not judge wording, coverage or citation counts. It mirrors a same-named script in the paired backend, but neither file is generated from the other.
- `scripts/docs/document-facts.ts` — Pure, text-in/findings-out checks for facts that docs pages state about `package.json` scripts, installed dependencies, the generated API contract, and page front-matter. It has no git or filesystem access: callers supply page text and name lists, so each rule can be driven by a fixture in a spec. It is kept separate from the file-path sweep for that reason.
- `scripts/docs/repo-references.ts` — Shared machinery for deciding whether a path cited in prose or a comment still exists in this repo. It is used by `check-references.ts` (all `docs/*.md` pages) and the `local/comment-links` ESLint rule (all `.ts` comments), so both agree on what counts as a real path. Caller-specific policies, such as VitePress `./relative` links and paired-repo tokens, stay with the callers and sit on top of these primitives.

---
[[boilerplate-vue-frontend_INDEX|← boilerplate-vue-frontend index]]
