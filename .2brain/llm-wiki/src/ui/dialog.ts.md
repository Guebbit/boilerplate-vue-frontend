---
source: src/ui/dialog.ts
source_sha256: e71090a3d7b0e3e165cea581e8c3f035ec8139f61837b5b4ed5ee4f9c83cf203
context_sha256: 1db6f1e92515af6467e76d17917651897685b578d8c480dda6db78731674b2a0
generated_at: 2026-12-14T08:31:24.598892+00:00
model: claude-code:claude-sonnet-5-5
---

# src/ui/dialog.ts

## Purpose
A Pinia store that provides an async, themeable, queued replacement for `globalThis.confirm()`. Callers push a request and await a boolean promise. The store only holds the queue and the promises. It imports no Vuetify and knows nothing about rendering, so it can be tested in jsdom without a component tree.

## Key elements
- **`DialogRequest`** (exported interface): what a confirmation asks.
  - `message` is required.
  - `title`, `confirmLabel`, `cancelLabel` and `color` (`'primary' | 'error' | 'warning'`) are optional.
  - `link` is an optional `{ to: RouteLocationRaw; label: string; note: string }`, shown below the question and opened in a new tab.
  - All strings must arrive already translated, and `link.to` must already be localized.
- **`DialogEntry`** (internal): a `DialogRequest` plus a monotonically increasing `id` and the `resolve` function of the caller's promise.
- **`useDialogStore`** (exported, store id `'dialog'`), which returns:
  - `queue`: a `ref` of pending entries, oldest first.
  - `confirm(request)`: pushes an entry and returns a `Promise<boolean>`. It resolves `true` on accept and `false` on decline, close or Escape, and it never rejects.
  - `answer(answer)`: shifts the head of the queue and resolves it. The host calls it once per click.
  - `declineAll()`: resolves every pending entry `false` and empties the queue. It is meant for a person who left while a dialog was open.

## Relationships
The file has no graph neighbors. Its only imports are `vue`, `pinia` and the `RouteLocationRaw` type from `vue-router`. Its documentation says a separate host component renders the queue's head and answers it through `answer`, but that component is not a dependency-graph neighbor of this file.

## Notes
- Questions queue rather than replace. Concurrent callers are answered in order, and one caller's click never resolves another caller's question.
- For a `color: 'error'` confirm about a single row from a list (delete, revoke, remove), `message` must name that row, for example `t('…-page.confirm-delete', { name: item.title })`. Bulk or self-only actions are the exception.
- The store owns no translations. Callers call `t()` and pass finished strings.
- `answer` on an empty queue is a no-op.
