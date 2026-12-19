---
source: scripts/docs/check-references.ts
source_sha256: ff15ab95d52d26ad2b9a2c7e3da235c41d7aed1a25891f3899bc5f691feb6a4c
context_sha256: 7933395448ab064a14a6b0a602beb2d247779de25a6cfabd3b32c17d5a15c1bf
generated_at: 2026-12-19T04:23:21.160937+00:00
model: claude-code:claude-sonnet-5-5
---

# scripts/docs/check-references.ts

## Purpose
A CLI step of `npm run check:docs-links` that checks every file path the docs claim exists against the files that actually do. `docs:build` only catches dead links between pages. This script catches dead facts, such as a page citing a path that no longer exists. It mirrors the paired backend's `scripts/docs/check-references.ts`, but the two are independent and neither is generated from the other. Each reads its own tree, aliases and peer.

## Key elements
- `ROOT`: the repo root, two levels above `scripts/docs/`. It is derived from `import.meta.url` because the package is ESM.
- `PEER_DIRECTORY`: the basename of `DEFAULT_BACKEND_PATH`. Prose cites the paired repo by this directory name.
- `MIN_PAGES` (65) and `MIN_REFERENCES` (200): floors that make a sweep fail if it silently reads too little. The comments say to raise them as the docs grow and never lower them to get a run to pass.
- `IGNORE_LINE` (`<!-- doc-paths:ignore -->`): a line carrying it is skipped whole. It is for prose that deliberately names an absent path.
- `brokenLinkAnchors(page, markdown, anchorsOf)`: finds Markdown links to a `.md` page with an `#anchor`, or to an `#anchor` on the same page, where the anchor matches no heading of the target page. It skips fenced blocks, ignore-marked lines, URL-scheme targets and non-`.md` targets.
- `anchorPageFor(pages)`: maps every path suffix of the given pages back to the full page path.
- `toPath(span)`: normalizes an inline code span into a path plus an optional `#anchor`. It rejects:
  - `NOT_A_PATH` matches
  - `http(s):` and `mailto:` URLs
  - `./` and `../` paths
  - `/`-prefixed routes
  - tokens starting with `-` or `$`

  It strips a trailing `:locator`, trailing punctuation and trailing slashes.
- `tokenOf(span, aliases, roots)`: runs `toPath`, applies `throughAliases`, and keeps the result only if `claimsAPath` is true and `allowed` is false.
- `isReal(claim, own, peer, anchorsOf)`: decides whether a claim resolves.
  - A path starting with the peer directory name resolves against the peer's file set. If there is no peer checkout, it is treated as real.
  - Otherwise the path must resolve in this repo.
  - An anchor is checked only when the target is a page whose headings are known.
- `scanPage(markdown, context)`: scans one page line by line, extracts backtick code spans, and returns `{ tokens, findings }`.
- `DEPENDENCIES_PAGE` (`docs/reference/package-dependencies.md`): the page whose dependency listings must name only installed packages.
- `BACKEND_SCRIPTS` (`host`, `sync:frontend`, `demo`): scripts the docs may cite that exist only in the paired backend. They are named explicitly rather than read from the peer.
- `readPackage()`: reads this repo's `package.json` and returns script, dependency and devDependency names. The listing is cut off after `scripts`.

## Relationships
- `../pairing/paired-backend-path`: supplies `DEFAULT_BACKEND_PATH`, used to derive the peer directory name, and `resolveBackendPath`.
- `../git-base`: supplies `gitEnvironment`. The visible part of the file imports it along with `execFileSync`, presumably for git calls, but the code that uses them is not shown.
- `./code-citations`: supplies `deadCodeCitations` and `headingSlugs`. The header says it checks `docs/…md#anchor` citations in `src/`, `scripts/`, YAML and `.env-example`. `headingSlugs` supports the anchor checks.
- `./repo-references`: supplies the shared path-claim helpers `ALLOWED`, `allowed`, `claimsAPath`, `NOT_A_PATH`, `readAliases`, `resolves`, `throughAliases` and `trackedTargets`.
- `./document-facts`: supplies `exportedNames`, `missingFrontMatter`, `missingScripts`, `staleListings`, `unknownContractImports` and the `DocumentPage` and `FactFinding` types. These checks run beyond path references. Their use is not visible in the shown portion.

## Notes
- Only inline code spans are swept. Fenced blocks count as examples, not claims.
- Resolution is by suffix, so `stores/cart` matches `src/modules/cart/stores/cart`.
- `@`-prefixed tokens are rewritten through the path aliases in `tsconfig.app.json`. A token that matches no alias, such as `@vueuse/core`, is read as an npm package.
- A slash alone does not make a path. `text/html` and `vue/no-unused-vars` are not paths. A token qualifies only if it ends in a real filename or starts at something that sits at the repo root.
- Anchors are checked only for `.md` pages in this repo. The peer's headings are not parsed.
- `docs:build` already fails on dead `./`-relative links, so this script skips them.
