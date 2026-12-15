---
source: tests/support/unit/expect-warning.ts
source_sha256: 5aee0836c589b5b1f0289f616dec7149f57b4a1ec9bb6e01aa71ba15f068a76f
context_sha256: 1b917e0c89cee17669dd6ab37f84fe48ff751be49f58c8e472b2ec33a53f297e
generated_at: 2026-12-14T12:03:26.549020+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/support/unit/expect-warning.ts

## Purpose
Makes a `[Vue warn]` fail the test that caused it, unless the test declared that it expects one. Vue and Vuetify report misuse as console warnings, which a green run would otherwise hide. The watcher is started and finished around every test by `setup.ts`, and specs interact with it only through `expectWarning`.

## Key elements
- `WarningMatcher` – type: a substring (`string`) or a `RegExp` that a declared warning is matched against.
- `ConsoleTarget` – type: `Pick<Console, 'warn' | 'error'>`, the two console methods Vue warnings arrive through.
- `createWarningWatcher(target)` – factory that returns `{ start, expect, finish }` for one console. The target is a parameter so the watcher can be tested against a fake.
  - `start()` resets the seen and declared lists, saves the original `warn` and `error`, and wraps both. The wrappers record any call whose first argument is a string starting with `[Vue warn]`, then pass the call to the original so it still prints.
  - `expect(matcher)` declares an expected warning.
  - `finish()` restores the original console methods, then throws one `Error` if any seen warning matched no declaration (`Unexpected Vue warning: …`) or any declaration matched no warning (`Declared Vue warning never fired: …`).
- `warnings` – the single watcher instance, bound to the global `console`, that `setup.ts` runs around every test.
- `expectWarning(matcher)` – the public API for specs. It declares that the running test makes Vue warn. The warning must fire, so a stale declaration fails the test.

## Relationships
- `tests/support/unit/setup.ts` drives the shared `warnings` watcher (`start` before and `finish` after each test).
- `tests/unit/support/expect-warning.spec.ts` tests this module.
- `src/modules/notes/tests/provided.spec.ts` and `tests/unit/ui/use-media-query.spec.ts` are specs in the neighbor graph that depend on it, so they presumably declare expected warnings with `expectWarning`.

## Notes
- Only the `[Vue warn]` prefix counts. Other `console.warn`/`console.error` output is ignored, because the app's logger writes there and error-path specs would otherwise fail for doing their job. `[intlify]` messages are also excluded.
- Console methods are wrapped, not just a Vue `warnHandler`, because `@vue/reactivity` warns straight to the console.
- Only the first console argument is inspected, and only if it is a string.
- A matcher is satisfied by any number of matching warnings. Several identical warnings need only one declaration.
- Call `expectWarning` inside the test or its `beforeEach`. Declarations are cleared on every `start()`.
