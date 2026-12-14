---
source: tests/cross-cutting/badge-name.spec.ts
source_sha256: 79c48c2fdfd409ce59759b7476a79a491b80a9e44016f46daff9999d7c09b437
context_sha256: e1390a3a89d4e334fab2f532c27607e25ec5ec6185832b5ea5dba1c5e4007e12
generated_at: 2026-12-14T08:38:03.818928+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/cross-cutting/badge-name.spec.ts

## Purpose
A Vitest guard that scans every shipped `.vue` file under `src/` and asserts that each `<v-badge>` has an accessible name. Without a `label`, Vuetify's badge is announced as "Badge" and the count never reaches a screen reader. The omission is visually invisible and no lint rule catches it, so the invariant is pinned in a test rather than by a shared component. The file's docblock says a shared `AppNavEntry` would not cover `AppNavIconButton`, which wraps a button rather than a list item, or any future surface.

## Key elements
- `componentFiles(directory)`: recursively lists `.vue` files, skipping any directory named `tests`.
- `tagEnd(source, start)`: finds the `>` that closes a tag, ignoring `>` inside quoted attribute values. Returns `undefined` if the tag is unterminated.
- `badgeTagsOf(source)`: returns the opening tag text of every `<v-badge`. It uses the quote-aware scan instead of `/<v-badge[^>]*>/`. Expressions like `:content="count > 99 ? '99+' : count"` would otherwise truncate the tag and hide a later `label`.
- `isNamed(tag)`: a regex check for `label`, `:label`, `aria-label`, `:aria-label` or `aria-hidden` as an attribute.
- `badgesInSource()`: collects `{ file, tag }` for every badge in `src/`, with the file path relative to the repo root.
- Tests in `describe('a badge says what it counts')`:
  - `names every v-badge the app renders`: expects the list of unnamed badges (one message per offending file) to be empty.
  - `is checking the badges it is meant to be checking`: a canary asserting at least one badge is found, so a scanner that silently stops matching can't pass.

## Relationships
The graph lists `tests/unit/kernel/use-badge-refresh.spec.ts` as a neighbor. This file does not import it or share code with it. Both concern badges, but this one is a static source scan.

## Notes
- It uses `process.cwd()` as the repo root, so tests must run from the repo root.
- `aria-hidden` is accepted for purely decorative badges, such as a status dot with no information. The docblock describes this as a deliberate claim.
- The canary's floor is 1 rather than the current badge count, so removing a domain doesn't also remove the canary.
- The docblock names the current badge surfaces as `AppNavMenu` and `AppNavigation` (inline `<v-badge>`) and `AppNavIconButton` (via an optional `badgeLabel` prop). The test only inspects literal `<v-badge` tags, so it does not check whether `badgeLabel` is passed.
- The failure message names only the file, not the specific tag.
