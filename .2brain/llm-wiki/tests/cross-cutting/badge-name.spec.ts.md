---
source: tests/cross-cutting/badge-name.spec.ts
source_sha256: 79c48c2fdfd409ce59759b7476a79a491b80a9e44016f46daff9999d7c09b437
context_sha256: e1390a3a89d4e334fab2f532c27607e25ec5ec6185832b5ea5dba1c5e4007e12
generated_at: 2026-12-14T11:35:54.116817+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/cross-cutting/badge-name.spec.ts

## Purpose
A Vitest guard that every `<v-badge>` in the app's Vue source has an accessible name. Without a `label`, Vuetify's badge is announced as "Badge" and the count never reaches a screen reader. The omission is visually invisible and no lint rule catches it. The test pins the invariant across the whole app instead of relying on a shared component, because badges are rendered inline in `AppNavMenu` and `AppNavigation`, and via the `badgeLabel` prop on `AppNavIconButton`. That prop is optional.

## Key elements
- `componentFiles(directory)`: recursively lists `.vue` files under a directory and skips any folder named `tests`.
- `tagEnd(source, start)`: finds the `>` that closes a tag. It skips any `>` inside quoted attribute values and returns `undefined` if the tag is unterminated.
- `badgeTagsOf(source)`: returns the opening tag text of every `<v-badge` in a file. It uses a quote-aware scan, not `/<v-badge[^>]*>/`. A naive match would cut the tag at a `>` inside a value such as `:content="count > 99 ? ..."`. That would hide later attributes like `label` and falsely flag a correct badge.
- `isNamed(tag)`: true if the tag has `label`, `:label`, `aria-label`, `:aria-label` or `aria-hidden` as an attribute.
- `badgesInSource()`: collects `{ file, tag }` for every badge under `src/`. File paths are relative to the repo root.
- Test `names every v-badge the app renders`: asserts that the list of unnamed badges is empty. Failure messages read `<file> renders a v-badge with no label, aria-label or aria-hidden`.
- Test `is checking the badges it is meant to be checking`: a canary that asserts at least one badge is found.

## Relationships
The file is standalone and uses only `vitest`, `node:fs` and `node:path`. The graph lists `tests/unit/kernel/use-badge-refresh.spec.ts` as a neighbor. Nothing in this file imports or references it.

## Notes
- The scan reads `src/` relative to `process.cwd()`, so the test must run from the repo root.
- `aria-hidden` counts as a name on purpose. It is how a purely decorative badge, such as a status dot, deliberately opts out.
- The canary exists so a scanner that stops matching, for example after a Vuetify rename or badges moving behind a wrapper, can't pass by finding nothing. Its floor is 1 rather than the current badge count, so deleting a domain doesn't also delete the canary.
- The check is textual. It only sees literal `<v-badge` tags in `.vue` files. Badges rendered through a wrapper component such as `AppNavIconButton` are not inspected here. Only the `v-badge` inside the wrapper is.
- The duplication between the two list-entry components is deliberate, per the header comment.
