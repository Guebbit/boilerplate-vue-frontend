---
source: tests/unit/scripts/eslint/comment-links.spec.ts
source_sha256: 7aa3a31c88485364ef5dc1fc895b1bfa6c9f67a7566ee8c80301d3e767757ed7
context_sha256: e4e5ada7bb8de4d47f4734357a19a8101cf313e185c732c39081afcb15fc4319
generated_at: 2026-12-14T09:20:19.692189+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/scripts/eslint/comment-links.spec.ts

## Purpose
Vitest unit test for the custom ESLint rule in `scripts/eslint/comment-links`. It verifies that the rule reports comments naming a `.ts`/`.tsx` file that git does not track, while leaving `<placeholder>` paths, URLs and real tracked files alone.

## Key elements
- **RuleTester wiring**: `RuleTester.describe` and `RuleTester.it` are set to vitest's `describe` and `it`, because vitest has no globals and RuleTester looks for its runner on these statics.
- **`tester`**: a `RuleTester` configured with `ecmaVersion: 'latest'` and `sourceType: 'module'`. It uses plain script sources, since the rule reads comments from the token stream rather than the AST.
- **`tester.run('comment-links', commentLinks as never, ...)`**: runs the rule against the cases below. The `as never` cast bypasses RuleTester's rule typing.
  - **Valid cases**:
    - A comment pointing at the real tracked file `scripts/eslint/comment-links.ts`.
    - A `<paired-backend>/src/app/demo.ts` placeholder path.
    - An `https://example.com/.../gone.ts` URL.
  - **Invalid cases** (each expects a single `stale` message):
    - A line comment naming a nonexistent file under `src/infrastructure/adapters/`.
    - A block comment naming a nonexistent `./`-relative sibling `.ts` file, linted with a `filename` under `scripts/`.

## Relationships
- Imports the `commentLinks` rule from `scripts/eslint/comment-links.ts`, the only module under test.
- The "real tracked file" valid case refers to that same rule file, so the test depends on it being tracked in git.

## Notes
- The valid case uses a real path from the repo, so it depends on the git-tracked state of `scripts/eslint/comment-links.ts`. Renaming or untracking that file would break the test.
- The relative-path invalid case sets a `filename`, which suggests `./` paths are resolved against the linted file's location.
