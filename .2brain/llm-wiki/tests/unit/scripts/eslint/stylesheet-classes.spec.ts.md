---
source: tests/unit/scripts/eslint/stylesheet-classes.spec.ts
source_sha256: 2aefcb23fa4167a7f557570a1eef83dfd015a1abcb1dd67ecf878020baee9883
context_sha256: f2c954868e860989f9f21459df91b8345272677d71af19a0c5044626a821c501
generated_at: 2026-12-14T09:21:48.996655+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/scripts/eslint/stylesheet-classes.spec.ts

## Purpose
Vitest unit tests for `scripts/eslint/stylesheet-classes`, the helper that collects the app's own CSS classes so the `no-unknown-classes` lint rule can tell a styled class from a typo. Global classes are valid everywhere. Scoped classes are valid only in their own single-file component (SFC).

## Key elements
- **`classesOfCss` tests**
  - Class selectors are collected from compound selectors, selector lists, `:deep(...)` and rules nested in `@media`.
  - Numbers in values (`0.5rem`) and type selectors (`a`, `div`) produce no classes.
- **`readStylesheetClasses` tests**
  - They build a throwaway repo root with `mkdtempSync` in the OS temp dir. These fixture files exist only in that temp dir, not in the real repository.
  - The root contains a global CSS file at `src/styles/main.css` (`.skip-link`) and three SFCs under `src/ui/`:
    - a scoped-style SFC (`.mine`, `:deep(.child)`)
    - an unscoped-style SFC (`.shared`)
    - an SFC with no style block
  - Expected: `found.global` is `shared` and `skip-link`, so CSS files and unscoped `<style>` blocks count as global.
  - Expected: `found.scopedByFile` has an entry for the scoped SFC with `child` and `mine`, and `mine` is not in `global`.
  - Expected: the unscoped SFC has no `scopedByFile` entry.
- **`ignorePatterns` test**: `ignorePatterns(['a.b'])` returns the anchored, escaped pattern `^a\.b$`, which does not match `aXb`.

## Relationships
Imports `classesOfCss`, `ignorePatterns` and `readStylesheetClasses` from `scripts/eslint/stylesheet-classes.ts` and tests only those three exports.

## Notes
- `scopedByFile` keys are paths relative to the repo root with forward slashes.
- The temp repo is created at describe time and is never cleaned up in this file.
- Results are compared after `.toSorted()` because set order is not asserted.
