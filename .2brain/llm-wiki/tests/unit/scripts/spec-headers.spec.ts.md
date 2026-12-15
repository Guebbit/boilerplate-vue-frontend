---
source: tests/unit/scripts/spec-headers.spec.ts
source_sha256: 191ae62b915a135fb63767f131b1230bc13518bc464c4c14453b4d79cfc5c95f
context_sha256: 5b4140c1aca2e567eed81d5be1430d489661f5b1b875bc449f57bbcc32205584
generated_at: 2026-12-14T12:41:21.720013+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/scripts/spec-headers.spec.ts

## Purpose
Vitest unit tests for the `requires-module` header check in `scripts/spec-headers.ts`. Rather than scanning the real checkout, each test builds a small scratch tree in a temp directory and asserts which headers `headerProblems` accepts and which it reports.

## Key elements
- `root` — the scratch checkout root. `beforeEach` creates it with `mkdtempSync` under the OS temp dir, and `afterEach` removes it recursively.
- `write(relative, content)` — helper that writes a file under `root` and creates any missing parent folders.
- `describe('headerProblems')` — uses a fixed list of known modules, `['cart', 'orders']`. Its cases are:
  - A file in `tests/e2e/specs/journeys/` with no header yields `<path> has no "// requires-module: a, b" (or "none") line.`
  - A journey with `// requires-module: none`, or with known names separated by commas and extra spaces (`cart,  orders`), yields no problems.
  - An unknown name in a spec anywhere under `tests/e2e/specs/` yields `<path> requires "carts", which is not a module.`
  - A spec outside `journeys/` with no header yields no problems.
  - A root with no specs folder yields `[]`.

## Relationships
- Tests `headerProblems(root, knownModules)` from `scripts/spec-headers.ts`. It is the only dependency under test.
- The test fixes the contract of that function: it takes a root path and a list of module names and returns an array of message strings. Paths in the messages are relative to the root.

## Notes
- The headers are only required in `journeys/`. The unknown-module check applies to any spec under `tests/e2e/specs/`.
- Messages are compared with exact `toEqual`, so any wording change in the script's output will fail these tests.
