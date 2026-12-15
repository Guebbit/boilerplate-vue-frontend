---
source: tests/unit/scripts/audit/unused-locale-keys.spec.ts
source_sha256: 6263c64fe3efab7240b58329239854fbcf28adf66aa46b44b69ee62de5db5132
context_sha256: 390540eb6e160d1a2dcce04070fb46f0eb2ece56eefc76c471d5449116b03069
generated_at: 2026-12-15T05:38:24.793417+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/scripts/audit/unused-locale-keys.spec.ts

## Purpose

Vitest unit tests for the helper functions of the unused-locale-keys audit script. They check how translation dictionaries are flattened into key paths, how dynamic key prefixes are detected in source text, and how unused keys are determined.

## Key elements

- `describe('leafPathsOf')`: checks that nested object keys are joined with `.` and that an array counts as a single leaf. For `{ a: { b: 'x', c: ['p', 'q'] }, d: 'y' }` it expects `['a.b', 'a.c', 'd']`.
- `describe('dynamicPrefixesOf')`: checks that a template-literal prefix (`` t(`generic.${code}`) ``) and a quoted prefix passed to a helper (`build('order-timeline.by-')`) are both extracted. It expects `['generic.', 'order-timeline.by-']`.
- `describe('unusedPaths')`: given a dictionary, a source "haystack" string and a list of dynamic prefixes, checks that a key named literally (`a.used`) is dropped, a key under a dynamic prefix (`generic.admin` under `generic.`) is dropped, and a key nothing references (`a.dead`) is kept. It expects `['a.dead']`.

## Relationships

- Imports `leafPathsOf`, `dynamicPrefixesOf` and `unusedPaths` from `scripts/audit/unused-locale-keys/scan.ts`, and tests only those three exports.

## Notes

- Each function has a single test case, so edge cases are not covered. The tests use small inline fixtures and do not read real locale files.
