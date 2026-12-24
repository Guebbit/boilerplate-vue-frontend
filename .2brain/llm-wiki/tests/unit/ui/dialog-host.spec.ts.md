---
source: tests/unit/ui/dialog-host.spec.ts
source_sha256: 48b6eaf44260b02a52085bb49f3e260fc943a040e8cc6323c5d7563970684296
context_sha256: 1db6f1e92515af6467e76d17917651897685b578d8c480dda6db78731674b2a0
generated_at: 2026-12-24T04:29:16.175035+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/ui/dialog-host.spec.ts

## Purpose
Unit spec for the `DialogHost` organism. It checks that a confirm request's optional link and note render under the question but outside the element the dialog is described by (`aria-describedby`). It also checks that a request without a link renders neither.

## Key elements
- `router`: a memory-history Vue Router with a single `Audit` route at `/audit`, so the link's route name can be resolved.
- `ask(link?)`: a test helper that:
  - creates a fresh Pinia;
  - mounts `DialogHost` attached to `document.body` with the vuetify, i18n and router plugins;
  - queues one `useDialogStore().confirm({ message: 'Revoke CI key?', color: 'error', link? })`;
  - returns `flushPromises()`. The confirm promise is deliberately never resolved, and the floating-promise lint rule is disabled for that line.
- `beforeEach`: empties `document.body` and awaits `loadLocale('en')`.
- `describe('DialogHost link')`, with two tests:
  - **Link present:**
    - `[data-test=app-dialog-link]` has `href` `/audit?audit-credential=sk_a1b2c3d4`, `target="_blank"`, `rel="noopener"`, and the text "Recorded actions".
    - `[data-test=app-dialog-link-note]` contains the note text.
    - The element referenced by the dialog's `aria-describedby` contains the question text. It does not contain the link or the note.
  - **Link absent:** `app-dialog-message` exists, while `app-dialog-link` and `app-dialog-link-note` are both null.

## Relationships
- The dependency graph lists no neighbors for this file, so it has no tracked interactions with other files in the graph.
- It imports the component under test, the dialog store, the i18n setup and the vuetify instance, but none of these are graph neighbors.

## Notes
- The dialog teleports to `document.body`, so assertions query `document.body` instead of the mounted wrapper. `attachTo: document.body` is required for this.
- Nothing is unmounted between tests. Isolation comes from clearing the body and creating a new Pinia in each `ask` call.
- Selectors rely on `data-test` attributes.
