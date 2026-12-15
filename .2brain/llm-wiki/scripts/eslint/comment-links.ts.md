---
source: scripts/eslint/comment-links.ts
source_sha256: 31fdc894a3b03d2c5721643f09f1e25616fbc2fba2e85beea2af05615ae275a5
context_sha256: ced9b2df07acca3455724fe4b961d59a5178e41c790343dba12603130796cc1b
generated_at: 2026-12-14T09:39:40.231187+00:00
model: claude-code:claude-sonnet-5-5
---

# scripts/eslint/comment-links.ts

## Purpose
Defines an ESLint rule, `commentLinks`, that checks every comment in a file for `.ts`/`.tsx` file references and reports any that don't resolve to a real file. This stops renamed or deleted files from leaving comments that point at nothing. It is the source-comment counterpart of the `docs/*.md` reference check in `scripts/docs/check-references.ts`.

## Key elements
- `commentLinks` — the exported rule, built with `ESLintUtils.RuleCreator.withoutDocs`. It takes no options and reports a single message id, `stale`. On `Program`, it walks `context.sourceCode.getAllComments()`, blanks out URLs, finds `.ts`/`.tsx` references, and reports each unresolved one at the comment's location with the reference in the message.
- `URL_LIKE` — regex that blanks `scheme://…` and `www.…` text before scanning. External links are therefore exempt.
- `TS_SEGMENT` / `TS_REFERENCE` — the regex pieces for a path ending in `.ts`/`.tsx`. A path segment is either an ordinary word or a `<placeholder>`. Placeholders are matched inside the regex so a path such as `src/modules/<name>/module.ts` is captured whole.
- `targets()` — lazily caches the output of `trackedTargets(ROOT)` in a module-level variable, so the tracked-file list is read once per lint run rather than once per file.
- `resolvesTsReference(reference, filename)` — decides whether a reference is valid:
  - A reference containing `<` always passes.
  - A `./` or `../` reference is resolved against the directory of the file containing the comment, using `existsSync`.
  - Anything else passes if `claimsAPath(roots, reference)` is false, if `allowedPathPrefix(reference)` is true, or if `resolves(own, reference)` matches a git-tracked file by suffix.

## Relationships
- `scripts/docs/repo-references.ts` — supplies the shared machinery this rule imports: `allowed` (imported as `allowedPathPrefix`), `trackedTargets`, `resolves`, `claimsAPath` and `ROOT`. It is the same logic the docs checker uses, including the exceptions for gitignored-but-real files.
- `scripts/eslint/index.ts` — the likely place the rule is registered. This file doesn't show that registration.
- `tests/unit/scripts/eslint/comment-links.spec.ts` — the unit tests for this rule.

## Notes
- Markdown references are deliberately not checked. The module comment says a pattern that catches every way a doc can be named would flag ordinary prose, and a filename pattern would miss bare names.
- The rule is not type-aware. Comments are not in the AST, so it works from the comment list rather than from nodes.
- The tracked-file cache is never invalidated, so a long-lived process (such as an editor integration) sees the file list as it was on first use.
