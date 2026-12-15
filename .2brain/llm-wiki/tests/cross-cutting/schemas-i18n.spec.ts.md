---
source: tests/cross-cutting/schemas-i18n.spec.ts
source_sha256: 5c7bc5031f90c0fee53001e9e5e007e661cf59bf7010f97a9e17524385bc43fc
context_sha256: 1db6f1e92515af6467e76d17917651897685b578d8c480dda6db78731674b2a0
generated_at: 2026-12-14T11:41:05.489735+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/cross-cutting/schemas-i18n.spec.ts

## Purpose
Vitest spec that verifies Zod schema error messages follow the active vue-i18n locale. It tests the mechanism using an invented, domain-agnostic schema and a synthetic dictionary. Real domain schemas are deliberately not imported, so deleting a domain module cannot break this spec. Each module covers its own messages in its own `schemas-i18n.spec.ts` under `src/modules/<name>/tests/`.

## Key elements
- **`registerLocaleContributors({ en, it })`**: registers a synthetic contributor that supplies `madeUpForm.emailInvalid` in English (`EN`) and Italian (`IT`). It is used instead of `wireModulesIntoCore()`.
- **`madeUpSchema`**: `z.object` with an `email` field whose error is a thunk, `{ error: () => translate('madeUpForm.emailInvalid') }`. Zod v4 calls the thunk at parse time.
- **`setLocale(locale)`**: calls `loadLocale(locale)`, then waits for `nextTick()`.
- **`messagesOf(value)`**: runs `safeParse` and returns the issue messages in the current locale.
- **`createHarness(options)`**: a small component that calls `useStructureFormValidation` with `madeUpSchema`. It renders `formErrors.email` inside `p.error`.
- **Suite "a thunked schema follows the active locale"**: parses the same schema object in English, then in Italian, and expects different messages with no rebuild in between.
- **Suite "displayed errors and a locale switch"** has three tests:
  - With `revalidateOn: i18n.global.locale`, an error already on screen is re-translated after the switch to Italian.
  - A form that was never validated stays empty after a locale switch.
  - Without `revalidateOn`, the error stays English under an Italian locale. This test pins the staleness that the option exists to fix.

## Relationships
- The dependency graph lists no neighbors for this file.
- Uses `@/i18n` (`i18n`, `loadLocale`, `registerLocaleContributors`, `translate`) as the real vue-i18n instance.
- Uses `useStructureFormValidation` from `@guebbit/vue-toolkit`, specifically its `revalidateOn` option.
- Uses `zod` (v4 thunk semantics), `@vue/test-utils` (`mount`) and `vue`.

## Notes
- Messages must be thunks. A message passed as `translate('…')` is resolved once and frozen in one language.
- `validate()` copies resolved strings into `formErrors`. A thunk alone cannot update errors already displayed, so only re-running `validate()` through `revalidateOn` can.
- The "goes stale" test is intentional. If it starts failing because the error updates by itself, the comments say `revalidateOn` has become redundant and the option should be removed, not the test.
- Both `describe` blocks reset the locale to `'en'` in `beforeAll` and `afterEach`, so tests do not leak locale state.
- The spec deliberately avoids mocking the i18n layer. A mocked `t` would only prove a key was looked up, even if the message were frozen in the wrong language.
