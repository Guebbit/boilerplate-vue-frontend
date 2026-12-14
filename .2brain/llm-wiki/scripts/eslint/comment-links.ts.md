---
source: scripts/eslint/comment-links.ts
source_sha256: 31fdc894a3b03d2c5721643f09f1e25616fbc2fba2e85beea2af05615ae275a5
context_sha256: ced9b2df07acca3455724fe4b961d59a5178e41c790343dba12603130796cc1b
generated_at: 2026-12-14T07:52:01.410583+00:00
model: claude-code:claude-sonnet-5-5
---

# scripts/eslint/comment-links.ts

## Purpose
Defines an ESLint rule, `commentLinks`, that scans every comment in a file for `.ts`/`.tsx` file references and reports any that don't resolve to a real file. It keeps comments from pointing at renamed or removed files, using the same resolution machinery that is applied to `docs/*.md` pages. It is deliberately not type-aware: comments are not in the AST, so it works from the token stream.

## Key elements
- `commentLinks` — the exported rule, built with `ESLintUtils.RuleCreator.withoutDocs`. It takes no options and reports one message id, `stale`. On `Program`, it iterates `context.sourceCode.getAllComments()`, blanks URLs, matches `TS_REFERENCE`, and reports each unresolved match at the comment's location.
- `URL_LIKE` — regex that blanks URLs (`scheme://…`, `www.…`) before scanning. External links are exempt because the repo doesn't control whether they rot.
- `TS_SEGMENT` / `TS_REFERENCE` — regex pieces for a `.ts`/`.tsx` path whose segments may be ordinary words or `<placeholder>`s. Placeholders are built into the regex so a path like `src/modules/<name>/module.ts` is captured whole and skipped, not left with a dangling segment.
- `targets()` — lazily caches `trackedTargets(ROOT)` in a module-level variable, so git's file list is read once per lint run rather than once per file.
- `resolvesTsReference(reference, filename)` — decides whether a reference is valid:
  - A reference containing `<` always passes.
  - `./` and `../` references are resolved against the directory of the file containing the comment, using `existsSync`.
  - Anything else passes if it doesn't claim a path (`claimsAPath`), matches an allowed prefix (`allowedPathPrefix`), or resolves by suffix against tracked files (`resolves`).

## Relationships
- `scripts/docs/repo-references.ts` — supplies `trackedTargets`, `resolves`, `claimsAPath`, `allowed` (imported as `allowedPathPrefix`) and `ROOT`. This is the machinery shared with the checker for `docs/*.md` pages, including its exceptions for gitignored-but-real files.
- `scripts/eslint/index.ts` — the plugin entry point that presumably registers this rule. The file itself doesn't show that.
- `tests/unit/scripts/eslint/comment-links.spec.ts` — the unit tests for this rule.

## Notes
- Markdown references are intentionally not checked, such as a comment naming a root-level plan doc. The module comment explains that no pattern could match every way a doc is named without flagging prose.
- Relative paths are resolved against the linted file's location. Non-relative paths are matched by suffix against git-tracked files, so they don't have to be full repo paths.
- `targetsCache` persists for the process lifetime, so files created after the first lookup aren't seen within the same run.
