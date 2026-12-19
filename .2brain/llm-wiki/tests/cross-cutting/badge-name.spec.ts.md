---
source: tests/cross-cutting/badge-name.spec.ts
source_sha256: 79c48c2fdfd409ce59759b7476a79a491b80a9e44016f46daff9999d7c09b437
context_sha256: 6cc61c38925229054ef1c3a190af435a89d24636e6c860c0cb12e7138b090a48
generated_at: 2026-12-19T04:33:33.575818+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/cross-cutting/badge-name.spec.ts

## Purpose
A Vitest guard that every `<v-badge>` in the app's shipped `.vue` source has an accessible name. Vuetify's badge announces as "Badge" without one, so the count never reaches screen reader users, and nothing visual or lint-based catches the omission. The test pins the invariant rather than folding the duplicated badge markup into a shared component. A shared component would not cover `AppNavIconButton`, whose `badgeLabel` prop is optional, or any future badge surface.

## Key elements
- `componentFiles(directory)`: recursively lists `.vue` files under a directory and skips any folder named `tests`.
- `tagEnd(source, start)`: finds the `>` that closes a tag, skipping any `>` inside quoted attribute values. It returns `undefined` if the tag is unterminated.
- `badgeTagsOf(source)`: returns the opening tag text of each `<v-badge` in a file. It scans quote-aware instead of using `/<v-badge[^>]*>/`. An expression such as `:content="count > 99 ? ..."` would otherwise cut the tag short and hide a later `label`, producing a false failure.
- `isNamed(tag)`: true if the tag has `label`, `:label`, `aria-label`, `:aria-label` or `aria-hidden`. `aria-hidden` marks a deliberately decorative badge.
- `badgesInSource()`: collects `{ file, tag }` for every badge under `src/`. File paths are relative to the repo root.
- Test `names every v-badge the app renders`: fails with one message per unnamed badge, in the form `<file> renders a v-badge with no label, aria-label or aria-hidden`.
- Test `is checking the badges it is meant to be checking`: a canary that requires at least one badge to be found. This stops a scanner that has silently stopped matching from passing with nothing to check.

## Relationships
No imports link it to the listed neighbors (`tests/unit/kernel/use-badge-refresh.spec.ts`, `tests/unit/scripts/mutation/ci/waves.spec.ts`). It reads app sources directly from `src/` using `node:fs`, and the docblock names `AppNavMenu`, `AppNavigation` and `AppNavIconButton` as the current badge sites.

## Notes
- Paths resolve from `process.cwd()`, so tests must run from the repo root.
- The canary's floor is 1, not the current badge count, so deleting a domain does not also delete the canary.
- The check is textual. It only sees literal `<v-badge` tags in `.vue` files, and a badge placed behind a wrapper component is not scanned.
- `isNamed` accepts a bare attribute name followed by whitespace or `=`. It does not check that the value is non-empty.
