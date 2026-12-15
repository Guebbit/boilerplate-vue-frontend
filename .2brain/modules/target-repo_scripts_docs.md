---
tags:
  - 2brain
  - 2brain/module
  - project/target-repo
type: module
module: scripts/docs/
files: 4
updated: 2026-12-15T05:44:55.764565+00:00
---

# scripts/docs/

## Purpose

`scripts/docs/` holds the documentation-integrity checks that run as part of `npm run check`. `docs:build` already catches dead links between pages. These scripts catch dead *facts*: file paths named in prose, `#anchor` citations, `docs/…` links cited from code, and claims about scripts, dependencies, the API contract and page front-matter.

## Key parts

- **Path sweep: `check-references.ts`**. This is the CLI entry point. It verifies that every file path the docs claim exists is in the tree. It also checks `#anchor` citations and doc-path citations made from code.
- **Code-side citations: `code-citations.ts`**. It finds dead `docs/…` links cited outside `docs/`, in `src/`, `scripts/`, YAML files and `.env-example`. A citation is dead if the page isn't tracked or its `#anchor` isn't a heading of that page. It resolves citations the same way `check-references.ts` does for a page's own citations. It doesn't judge wording, coverage or citation count.
- **Fact rules: `document-facts.ts`**. These are pure, text-in/findings-out checks on facts that pages state about `package.json` scripts, installed dependencies, the generated API contract and page front-matter. It has no git or filesystem access. Callers pass in page text and name lists, so a spec can drive each rule with a fixture.
- **Shared primitives: `repo-references.ts`**. These decide whether a path cited in prose (`docs/*.md`) or in a `.ts` comment still exists. Caller-specific policies, such as VitePress `./relative` links and paired-repo tokens, stay with each caller.

## How it connects

- `repo-references.ts` is shared by `check-references.ts` and the `local/comment-links` lint rule. That is how the docs checks and the ESLint rule agree on what counts as a real path. The lint rule lives alongside the other custom rules in `scripts/eslint/`.
- `check-references.ts` and `code-citations.ts` each mirror a same-named script in the paired backend repo. The two copies are independent and neither is generated from the other. The `scripts/pairing/` module is in the dependency graph. The evidence doesn't say what, if anything, these scripts take from it.
- The scripts are CLI steps wired into `npm run check` through the repository root (`package.json`). They also read the root's tracked files, `docs/` pages, `src/`, YAML files and `.env-example`.
- `scripts/lighthouse/` is also a dependency-graph neighbour. The evidence doesn't show a specific relationship beyond sharing the parent `scripts/` directory.

## Where to start

- `check-references.ts`. It's the main entry point and shows how the checks are assembled and run.
- `repo-references.ts`. It defines what counts as a real cited path, and the other checks and the lint rule build on that definition.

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
- `scripts/docs/check-references.ts` — A CLI step of `npm run check` that verifies every file path the docs *claim* exists actually exists in the tree. `docs:build` already catches dead links between pages. This script catches dead facts in prose, such as a page naming a path that no longer exists. It also checks `#anchor` citations and doc-path citations from code. It mirrors the same-named script in the paired backend repo, but the two are independent and not generated from each other.
- `scripts/docs/code-citations.ts` — Finds dead `docs/…` links cited outside `docs/` (in `src/`, `scripts/`, YAML files and `.env-example`). It resolves them the way `check-references.ts` resolves a page's own citations. A citation is dead if the cited page isn't tracked or if its `#anchor` isn't a heading of that page. It doesn't judge wording, coverage or the number of citations. It mirrors a same-named script in the paired backend repo, and neither is generated from the other.
- `scripts/docs/document-facts.ts` — Pure, text-in/findings-out checks for facts that docs pages state about `package.json` scripts, installed dependencies, the generated API contract, and page front-matter. It has no git or filesystem access: callers supply page text and name lists, so each rule can be driven by a fixture in a spec. It is kept separate from the file-path sweep for that reason.
- `scripts/docs/repo-references.ts` — Shared primitives for deciding whether a path cited in prose (`docs/*.md`) or in a `.ts` comment still exists in the repo. It exists so `check-references.ts` and the `local/comment-links` lint rule agree on what counts as a real path. Caller-specific policies (VitePress `./relative` links, paired-repo tokens) stay with each caller.

---
[[target-repo_INDEX|← target-repo index]]
