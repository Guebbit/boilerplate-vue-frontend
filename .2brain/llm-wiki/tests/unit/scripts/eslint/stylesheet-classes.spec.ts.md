---
source: tests/unit/scripts/eslint/stylesheet-classes.spec.ts
source_sha256: 2aefcb23fa4167a7f557570a1eef83dfd015a1abcb1dd67ecf878020baee9883
context_sha256: f2c954868e860989f9f21459df91b8345272677d71af19a0c5044626a821c501
generated_at: 2026-12-14T12:37:58.679976+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/scripts/eslint/stylesheet-classes.spec.ts

## Purpose
Vitest unit tests for `scripts/eslint/stylesheet-classes`, which reads the app's own CSS classes so the `no-unknown-classes` lint rule can tell a class the app styles from a typo. A global class is valid everywhere. A scoped class is valid only in its own SFC.

## Key elements
- **`classesOfCss` tests**
  - Class selectors are collected, including compound selectors, comma lists, `:deep(...)` and rules nested in `@media`.
  - Numbers in values (`0.5rem`) and type selectors (`a`, `div`) produce no classes.
- **`readStylesheetClasses` tests**
  - Build a throwaway repo root with `mkdtempSync` in the OS temp dir. It holds one global CSS file under `src/styles/` and three SFC fixtures under `src/ui/`: one with `<style scoped>`, one with an unscoped `<style>`, and one with no style block. These fixtures exist only in the temp directory, not in this repository.
  - CSS files and unscoped `<style>` blocks count as global (`found.global` is `shared` and `skip-link`).
  - Classes from `<style scoped>`, including `:deep(.child)`, go into `found.scopedByFile`, keyed by the root-relative SFC path (`mine` and `child`). They never reach `global`.
  - An SFC without a scoped style block gets no `scopedByFile` entry.
- **`ignorePatterns` test**: each name becomes an anchored, escaped regex string. `['a.b']` gives `^a\.b$`, which does not match `aXb`.

## Relationships
It imports `classesOfCss`, `ignorePatterns` and `readStylesheetClasses` from `scripts/eslint/stylesheet-classes.ts` and tests them directly. The tests don't touch the `no-unknown-classes` rule itself.

## Notes
- The fixture is created once in the `describe` body, not in a `beforeAll`. The temp directory is never cleaned up.
- Results are compared after `.toSorted()`, so ordering is not asserted.
