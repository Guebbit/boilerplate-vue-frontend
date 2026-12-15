---
source: src/modules/locales/tests/use-cell-saves.spec.ts
generated_at: 2026-12-14T10:49:12.742946+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/locales/tests/use-cell-saves.spec.ts

## Purpose
Vitest spec for the `useCellSaves` composable. It checks the "one write per cell at a time" rule: while a write for a cell id is in flight, further saves for that id are queued rather than sent, and what happens after the write settles. A deferred promise stands in for the in-flight request.

## Key elements
- `held()` — test helper that builds a promise the test settles manually. It returns `{ promise, resolve, reject }`, using `Promise.withResolvers`.
- `signIn(id)` — signs a viewer in through `useSessionStore().setViewer`, passing a stub `SessionViewer` with only an `id`.
- `beforeEach` — installs a fresh Pinia and signs in `'ada'`.
- Test cases in `describe('useCellSaves')`:
  - **Coalescing:** several saves of one id send a single `write`. The extra calls return `undefined`. After the first write resolves, the first save's promise resolves `true`, `again` is called once, and `saves.running` no longer has the id.
  - **Parallel ids:** different ids each start their own write.
  - **Failure:** a rejected write resolves the save as `false` and calls `onFailure` with the error. The waiting save is dropped (`again` is not called) and the id is freed for a new save.
  - **`isSettling` / `forgetFailure`:** after a failure, `isSettling(id)` is `false`. It stays `false` while a retry runs, until `forgetFailure(id)` is called, which makes it `true` again.
  - **Scope disposal:** a waiting save still runs `again` after the `effectScope` that created the composable is stopped.
  - **Viewer change:** if a different viewer signs in while a write is in flight, the waiting save does not run `again`.

## Relationships
- Tests `useCellSaves` from `src/modules/locales/composables/use-cell-saves.ts`. It exercises `save(id, { write, again, onFailure })`, `running`, `isSettling` and `forgetFailure`.
- Uses `asStub` from `tests/support/stub.ts` to build a partial `SessionViewer`.

## Notes
- `save` returns a promise only for the save that actually runs. Queued saves return `undefined`, so the tests use `running!` on the first call.
- Only one waiting save is kept per id. Several queued saves lead to a single `again` call.
- The session store (`useSessionStore`, `SessionViewer`) comes from `@/infrastructure/session.ts`; the last test changes the signed-in viewer through it.
- Tests return promises instead of using `async/await`.
