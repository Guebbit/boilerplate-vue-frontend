---
source: tests/unit/scripts/eslint/comment-links.spec.ts
source_sha256: 7aa3a31c88485364ef5dc1fc895b1bfa6c9f67a7566ee8c80301d3e767757ed7
context_sha256: e4e5ada7bb8de4d47f4734357a19a8101cf313e185c732c39081afcb15fc4319
generated_at: 2026-12-14T12:36:27.179635+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/scripts/eslint/comment-links.spec.ts

## Purpose
Unit test for the custom ESLint rule `commentLinks`. It checks that the rule reports a comment naming a `.ts`/`.tsx` file that git does not track. It also checks that the rule ignores `<placeholder>` paths, URLs and real tracked files.

## Key elements
- **RuleTester wiring**: `RuleTester.describe` and `RuleTester.it` are set to vitest's `describe` and `it`, because vitest has no globals.
- **`tester`**: a `RuleTester` configured with `ecmaVersion: 'latest'` and `sourceType: 'module'`. The sources are plain scripts, since the rule reads comments from the token stream and not the AST.
- **`tester.run('comment-links', commentLinks as never, …)`**: runs the cases below. The `as never` cast bypasses the rule's type against `RuleTester`'s expected type.
  - **Valid**:
    - A comment naming the tracked file `scripts/eslint/comment-links.ts`.
    - A `<paired-backend>/src/app/demo.ts` placeholder path.
    - An `https://example.com/.../gone.ts` URL.
  - **Invalid** (each expects one error with `messageId: 'stale'`):
    - A line comment naming a nonexistent `.ts` file under a `src/` path.
    - A block comment naming a nonexistent `./`-relative `.ts` sibling, linted with a custom `filename` under `scripts/`.

## Relationships
- Imports `commentLinks` from `scripts/eslint/comment-links.ts`, the only module under test.
- The "tracked file" valid case points at that same rule file, so the test relies on it being tracked in git.

## Notes
- The relative-path invalid case sets a `filename` under `scripts/`, which suggests relative paths are resolved against the linted file's location.
- The valid case for a real file depends on git tracking, so results depend on the repository state when the test runs.
