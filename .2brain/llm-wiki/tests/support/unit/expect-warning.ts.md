---
source: tests/support/unit/expect-warning.ts
source_sha256: 5aee0836c589b5b1f0289f616dec7149f57b4a1ec9bb6e01aa71ba15f068a76f
context_sha256: 1b917e0c89cee17669dd6ab37f84fe48ff751be49f58c8e472b2ec33a53f297e
generated_at: 2026-12-14T08:51:44.534068+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/support/unit/expect-warning.ts

## Purpose
Makes any `[Vue warn]` emitted during a unit test fail that test, unless the test explicitly declared it expected. Vue and Vuetify deprecations surface only as console warnings, which a green run would otherwise hide. The file provides the watcher and the one function specs call, `expectWarning`.

## Key elements
- `WarningMatcher`: type, a substring or a `RegExp` that a declared warning is matched against.
- `ConsoleTarget`: type, `Pick<Console, 'warn' | 'error'>`, the two console methods that are wrapped.
- `createWarningWatcher(target)`: factory that returns `{ start, expect, finish }`. The console is a parameter so the watcher can be tested against a fake.
  - `start()`: clears recorded and declared warnings, saves the original `warn` and `error`, and wraps both. The wrappers record a warning when the first argument is a string starting with `[Vue warn]`, then call the original so it still prints.
  - `expect(matcher)`: declares an expected warning.
  - `finish()`: restores the original console methods. It throws one `Error` listing every unexpected warning (no declared matcher matches it) and every declared matcher that never fired.
- `warnings`: the single watcher instance, created on the global `console`.
- `expectWarning(matcher)`: the public API for specs. It calls `warnings.expect`. Call it in the test or its `beforeEach`.

## Relationships
- `tests/support/unit/setup.ts`: starts and finishes the shared `warnings` watcher around every test. Specs only touch it through `expectWarning`.
- `tests/unit/support/expect-warning.spec.ts`: the spec for this helper. It can exercise `createWarningWatcher` against a fake console.
- `src/modules/notes/tests/provided.spec.ts` and `tests/unit/ui/use-media-query.spec.ts`: neighboring specs in the graph. They are presumably consumers of `expectWarning` for tests that deliberately trigger a Vue warning.

## Notes
- Only the `[Vue warn]` prefix counts. Other `console.warn`/`console.error` output, such as the app's logger, is ignored so that error-path specs don't fail. `[intlify]` messages are also ignored.
- Console methods are wrapped, rather than relying on a `warnHandler`, because `@vue/reactivity` warns straight to the console.
- Only the first console argument is inspected, and only if it is a string.
- A declaration is strict. If the warning never fires, the test fails, so stale `expectWarning` calls get caught.
- `finish()` restores the console before it throws.
