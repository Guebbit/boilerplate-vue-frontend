---
source: scripts/ci/unpushed.ts
source_sha256: 2ac40043fab91061877109034d2dbf01299fda9ee29f0604d9244225a6cdc6fe
context_sha256: a5e9725559dfa383faf89fca48001d159066b227c6a6909ff0a37a5a7bf950ef
generated_at: 2026-12-19T04:22:31.056746+00:00
model: claude-code:claude-sonnet-5-5
---

# scripts/ci/unpushed.ts

## Purpose
A warn-only check (`npm run check:unpushed`) that flags commits that have waited more than a day for a push to `origin`. The age is measured from the oldest commit that no `origin` branch has. It never fails the run. It is skipped under CI and when there is no `origin` remote. A comment in the file says the frontend carries a byte-identical copy.

## Key elements
- `unpushedWarning(committedAt, now)` is the only export. It is a pure function.
  - `committedAt` holds commit times in seconds since the epoch. `now` is in milliseconds.
  - It computes the whole hours since the oldest commit.
  - It returns `"<n> commit(s) not on origin, the oldest <h> h old: push the branch."` when there is at least one commit and the age is at least `WARN_AFTER_HOURS` (24). Otherwise it returns `undefined`.
- `HOUR_MS` and `WARN_AFTER_HOURS` are module constants and are not exported.
- Entry-point block:
  - It runs only when `process.argv[1]` has the basename `unpushed.ts` and `CI` is unset.
  - If `origin` is among the remotes, it runs `git log HEAD --not --remotes=origin --format=%ct` and parses the output into numbers. Otherwise it uses an empty list.
  - It then prints either `[unpushed] nothing waits for a push.` or `[unpushed] warning: …` through `console.info`.

## Relationships
- `tests/unit/scripts/ci/unpushed.spec.ts` tests `unpushedWarning`. The entry-point guard lets a test import the function without running git.

## Notes
- Shebang is `#!/usr/bin/env tsx`.
- `Math.min(...committedAt)` is evaluated before the length check. With an empty array it gives `Infinity`, so `hours` is not a finite number. The `committedAt.length > 0` check then makes the function return `undefined`.
- The script uses `console.info` and exits normally even when it warns.
