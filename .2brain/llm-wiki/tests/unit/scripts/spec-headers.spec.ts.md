---
source: tests/unit/scripts/spec-headers.spec.ts
generated_at: 2026-12-14T09:25:14.552512+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/scripts/spec-headers.spec.ts

## Purpose
Vitest unit tests for the `requires-module` header check in `scripts/spec-headers.ts`. Instead of scanning the real checkout, each test builds a small scratch directory tree and verifies which headers `headerProblems` accepts and which it reports.

## Key elements
- `root` — path of a fresh temp directory (`spec-headers-` prefix under the OS tmpdir), created in `beforeEach` and removed in `afterEach`.
- `write(relative, content)` — helper that writes a file under `root`, creating parent folders.
- `describe('headerProblems')` with `known = ['cart', 'orders']` as the valid module names, and these cases:
  - A file in `tests/e2e/specs/journeys/` with no header produces `<path> has no "// requires-module: a, b" (or "none") line.`
  - `// requires-module: none` and comma-separated real names (extra whitespace allowed, e.g. `cart,  orders`) produce no problems.
  - An unknown name anywhere under `tests/e2e/specs/` produces `<path> requires "carts", which is not a module.`
  - A spec outside `journeys/` without a header is not reported.
  - A missing specs folder yields `[]`.

## Relationships
- Imports `headerProblems` from `scripts/spec-headers.ts` and calls it as `headerProblems(root, knownModules)`. It returns an array of problem message strings, and an empty array means no problems.

## Notes
- Reported paths are relative to the root and use forward slashes, for example `tests/e2e/specs/legacy.cy.ts`.
- The header is only required for files under `specs/journeys/`. Header values are validated for any spec under `specs/`.
