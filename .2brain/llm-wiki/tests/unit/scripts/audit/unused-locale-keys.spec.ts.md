---
source: tests/unit/scripts/audit/unused-locale-keys.spec.ts
source_sha256: 6263c64fe3efab7240b58329239854fbcf28adf66aa46b44b69ee62de5db5132
context_sha256: 390540eb6e160d1a2dcce04070fb46f0eb2ece56eefc76c471d5449116b03069
generated_at: 2026-12-14T12:30:44.847368+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/scripts/audit/unused-locale-keys.spec.ts

## Purpose
Vitest unit tests for the helper functions used by the unused-locale-keys audit script. They pin down how locale dictionaries are flattened into key paths, how dynamic key prefixes are detected in source text, and how unused keys are determined.

## Key elements
- `describe('leafPathsOf')` — checks that nested objects are flattened into dot-joined paths and that an array counts as a single leaf (`{ a: { b, c: [...] }, d }` → `['a.b', 'a.c', 'd']`).
- `describe('dynamicPrefixesOf')` — checks that a prefix is extracted from a template literal (`` t(`generic.${code}`) `` → `generic.`) and from a quoted string passed to a helper (`build('order-timeline.by-')` → `order-timeline.by-`).
- `describe('unusedPaths')` — checks that, given a dictionary, a source "haystack" string, and a list of dynamic prefixes, a key is reported only if it is not named literally (`a.used`) and does not fall under a dynamic prefix (`generic.admin` under `generic.`). The expected result is `['a.dead']`.

## Relationships
- Imports `leafPathsOf`, `dynamicPrefixesOf`, and `unusedPaths` from `scripts/audit/unused-locale-keys/scan.ts`, and is the only thing visible here that exercises them. The tests use inline fixtures and do not touch real locale files.

## Notes
- Each function has a single test case, so edge cases beyond those shown are not covered here.
