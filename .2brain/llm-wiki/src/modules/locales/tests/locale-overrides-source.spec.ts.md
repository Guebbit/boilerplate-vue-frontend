---
source: src/modules/locales/tests/locale-overrides-source.spec.ts
source_sha256: 860c1529c870b2e6c6f59584ed0bd7b7c22b5cdfcbeab23acb13ba2309c776e4
context_sha256: 417f59d2155be44f94f1f45930fbc5b3bcedc171909d3b180c7f4b8cbc8de19c
generated_at: 2026-12-14T10:48:09.883504+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/locales/tests/locale-overrides-source.spec.ts

## Purpose
Vitest spec that verifies the `localeOverrides` source declared by the `locales` module. This is the real mapping that `src/infrastructure/locale-overrides.ts` consumes. It checks that the two reads forward the boot timeout, name the app, and unwrap the dictionary from `messages`. The consumer's own specs use a fake with the same mapping, so this file is the only place the real mapping is tested.

## Key elements
- **`vi.mock('@api', ...)`**: keeps the real `@api` exports but replaces `listLocales` and `getLocaleMessages` with `vi.fn()` mocks.
- **`source`**: `localesModule.localeOverrides`, the declared source under test. The comment notes that a build without this module would not have it.
- **Test "passes the boot timeout on to GET /locales and answers its manifest"**:
  - Mocks `listLocales` to resolve a manifest (`{ locales: [], default: 'en', fallback: 'en' }`).
  - Calls `source.listLocales(1500)`.
  - Expects `listLocales` to be called exactly once with `{ timeout: 1500 }`.
  - Expects the returned value to be the same manifest object (`toBe`).
- **Test "asks GET /locales/{locale}/messages for the named app and answers its messages"**:
  - Mocks `getLocaleMessages` to resolve `{ locale: 'it', revision: 1, messages: { greeting: 'Ciao' } }`.
  - Calls `source.getLocaleMessages('it', 'demo-fe')`.
  - Expects `getLocaleMessages` to be called exactly once with `('it', { app: 'demo-fe' })`.
  - Expects the result to equal just the `messages` dictionary, `{ greeting: 'Ciao' }`.

## Relationships
- **`src/modules/locales/module.ts`**: the default export (`localesModule`) is imported, and its `localeOverrides` property is the only thing exercised. The spec checks that this property wraps the generated `@api` client calls (`listLocales`, `getLocaleMessages`) as described above.

## Notes
- Both tests return their promise chains rather than using `async/await`.
- Assertions use `toHaveBeenCalledExactlyOnceWith`. The tests do not reset the mocks, so each test relies on the call being the only one recorded for its function.
