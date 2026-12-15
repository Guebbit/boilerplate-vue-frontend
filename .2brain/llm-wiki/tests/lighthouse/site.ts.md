---
source: tests/lighthouse/site.ts
source_sha256: 2d2d0547719bbd195089ba4cf5cfaddcef347f6be4592663539d9f3bc085be7d
context_sha256: 529e2c1132a0cc53ed5d5d4d3d3848eb222f7693118314d22a0509e7a4f4fd48
generated_at: 2026-12-14T11:54:31.824909+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/lighthouse/site.ts

## Purpose
Declares the Lighthouse cases and audit exceptions that belong to no module: the shell's landing page, plus the exceptions that apply to every case. Most cases live with their modules; this file holds the leftovers. The background is in `docs/understand/tours.md`.

## Key elements
- `siteCases` — a `readonly LighthouseCase[]` with a single entry, `shell/home`. It points at route `/en` and has `seo: true`. The landing page has a hero and a consent banner, and is public and crawlable.
- `SITE_EXCEPTIONS` — a `Readonly<Record<string, string>>` that maps an audit id to the reason it is accepted. These audits are accepted for every case. It is currently empty.

## Relationships
- Imports the `LighthouseCase` type from `tests/support/lighthouse/case.ts`. That type defines the shape of each case (`name`, `route`, `seo`).
- `scripts/lighthouse/run.ts` is a graph neighbor of this file. The file itself doesn't show how the runner consumes `siteCases` and `SITE_EXCEPTIONS`.

## Notes
- A stale exception fails the run. Remove each entry when its cause goes away.
- Each exception value should state why the audit is accepted.
