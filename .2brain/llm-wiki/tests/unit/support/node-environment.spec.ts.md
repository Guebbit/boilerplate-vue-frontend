---
source: tests/unit/support/node-environment.spec.ts
source_sha256: 0d93a55c726ccfbb329cf668028e3e11b848661bea6ed91e2d147cb937c685bb
context_sha256: 1db6f1e92515af6467e76d17917651897685b578d8c480dda6db78731674b2a0
generated_at: 2026-12-14T12:41:52.335282+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/support/node-environment.spec.ts

## Purpose
A regression test confirming that the unit test setup file can load in a Vitest `node` environment, where no DOM exists. Without this check, a spec running under `@vitest-environment node` could crash before it starts.

## Key elements
- `// @vitest-environment node` — file-level directive that makes Vitest run this spec without a DOM.
- `describe('unit setup in the node environment')` — the single test suite.
- `it('loads without a DOM')` — asserts that `typeof HTMLElement` is `'undefined'`. This confirms the environment really is DOM-free.

## Relationships
The file has no dependency-graph neighbors and imports only `describe`, `expect` and `it` from `vitest`. It does not import the setup file itself. The comment says the unit setup file must load in this environment, so the test relies on Vitest's setup process to load it.

## Notes
- The assertion only checks that the DOM is absent. It passes if the spec starts at all. A setup file that touched DOM globals would crash the run before the assertion executes.
- Removing the `@vitest-environment node` directive would defeat the test's purpose.
