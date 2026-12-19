---
tags:
  - 2brain
  - 2brain/module
  - project/target-repo
type: module
module: scripts/docs/
files: 4
updated: 2026-12-19T04:52:28.585587+00:00
---

# scripts/docs/

## Purpose

`scripts/docs/` holds the checks that keep the documentation honest. VitePress's `docs:build` only catches dead links between pages. These scripts catch dead facts: cited file paths that no longer exist, `docs/…` links in code that point nowhere, and statements about scripts, dependencies, the API contract or front-matter that no longer match the repo. The CLI entry points run as part of `npm run check:docs-links`.

## Key parts

- **`check-references.ts`**: The CLI step that checks every file path the docs claim exists against the files that actually do. It mirrors the paired backend's script of the same name, but the two are independent. Each reads its own tree, aliases and peer.
- **`code-citations.ts`**: Finds dead `docs/…` links cited outside `docs/`: in source comments, scripts, YAML contracts and `.env-example`. It checks that the cited page is tracked and that any `#anchor` is a real heading on that page. It does not judge wording, coverage or citation counts. It also mirrors a backend script of the same name.
- **`document-facts.ts`**: Pure, text-in/findings-out rules for facts that pages state about `package.json` scripts, installed dependencies, the generated API contract and page front-matter. It has no git or filesystem access. Callers pass in page text and name lists, so each rule can be tested with a fixture in a spec.
- **`repo-references.ts`**: Shared machinery for deciding whether a path cited in prose or a comment still exists in this repo. Caller-specific policies, such as VitePress `./relative` links and paired-repo tokens, stay in each caller.

## How it connects

- `repo-references.ts` is shared by `check-references.ts` (every `docs/*.md` page) and the `local/comment-links` ESLint rule in `scripts/eslint/`. Docs and `.ts` comments therefore agree on what counts as a real path.
- `code-citations.ts` resolves citations the way `check-references.ts` resolves a page's own citations.
- The scripts are wired in through the repository root's `npm run check:docs-links` (and `docs:build`).
- The paired-repo handling in the checks relates to `scripts/pairing/`. The paired backend has its own independent copies of `check-references.ts` and `code-citations.ts`, which are not generated from these.

## Where to start

- `scripts/docs/repo-references.ts`: the shared definition of a "real path". The other checks and the ESLint rule build on it.
- `scripts/docs/check-references.ts`: the main CLI step. It shows how the pieces are combined and which policies it adds on top.

## Connected modules
```mermaid
flowchart LR
    m_scripts_docs["scripts/docs/"]
    m_scripts["scripts/<br/>17 files"]
    m_scripts_eslint["scripts/eslint/<br/>16 files"]
    m_scripts_lighthouse["scripts/lighthouse/<br/>13 files"]
    m_scripts_pairing["scripts/pairing/<br/>4 files"]
    m_scripts_docs --- m_scripts
    m_scripts_docs --- m_scripts_eslint
    m_scripts_docs --- m_scripts_lighthouse
    m_scripts_docs --- m_scripts_pairing
    style m_scripts_docs stroke-width:3px
```

[[target-repo_ROOT|/ (repository root)]] · [[target-repo_scripts|scripts/]] · [[target-repo_scripts_eslint|scripts/eslint/]] · [[target-repo_scripts_lighthouse|scripts/lighthouse/]] · [[target-repo_scripts_pairing|scripts/pairing/]]

## Files
- `scripts/docs/check-references.ts` — A CLI step of `npm run check:docs-links` that checks every file path the docs claim exists against the files that actually do. `docs:build` only catches dead links between pages. This script catches dead facts, such as a page citing a path that no longer exists. It mirrors the paired backend's `scripts/docs/check-references.ts`, but the two are independent and neither is generated from the other. Each reads its own tree, aliases and peer.
- `scripts/docs/code-citations.ts` — Finds dead `docs/…` links cited outside `docs/`: in source comments, scripts, YAML (contracts) and `.env-example`. It resolves them the way `check-references.ts` resolves a page's own citations. It checks that the cited page is tracked and that any `#anchor` is a real heading of that page. It does not judge wording, coverage or citation counts. It mirrors a same-named script in the paired backend, but neither file is generated from the other.
- `scripts/docs/document-facts.ts` — Pure, text-in/findings-out checks for facts that docs pages state about `package.json` scripts, installed dependencies, the generated API contract, and page front-matter. It has no git or filesystem access: callers supply page text and name lists, so each rule can be driven by a fixture in a spec. It is kept separate from the file-path sweep for that reason.
- `scripts/docs/repo-references.ts` — Shared machinery for deciding whether a path cited in prose or a comment still exists in this repo. It is used by `check-references.ts` (every `docs/*.md` page) and the `local/comment-links` ESLint rule (every `.ts` comment), so both agree on what counts as a real path. Caller-specific policies, such as VitePress `./relative` links and paired-repo tokens, stay in each caller.

---
[[target-repo_INDEX|← target-repo index]]
