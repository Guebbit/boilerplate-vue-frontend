---
source: tests/unit/scripts/spec-headers.spec.ts
source_sha256: 191ae62b915a135fb63767f131b1230bc13518bc464c4c14453b4d79cfc5c95f
context_sha256: 5b4140c1aca2e567eed81d5be1430d489661f5b1b875bc449f57bbcc32205584
generated_at: 2026-12-15T05:40:05.523769+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/scripts/spec-headers.spec.ts

## Purpose
Vitest unit tests for the `requires-module` header check in `scripts/spec-headers.ts`. Instead of scanning the real checkout, each test builds a small scratch tree in a temp directory and verifies which headers `headerProblems` accepts and which it reports.

## Key elements
- `root` — the scratch checkout root. `beforeEach` creates it with `mkdtempSync` under the OS temp dir (prefix `spec-headers-`), and `afterEach` removes it.
- `write(relative, content)` — helper that writes a file under `root` and creates any missing parent folders.
- `describe('headerProblems')` — uses a fixed list of known modules, `['cart', 'orders']`. Its cases are:
  - A file in `tests/e2e/specs/journeys/` with no header produces `<path> has no "// requires-module: a, b" (or "none") line.`
  - A journey with `// requires-module: none`, or with real module names separated by commas and extra spaces (`cart,  orders`), produces no problems.
  - An unknown name anywhere under `tests/e2e/specs/` (the test places a spec directly in `specs/` with `cart, carts`) produces `<path> requires "carts", which is not a module.`
  - A spec outside `journeys/` with no header (the test uses `keyboard.cy.ts`) is not reported.
  - If there is no specs folder, the result is an empty list.

## Relationships
- Imports `headerProblems` from `scripts/spec-headers.ts` and calls it as `headerProblems(root, known)`. It passes a root directory and a list of known module names, and it expects an array of problem strings.

## Notes
- Problem paths are reported relative to the root, using forward slashes (`tests/e2e/specs/...`).
- Two rules are visible in the tests. A header is mandatory only for files under `specs/journeys/`. Module names are validated for every file under `specs/`.
