---
tags:
  - 2brain
  - 2brain/module
  - project/target-repo
type: module
module: scripts/docs/
files: 4
updated: 2026-12-14T09:35:27.807019+00:00
---

# scripts/docs/

## Purpose

`scripts/docs/` holds the documentation-integrity checks that run as a step of `npm run check`. `docs:build` already rejects dead links between pages. These scripts catch what it misses: dead *facts*, such as a docs page or code comment that cites a file path, anchor, or `docs/…` page that no longer exists, and docs that misstate `package.json` scripts, dependencies, the API contract, or front-matter.

## Key parts

- **`check-references.ts`**: the CLI entry point. It sweeps the inline code spans in the docs and reports unresolved paths and anchors.
- **`code-citations.ts`**: the reverse direction. It finds dead `docs/…` links cited *outside* `docs/` (in `src/`, `scripts/`, YAML files and `.env-example`). A citation is dead if the page isn't tracked or its `#anchor` isn't a heading of that page. It resolves citations the same way `check-references.ts` does.
- **`document-facts.ts`**: pure, text-in/findings-out rules for facts that pages state about `package.json` scripts, installed dependencies, the generated API contract, and front-matter. It does no git or filesystem access. Callers pass in page text and name lists, so each rule can be tested with a fixture in a spec.
- **`repo-references.ts`**: shared machinery for deciding whether a path cited in prose (`docs/*.md`) or in a `.ts` comment still exists in this repo. Caller-specific policy stays in the callers, for example resolving `./relative` links for VitePress and handling paired-repo tokens.

## How it connects

- `repo-references.ts` is shared with the `local/comment-links` ESLint rule (in `scripts/eslint/`). That way the lint rule and `check-references.ts` agree on what counts as a real path.
- `check-references.ts` and `code-citations.ts` each mirror a same-named script in the paired backend repo. Each repo reads its own tree, aliases and peer, and neither script is generated from the other. The paired-repo tokens relate to the `scripts/pairing/` area.
- The scripts live under `scripts/` and run as part of the repo-root `npm run check`, alongside `docs:build`. The docs and `package.json` they inspect sit at the repository root.
- Nothing in the provided evidence shows a direct code link to `scripts/lighthouse/`.

## Where to start

Read `check-references.ts` first to see the overall sweep and how it reports. Then read `repo-references.ts` to see how a cited path is judged real, since both the CLI and the ESLint rule depend on it.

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

[[target-repo_ROOT|/ (repository root)]] · [[target-repo_scripts|scripts/]] · [[target-repo_scripts_eslint|scripts/eslint/]] · [[target-repo_scripts_lighthouse|scripts/lighthouse/]] · [[target-repo_scripts_pairing|scripts/pairing/]]

## Files
- `scripts/docs/check-references.ts` — A CLI step of `npm run check` that verifies every file path the docs *claim* exists actually does. `docs:build` already rejects dead links between pages, but nothing catches a dead *fact* (e.g. a page citing a path that no longer exists). This script sweeps the docs' inline code spans and reports unresolved paths and anchors. It is a deliberate mirror of the paired backend's own `check-references.ts`: the same idea, with each repo reading its own tree, aliases and peer. Neither is generated from the other.
- `scripts/docs/code-citations.ts` — Finds dead `docs/…` links cited outside `docs/` (in `src/`, `scripts/`, YAML files and `.env-example`). It resolves them the way `check-references.ts` resolves a page's own citations. A citation is dead if the cited page isn't tracked or if its `#anchor` isn't a heading of that page. It doesn't judge wording, coverage or the number of citations. It mirrors a same-named script in the paired backend repo, and neither is generated from the other.
- `scripts/docs/document-facts.ts` — Pure, text-in/findings-out checks for facts that docs pages state about `package.json` scripts, installed dependencies, the generated API contract, and page front-matter. It has no git or filesystem access: callers supply page text and name lists, so each rule can be driven by a fixture in a spec. It is kept separate from the file-path sweep for that reason.
- `scripts/docs/repo-references.ts` — Shared machinery for deciding whether a path cited in prose (`docs/*.md`) or in a `.ts` comment still exists in this repo. Both `check-references.ts` and the `local/comment-links` ESLint rule build on it, so they agree on what counts as a real path. Caller-specific policy (resolving `./relative` links for VitePress, paired-repo tokens, etc.) stays in the callers.

---
[[target-repo_INDEX|← target-repo index]]
