---
source: src/ui/molecules/page-size-options.ts
source_sha256: 1d136aa0376a62ae9965fcdabd9ee0811471c80855e390a4d1c8f4badb370fc1
context_sha256: 1ab238f2cbc5430219332e2f44d41ef03760b53727451bfaf698807d6245f86d
generated_at: 2026-12-14T11:31:21.209545+00:00
model: claude-code:claude-sonnet-5-5
---

# src/ui/molecules/page-size-options.ts

## Purpose
Holds the default page-size choices (rows per page) that `PageSizeSelect.vue` offers. It lives in its own file because `<script setup>` cannot carry a runtime named export that a caller might want independently of the component.

## Key elements
- `DEFAULT_PAGE_SIZES` — exported array `[10, 25, 50]`. These are the row counts every list in the app offers unless a caller needs its own.

## Relationships
- `PageSizeSelect.vue` is the component these defaults are for. The module comment names it as the consumer. This file's content doesn't show how the component imports or applies the constant.
- Callers can import the constant without importing the component.

## Notes
- It is a default, not a fixed list. The source comment says admin's audit log passes a larger set instead.
