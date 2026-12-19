---
source: scripts/docs/check-references.ts
source_sha256: ff15ab95d52d26ad2b9a2c7e3da235c41d7aed1a25891f3899bc5f691feb6a4c
context_sha256: 7933395448ab064a14a6b0a602beb2d247779de25a6cfabd3b32c17d5a15c1bf
generated_at: 2026-12-19T06:01:05.263071+00:00
model: claude-code:claude-sonnet-5-5
---

# scripts/docs/check-references.ts

## Purpose
A CLI step of `npm run check:docs-links` that checks every file path the docs *claim* exists against the files that actually exist. `docs:build` only rejects dead links between pages. This script catches dead facts, such as a page that cites a removed path as current. It mirrors the paired backend's `scripts/docs/check-references.ts`, but each repo reads its own tree and aliases, and neither file is generated from the other. It also enforces floors so a sweep that silently reads nothing can't report a clean tree.

## Key elements
- **`ROOT`**: the repo root, found two levels above this file (ESM, so no `__dirname`).
- **`PEER_DIRECTORY`**: the basename of `DEFAULT_BACKEND_PATH`. A token starting with it is resolved in the paired repo.
- **`MIN_PAGES` (65) / `MIN_REFERENCES` (200)**: floors set just under the current counts. Raise them as the docs grow, and never lower them to make a run pass.
- **`IGNORE_LINE`** (`<!-- doc-paths:ignore -->`): skips a whole line that names an absent path on purpose.
- **`Finding`**: a `{ page, token }` pair for one unresolved claim.
- **`brokenLinkAnchors(page, markdown, anchorsOf)`**: finds markdown links to a `.md` page with an anchor (and same-page `#anchor` links) whose anchor matches no heading in the target page. It skips fenced blocks, ignore-marked lines, URLs and non-`.md` targets.
- **`anchorPageFor(pages)`**: maps every path tail (suffix) of the given pages to the full page path.
- **`toPath(span)`**: normalizes an inline code span into `{ path, anchor? }`, or `undefined` if it isn't a path claim.
  - It rejects URLs, `./` and `../` tokens, and tokens starting with `/` (routes).
  - It strips a `:line` or `:name` locator, trailing punctuation and trailing slashes.
  - It keeps the `#anchor`.
- **`tokenOf(span, aliases, roots)`**: runs `toPath`, then `throughAliases`, `claimsAPath` and `allowed`, and returns a `Claim` or nothing.
- **`isReal(claim, own, peer, anchorsOf)`**: checks that the claimed path exists.
  - Peer-prefixed paths resolve in the peer's file set. That half is skipped when no peer checkout exists.
  - Paths in this repo resolve by suffix.
  - An anchor is checked only against a page this repo tracks.
- **`scanPage(markdown, context)`**: scans one page line by line for inline code spans (`` `...` ``). It returns `{ tokens, findings }`.
- **`DEPENDENCIES_PAGE`**: `docs/reference/package-dependencies.md`, the page whose dependency listings must name only installed packages.
- **`BACKEND_SCRIPTS`** (`host`, `sync:frontend`, `demo`): scripts the docs may cite that live in the backend's `package.json`, not this repo's. The list is named explicitly, not read from the peer.
- **`readPackage()`**: reads this repo's `package.json` and returns its script, dependency and devDependency names.

## Relationships
- **`../pairing/paired-backend-path`**: supplies `DEFAULT_BACKEND_PATH` (for `PEER_DIRECTORY`) and `resolveBackendPath`.
- **`../git-base`**: supplies `gitEnvironment`. It is imported alongside `execFileSync`, presumably for git calls, but the visible portion doesn't show how it is used.
- **`./code-citations`**: supplies `deadCodeCitations` and `headingSlugs`. The header says it checks `docs/…md#anchor` citations in `src/`, `scripts/`, YAML and `.env-example`. `headingSlugs` is the source of the heading-anchor sets.
- **`./repo-references`**: supplies the path-claim helpers: `ALLOWED`, `allowed`, `claimsAPath`, `NOT_A_PATH`, `readAliases`, `resolves`, `throughAliases` and `trackedTargets`. Alias handling is done through these helpers.
- **`./document-facts`**: supplies `exportedNames`, `missingFrontMatter`, `missingScripts`, `staleListings` and `unknownContractImports`, plus the `DocumentPage` and `FactFinding` types. These are the other fact checks, beyond path resolution.

## Notes
- Only inline code spans are swept. Fenced blocks are treated as samples and ignored.
- Resolution is by suffix, so `stores/cart` matches `src/modules/cart/stores/cart`.
- A slash alone doesn't make a path (`text/html`, `grafana/loki`, `vue/no-unused-vars`). A token qualifies only if it ends in a real filename or starts at something at the repo root.
- `@`-prefixed tokens are rewritten through the repo's path aliases. A token matching no alias, such as `@vueuse/core`, is treated as an npm package.
- A page in the paired backend must be cited by its directory name. Citing it by package name is a finding.
- Anchor checks apply only to pages in this repo, never to the peer's.
