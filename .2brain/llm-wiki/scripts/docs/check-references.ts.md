---
source: scripts/docs/check-references.ts
source_sha256: 491c318a998c418b0545c96e852887b7bbf7fb41b9d4ed5d580c691fcb255c2a
context_sha256: 7933395448ab064a14a6b0a602beb2d247779de25a6cfabd3b32c17d5a15c1bf
generated_at: 2026-12-14T09:33:32.816142+00:00
model: claude-code:claude-sonnet-5-5
---

# scripts/docs/check-references.ts

## Purpose

A CLI step of `npm run check` that verifies every file path the docs *claim* exists. `docs:build` already catches dead links between pages, but nothing caught dead *facts* (e.g. a page citing a path that no longer exists in the tree). This script sweeps the docs for such claims and fails on unresolved ones. It has minimum-count floors so a sweep that silently reads nothing cannot report a clean tree. It mirrors a script of the same name in the paired backend repo; neither is generated from the other.

## Key elements

- `ROOT` / `PEER_DIRECTORY` – repo root (two levels up from `scripts/docs/`) and the paired backend's directory name, derived from `DEFAULT_BACKEND_PATH`.
- `MIN_PAGES` (65) / `MIN_REFERENCES` (200) – floors set just under current counts. Raise them as docs grow; never lower them to make a run pass.
- `IGNORE_LINE` (`<!-- doc-paths:ignore -->`) – a line carrying it is skipped whole, for prose that deliberately names an absent path.
- `Finding` – an unresolved claim: `{ page, token }`.
- `brokenLinkAnchors(page, markdown, anchorsOf)` – finds Markdown links to a `.md` page with an `#anchor`, or to a bare `#anchor` on the same page, where the anchor matches no heading of the target page. Skips fenced blocks, ignore-marked lines, other sites and non-`.md` targets.
- `anchorPageFor(pages)` – maps every path suffix of each page to its full path, so a claim's spelling can be turned into the page whose headings settle it.
- `toPath(span)` – normalizes an inline code span into `{ path, anchor? }`. It drops non-paths, URLs, `./` and `../` tokens and `/` routes, and strips a trailing `:locator`, trailing punctuation and trailing slashes. It keeps the `#anchor`.
- `tokenOf(span, aliases, roots)` – runs `toPath`, rewrites `@` aliases via `throughAliases`, and keeps only tokens that `claimsAPath` accepts and `allowed` does not exempt.
- `isReal(claim, own, peer, anchorsOf)` – decides whether a claim resolves. A path starting with the peer directory name resolves over the peer's file set, and is skipped when there is no peer checkout. Otherwise the path must resolve in this repo's set, and any anchor must match a heading slug when the target page's headings are known.
- `scanPage(markdown, context)` – goes line by line over a page's inline code spans (not fenced blocks) and returns `{ tokens, findings }`.
- `DEPENDENCIES_PAGE` – `docs/reference/package-dependencies.md`, the page whose dependency listings must name only installed packages.
- `BACKEND_SCRIPTS` (`host`, `sync:frontend`, `demo`) – scripts the docs may cite that live in the backend, not in this repo's `package.json`. Hard-coded on purpose, so the peer's own scripts can't excuse a script this repo removed.
- `readPackage()` – reads this repo's `package.json` and returns its script, dependency and devDependency names.

## Relationships

- `./code-citations` – `deadCodeCitations` and `headingSlugs`. Checks `docs/…md#anchor` citations in `src/`, `scripts/`, YAML and `.env-example`, and supplies the heading slugs for anchor checks.
- `./repo-references` – supplies the path-resolution machinery: `ALLOWED`/`allowed`, `claimsAPath`, `NOT_A_PATH`, `readAliases`, `resolves`, `throughAliases` and `trackedTargets`.
- `./document-facts` – supplies the other fact checks and the `DocumentPage` and `FactFinding` types: `exportedNames`, `missingFrontMatter`, `missingScripts`, `staleListings` and `unknownContractImports`.
- `../pairing/paired-backend-path` – `DEFAULT_BACKEND_PATH` and `resolveBackendPath`, which locate the peer repo for cross-repo resolution.
- `../git-base` – `gitEnvironment`, the environment used with the imported `execFileSync` (git calls).

## Notes

- Only inline code spans are swept. Fenced blocks are code samples and are ignored.
- Resolution is by suffix, so `stores/cart` matches `src/modules/cart/stores/cart`.
- A slash alone does not make a path (`text/html`, `grafana/loki`, `vue/no-unused-vars`). A token qualifies only if it ends in a real filename or starts at something that sits at the repo root.
- `@`-prefixed tokens are checked only if they match one of the path aliases in `tsconfig.app.json`. Otherwise (e.g. `@vueuse/core`) they are treated as npm packages.
- Anchors are checked only for `.md` pages tracked in this repo, never in the peer.
- Citing the backend by its package name rather than its directory name is a finding.
- Part of the file (including the main run logic) is not shown here, so this page doesn't cover it.
