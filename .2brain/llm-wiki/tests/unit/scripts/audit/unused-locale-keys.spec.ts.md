---
source: tests/unit/scripts/audit/unused-locale-keys.spec.ts
generated_at: 2026-12-14T09:15:04.744716+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/scripts/audit/unused-locale-keys.spec.ts

## Purpose

Vitest unit tests for the pure helper functions of the unused-locale-keys audit script. They check how locale dictionary keys are flattened, how dynamic key prefixes are extracted from source text, and how unused keys are determined.

## Key elements

- `leafPathsOf` test: a nested object is flattened into dot-joined paths, and an array counts as a single leaf. `{ a: { b, c: [...] }, d }` gives `['a.b', 'a.c', 'd']`.
- `dynamicPrefixesOf` test: from source text it extracts a template-literal prefix (`` t(`generic.${code}`) `` gives `generic.`) and a quoted prefix passed to a helper (`build('order-timeline.by-')` gives `order-timeline.by-`).
- `unusedPaths` test: given a dictionary, a source "haystack" string and a list of dynamic prefixes, it returns only keys that are never named. A key named literally (`a.used`) or sitting under a dynamic prefix (`generic.admin`) is dropped, leaving `['a.dead']`.

## Relationships

Imports `leafPathsOf`, `dynamicPrefixesOf` and `unusedPaths` from `scripts/audit/unused-locale-keys/scan.ts`, which holds the implementations under test. The spec has no other dependencies besides `vitest`.

## Notes

- Each function has one test with a small inline fixture, so the spec covers only the basic cases shown above.
- The `unusedPaths` signature is `(dictionary, haystack, dynamicPrefixes)`.
