---
source: scripts/docs/check-references.ts
generated_at: 2026-12-15T05:14:34.334557+00:00
model: claude-code:claude-sonnet-5-5
---

# scripts/docs/check-references.ts

## Purpose
A CLI step of `npm run check` that verifies every file path the docs *claim* exists actually exists in the tree. `docs:build` already catches dead links between pages. This script catches dead facts in prose, such as a page naming a path that no longer exists. It also checks `#anchor` citations and doc-path citations from code. It mirrors the same-named script in the paired backend repo, but the two are independent and not generated from each other.

## Key elements
- **`ROOT`**: the repo root, resolved from `import.meta.url` because the package is ESM and has no `__dirname`.
- **`PEER_DIRECTORY`**: the basename of `DEFAULT_BACKEND_PATH`. A claim starting with this name is resolved against the paired repo.
- **`MIN_PAGES` (65) and `MIN_REFERENCES` (200)**: floors that guard against a sweep silently reading nothing. Raise them as the docs grow and never lower them to make a run pass.
- **`IGNORE_LINE`** (`<!-- doc-paths:ignore -->`): a line carrying this marker is skipped whole. It is for prose that deliberately names an absent path.
- **`Finding`**: a `{ page, token }` pair for one unresolved claim.
- **`brokenLinkAnchors(page, markdown, anchorsOf)`**: finds Markdown links of the form `[text](some-page.md#anchor)` and `[text](#anchor)` whose anchor matches no heading in the target page. It skips fenced blocks, ignore-marked lines, URLs and non-`.md` targets.
- **`anchorPageFor(pages)`**: maps every path suffix of each page to its full path, so an anchor lookup can start from a claim's spelling.
- **`toPath(span)`**: normalizes an inline code span into `{ path, anchor? }`. It drops:
  - URLs and `mailto:` spans
  - `./` and `../` spans
  - `/`-rooted routes
  - spans that start with `-` or `$`

  It strips a trailing `:locator`, trailing punctuation and trailing slashes, but keeps the `#anchor`.
- **`tokenOf(span, aliases, roots)`**: turns a span into a `Claim`. It applies the tsconfig aliases and drops tokens that don't look like paths or are on the allowlist.
- **`isReal(claim, own, peer, anchorsOf)`**: decides whether a claim holds.
  - Peer-prefixed claims resolve against the peer tree. If there is no peer checkout, they are skipped rather than failed.
  - Own-repo claims must resolve by suffix.
  - If the claim has an anchor and the target is a tracked `.md` page, the anchor must match one of that page's heading slugs.
- **`scanPage(markdown, context)`**: scans one page line by line over `` `…` `` inline spans. It returns the `tokens` it saw and the `findings` it couldn't resolve.
- **`DEPENDENCIES_PAGE`**: `docs/reference/package-dependencies.md`, whose dependency listings must name only installed packages.
- **`BACKEND_SCRIPTS`** (`host`, `sync:frontend`, `demo`): scripts the docs may cite that live in the backend's `package.json`. The list is named explicitly and not read from the peer.
- **`readPackage()`**: reads this repo's `package.json` scripts, dependencies and devDependencies.

## Relationships
- `../pairing/paired-backend-path`: supplies `DEFAULT_BACKEND_PATH` (for `PEER_DIRECTORY`) and `resolveBackendPath`.
- `../git-base`: supplies `gitEnvironment`. It is imported alongside `execFileSync`, presumably for running git, but that code is past the visible part of the file.
- `./code-citations`: supplies `deadCodeCitations` and `headingSlugs`. These cover `docs/…md#anchor` citations found in `src/`, `scripts/`, YAML and `.env-example`, and the heading slugs used for anchor checks.
- `./repo-references`: supplies the path-claim primitives: `ALLOWED`, `allowed`, `claimsAPath`, `NOT_A_PATH`, `readAliases`, `resolves`, `throughAliases` and `trackedTargets`.
- `./document-facts`: supplies `exportedNames`, `missingFrontMatter`, `missingScripts`, `staleListings`, `unknownContractImports` and the `DocumentPage` and `FactFinding` types. Their use is in the part of the file not shown here.

## Notes
- Only inline code spans are swept. Fenced blocks are treated as samples and ignored.
- Resolution is by suffix, so `stores/cart` matches `src/modules/cart/stores/cart`.
- A slash alone doesn't make a path (`text/html`, `grafana/loki`). A token qualifies only if it ends in a real filename or starts at something at the repo root.
- `@`-prefixed tokens are rewritten through the aliases in `tsconfig.app.json`. A token that matches no alias, such as `@vueuse/core`, is treated as an npm package.
- Anchor checks apply only to pages in this repo. The backend's headings are not parsed.
- Citing the backend by its package name rather than its directory name produces a finding.
- A page in the backend is cited as `boilerplate-node-backend/docs/…`, which exempts it from the local check.
