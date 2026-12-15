---
source: src/ui/dialog.ts
source_sha256: e71090a3d7b0e3e165cea581e8c3f035ec8139f61837b5b4ed5ee4f9c83cf203
context_sha256: 1db6f1e92515af6467e76d17917651897685b578d8c480dda6db78731674b2a0
generated_at: 2026-12-14T11:28:40.324012+00:00
model: claude-code:claude-sonnet-5-5
---

# src/ui/dialog.ts

## Purpose
A Pinia store (`useDialogStore`) that provides an async, themeable replacement for `globalThis.confirm()`. Callers push a confirmation request and await a promise. A separate host component renders the queue and answers it. The store has no Vuetify dependency and builds no UI, so it can be tested in jsdom without a component tree.

## Key elements
- **`DialogRequest`** (exported interface): the shape of a question.
  - `message` is required.
  - `title`, `confirmLabel`, `cancelLabel`, `color` (`'primary' | 'error' | 'warning'`) and `link` (`{ to, label, note }`) are optional.
  - All strings must arrive already translated. The `link.to` location must already be localized.
- **`DialogEntry`** (internal interface): a `DialogRequest` plus a monotonically increasing `id` and the `resolve` callback of the caller's promise.
- **`useDialogStore`** (exported Pinia store, id `'dialog'`):
  - `queue`: a ref holding the pending entries, oldest first. The host renders the first one.
  - `confirm(request)`: pushes an entry and returns a `Promise<boolean>`. It resolves `true` on accept and `false` on decline, close or Escape. It never rejects.
  - `answer(answer)`: shifts the head of the queue and resolves it with the given boolean. The host calls it once per click.
  - `declineAll()`: empties the queue and resolves every pending entry `false`. It is meant for a person who left while a dialog was open.

## Relationships
No dependency-graph neighbors are listed, so no interactions with other project files are documented here. The file itself imports only the external packages `vue` (`ref`), `pinia` (`defineStore`) and `vue-router` (the `RouteLocationRaw` type).

## Notes
- Requests queue rather than replace each other. Concurrent callers each get their own answer in order, and one caller's click never resolves another's request.
- For a `color: 'error'` confirm about a single row from a list (delete, revoke, removal), `message` must name that row, for example `t('…-page.confirm-delete', { name: item.title })`. A bare "delete this item?" is not acceptable. Bulk or self-only actions, such as clearing expired tokens or deleting your own account, are the exception.
- The store owns no translation dictionary, so callers must translate before calling `confirm`.
- Per its doc comments, rendering lives in a separate host component, `DialogHost`, which the layout mounts once.
- `answer` on an empty queue does nothing.
