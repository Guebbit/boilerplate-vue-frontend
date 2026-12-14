---
source: tests/cross-cutting/schemas-i18n.spec.ts
source_sha256: 5c7bc5031f90c0fee53001e9e5e007e661cf59bf7010f97a9e17524385bc43fc
context_sha256: 1db6f1e92515af6467e76d17917651897685b578d8c480dda6db78731674b2a0
generated_at: 2026-12-14T08:42:11.196844+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/cross-cutting/schemas-i18n.spec.ts

## Purpose
Vitest spec verifying that Zod schemas follow the active locale, using the real vue-i18n instance from `@/i18n` (no mocks) and an invented, domain-agnostic schema. It checks two things: a single schema object yields messages in different languages across parses, and an error already displayed in a form can be re-translated on locale switch. Per-domain message coverage is stated in the file's comments to live in each module's own tests, so this file does not depend on any real domain.

## Key elements
- `EN` / `IT`: the expected English ("Not an email") and Italian ("Non è un indirizzo email") messages.
- `registerLocaleContributors(...)` call at module top level: registers synthetic `en`/`it` dictionaries with a `madeUpForm.emailInvalid` key, used instead of `wireModulesIntoCore()`.
- `madeUpSchema`: `z.object({ email: z.email({ error: () => translate('madeUpForm.emailInvalid') }) })`. The message is a thunk, which Zod v4 calls at parse time.
- `setLocale(locale)`: `loadLocale(locale)` followed by `nextTick()`.
- `messagesOf(value)`: returns the issue messages from `madeUpSchema.safeParse(value)` in the current locale.
- `createHarness(options)`: a small Vue component that calls `useStructureFormValidation` (from `@guebbit/vue-toolkit`) with `madeUpSchema`, exposes `form`/`formErrors`/`validate`, and renders `formErrors.email` in a `p.error`.
- Test suite "a thunked schema follows the active locale": parses the same invalid value in `en`, switches to `it`, and parses again, expecting `[EN]` then `[IT]`.
- Test suite "displayed errors and a locale switch":
  - With `revalidateOn: i18n.global.locale`, an error shown in English becomes Italian after the switch.
  - A form never validated stays empty after the switch.
  - Without `revalidateOn`, the displayed error stays English after the switch (a pinned "staleness" test).

## Relationships
The dependency graph lists no neighbors, so there are no tracked file-level interactions. From its imports, it uses `@/i18n` (`i18n`, `loadLocale`, `registerLocaleContributors`, `translate`), `useStructureFormValidation` from `@guebbit/vue-toolkit`, `zod`, `@vue/test-utils`, and `vue`.

## Notes
- Messages must be thunks (`error: () => translate(...)`), not eager `translate(...)` calls, or they freeze in the locale active at schema creation.
- `validate()` copies resolved strings into `formErrors`, so a locale switch alone does not update displayed errors. Only re-running `validate()` does, which is what `revalidateOn` triggers.
- The "goes stale without `revalidateOn`" test documents the current behavior. If it starts failing in the other direction (passing with Italian), the comment says the `revalidateOn` option has become redundant and should be removed, not the test.
- Both suites reset the locale to `en` in `beforeAll` and `afterEach`, because the i18n instance is shared global state.
