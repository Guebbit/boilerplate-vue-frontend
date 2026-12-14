---
source: src/ui/molecules/page-size-options.ts
source_sha256: 1d136aa0376a62ae9965fcdabd9ee0811471c80855e390a4d1c8f4badb370fc1
context_sha256: 1ab238f2cbc5430219332e2f44d41ef03760b53727451bfaf698807d6245f86d
generated_at: 2026-12-14T08:33:55.299141+00:00
model: claude-code:claude-sonnet-5-5
---

# src/ui/molecules/page-size-options.ts

## Purpose
Holds the default row-count options that `PageSizeSelect.vue` offers. It lives in its own file because `<script setup>` cannot carry a runtime named export that a caller might want independently of the component.

## Key elements
- `DEFAULT_PAGE_SIZES` — exported array `[10, 25, 50]`: the page sizes every list in the app offers unless a caller needs its own.

## Relationships
- `PageSizeSelect.vue` — the component these defaults are for, per the module doc comment. The file itself imports nothing.
- Callers that need different sizes pass their own set instead. The admin audit log, for example, passes a larger set.

## Notes
- Import this constant from the `.ts` file, not from the Vue component.
