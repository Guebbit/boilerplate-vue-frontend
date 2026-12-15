---
source: src/modules/locales/tests/locales-dictionary-view.spec.ts
source_sha256: 43b3a02bc00603a5af3e66b57fceb50598ea50cea04ef14d543cb4545d368767
context_sha256: 25dfb2098150c8c9e79b53df08379f7d5aefb9fede3ae3a7305a197966c100c6
generated_at: 2026-12-14T10:48:25.601904+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/locales/tests/locales-dictionary-view.spec.ts

## Purpose
Vitest component tests for the `LocalesDictionary` board. They cover two behaviors: the failed-load state (the board reports the failure and offers Retry, rather than saying "no language is registered") and the leave guard (unsaved-text tracking and commit-on-leave).

## Key elements
- **`wireModulesIntoCore()`**: called at import time to wire the enabled modules into core before anything else runs.
- **`guard` (`vi.hoisted`)**: captures the arguments the board passes to `useLeaveGuard`: `hasUnsaved` (a ref), `isSignedIn` and `commit`. The tests read these to inspect the guard.
- **`vi.mock('@/ui/composables/use-leave-guard.ts')`**: replaces `useLeaveGuard` with a stub that records those arguments and returns a no-op `markSaved`.
- **`router`**: a memory-history router built from `collectModuleRoutes(enabledModules)` under `/:locale`, so the board's links resolve.
- **`beforeEach`**: creates a fresh Pinia, loads the `en` locale and navigates to `/en/locales/dictionary`.
- **`describe('LocalesDictionary a failed load')`**:
  - With no language held, the first `fetchLanguages` rejects. The test expects `dictionary-load-failed` to show and `dictionary-no-languages` to be absent. After clicking `dictionary-load-retry`, `fetchLanguages` has been called twice and the view shows `dictionary-no-languages` instead.
  - With a language already in `store.capabilities`, a rejected read shows neither panel. The test title says "toast, no panel", but only the absence of the two panels is asserted.
- **`openBoard()`**: seeds one Italian language and mocks the store's fetch methods. `fetchAllEntries` returns one entry, `entry-1` with value `Ciao`. It spies on `editEntry`, mounts the view attached to `document.body`, and returns `{ edit, mounted }`.
- **`describe('LocalesDictionary leave guard')`**:
  - `hasUnsaved` is `false` before typing and `true` after `setValue('Salve')`.
  - Calling `guard.commit()` with a focused, edited cell calls `editEntry` once with `('it', app, 'entry-1', 'Salve')` and returns `false`, meaning there is nothing left to ask about.
  - If `editEntry` rejects, a second `commit()` after the failure returns `true`, so the guard still asks.

## Relationships
- **`src/modules/locales/views/LocalesDictionary.vue`**: the component under test. The tests find its `data-test` hooks (`dictionary-load-failed`, `dictionary-no-languages`, `dictionary-load-retry`, `dictionary-cell`).
- **`src/modules/locales/store.ts`**: provides `useLocalesStore`. The tests spy on `fetchLanguages`, `fetchApps`, `fetchAllEntries`, `fetchApiDictionary`, `fetchBundledDictionary` and `editEntry`. They also set `capabilities` directly and read `ownApp`.
- **`tests/support/unit/wire-modules.ts`**: supplies `wireModulesIntoCore`.
- **Other imports**: `@/i18n`, `@/ui/vuetify`, `@/kernel/registry` (`collectModuleRoutes`) and `@/modules` (`enabledModules`).

## Notes
- The leave-guard tests call `wrapper.unmount()` manually. The failed-load tests do not unmount.
- The cell must be focused (`input.element.focus()`) before typing for the commit tests, which is why the board is mounted with `attachTo: document.body`.
