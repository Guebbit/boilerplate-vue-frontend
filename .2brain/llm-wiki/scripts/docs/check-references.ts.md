---
source: scripts/docs/check-references.ts
generated_at: 2026-12-14T07:45:50.638696+00:00
model: claude-code:claude-sonnet-5-5
---

# scripts/docs/check-references.ts

## Purpose
A CLI step of `npm run check` that verifies every file path the docs *claim* exists actually does. `docs:build` already rejects dead links between pages, but nothing catches a dead *fact* (e.g. a page citing a path that no longer exists). This script sweeps the docs' inline code spans and reports unresolved paths and anchors. It is a deliberate mirror of the paired backend's own `check-references.ts`: the same idea, with each repo reading its own tree, aliases and peer. Neither is generated from the other.

## Key elements
- **`ROOT`**: repo root, computed from `import.meta.url` (ESM, no `__dirname`).
- **`PEER_DIRECTORY`**: basename of `DEFAULT_BACKEND_PATH`. Tokens starting with it are resolved in the paired repo.
- **`MIN_PAGES` (65) / `MIN_REFERENCES` (200)**: floors so a sweep that silently reads nothing fails instead of reporting a clean tree. They are meant to be raised as the docs grow and never lowered to make a run pass.
- **`IGNORE_LINE`** (`<!-- doc-paths:ignore -->`): a line carrying it is skipped whole, for prose that deliberately names an absent path.
- **`brokenLinkAnchors(page, markdown, anchorsOf)`**: finds Markdown links of the form `[text](some-page.md#anchor)` and `[text](#anchor)` whose anchor matches no heading of the target page. It skips fenced blocks, ignore-marked lines, other sites and non-`.md` targets.
- **`anchorPageFor(pages)`**: maps every path tail (suffix) of the pages to the full page path, so a claim's spelling can be looked up directly.
- **`toPath(span)`**: normalizes a code span into `{path, anchor?}`. It drops URLs, `./` and `../` relatives, and `/` routes. It strips `:42` / `:name` locators, trailing punctuation and trailing slashes, and keeps `#anchor`.
- **`tokenOf(span, aliases, roots)`**: runs `toPath`, then `throughAliases`, `claimsAPath` and `allowed`, to produce a `Claim` or nothing.
- **`isReal(claim, own, peer, anchorsOf)`**: tests whether a claim resolves. A peer-prefixed path resolves against the peer's file set, and that check is skipped when there is no peer checkout. Otherwise it resolves by suffix in this repo, then checks any anchor against the page's headings. The anchor check applies only to pages tracked in this repo.
- **`scanPage(markdown, context)`**: goes line by line over a page's inline code spans, honouring the ignore marker. It returns `{tokens, findings}`.
- **`DEPENDENCIES_PAGE`** (`docs/reference/package-dependencies.md`): the page whose dependency listings must name only installed packages.
- **`BACKEND_SCRIPTS`** (`host`, `sync:frontend`, `demo`): scripts the docs may cite that belong to the backend. They are a fixed list, not read from the peer.
- **`readPackage()`**: reads this repo's `package.json` and returns its script, dependency and devDependency names.

## Relationships
- **`./repo-references`**: supplies the path-claim machinery: `ALLOWED`/`allowed`, `claimsAPath`, `NOT_A_PATH`, `readAliases`, `resolves`, `throughAliases` and `trackedTargets`.
- **`./code-citations`**: `deadCodeCitations` checks `docs/…md#anchor` citations in `src/`, `scripts/`, YAML and `.env-example`. `headingSlugs` supplies the heading anchors that anchor checks compare against.
- **`./document-facts`**: supplies further doc checks (`exportedNames`, `missingFrontMatter`, `missingScripts`, `staleListings`, `unknownContractImports`) and the `DocumentPage` and `FactFinding` types. The visible part of the file imports them but does not show how they are used.
- **`../pairing/paired-backend-path`**: `DEFAULT_BACKEND_PATH` and `resolveBackendPath` locate the peer repo.
- **`../git-base`**: `gitEnvironment` is imported. Together with `execFileSync`, it presumably serves git calls to enumerate tracked files, but that code is not visible here.

## Notes
- Only inline code spans are swept. Fenced blocks are treated as samples and ignored.
- Resolution is by suffix, so `stores/cart` matches `src/modules/cart/stores/cart`.
- `@`-prefixed tokens are rewritten through `tsconfig.app.json` path aliases. A token matching no alias, such as `@vueuse/core`, is treated as an npm package.
- A bare slash does not make a path (`text/html`, `grafana/loki`, `vue/no-unused-vars`). A token qualifies only if it ends in a real filename or starts at something at this repo's root.
- Citing the peer by its package name rather than its directory name is reported as a finding.
- The `#anchor` check covers only `.md` pages in this repo. The peer's headings are its own concern.
- The shebang is `tsx`, and the file is ESM.
