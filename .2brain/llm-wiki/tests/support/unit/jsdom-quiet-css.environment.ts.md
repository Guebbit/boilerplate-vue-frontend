---
source: tests/support/unit/jsdom-quiet-css.environment.ts
source_sha256: bba9a1a2b47b23a02a81a3426087864fb00ac73c13df51f89c01f595480a4f38
context_sha256: 1db6f1e92515af6467e76d17917651897685b578d8c480dda6db78731674b2a0
generated_at: 2026-12-14T08:52:38.513447+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/support/unit/jsdom-quiet-css.environment.ts

## Purpose
A custom Vitest environment named `jsdom-quiet-css`. It is Vitest's built-in jsdom environment with one change: jsdom's "Could not parse CSS stylesheet" errors are suppressed. Vuetify's stylesheets nest `@media` inside `@layer`, which jsdom's CSS parser can't read. The error is harmless, because jsdom keeps every rule it can parse, but it floods test output. CSS stays fully enabled, so specs can still assert on computed styles, which `css: false` would not allow.

## Key elements
- `CSS_PARSING_ERROR` — the `'css-parsing'` error type that jsdom stamps on CSS parse failures.
- `createFilteredConsole()` — builds a jsdom `VirtualConsole`:
  - Forwards normal `console.*` calls to the real console, captured up front. jsdom replaces `globalThis.console` on boot, and resolving it lazily would loop back into the virtual console.
  - Uses `forwardTo(..., { jsdomErrors: 'none' })` and handles `jsdomError` itself.
  - Drops `css-parsing` errors.
  - For `unhandled-exception` errors with an `Error` cause, prints `cause.stack`.
  - Prints `error.message` for all other errors.
- `jsdomEnvironment` — a reference to `builtinEnvironments.jsdom`, which is reused.
- `withFilteredConsole(options)` — copies the environment options and sets `jsdom.virtualConsole` to a fresh filtered console, keeping any other `jsdom` options.
- Default export `environment` — an `Environment` with `name: 'jsdom-quiet-css'` and `viteEnvironment: 'client'`. Its `setup` and `setupVM` delegate to the built-in jsdom environment with the wrapped options.

## Relationships
No dependency-graph neighbors. It imports `builtinEnvironments` and `Environment` from `vitest/runtime` and `VirtualConsole` from `jsdom`. Specs opt in by naming this environment.

## Notes
- The `VirtualConsole` is built inside the environment, not in `vitest.config.ts`. The config is serialized to worker processes and a `VirtualConsole` is not cloneable.
- Vitest spreads these options after its own `virtualConsole`, so the filtered console takes precedence.
- This is a temporary workaround. The file header says to go back to `environment: 'jsdom'` in `vitest.config.ts` once jsdom's parser handles nested at-rules inside `@layer`.
- Only the CSS parse error type is filtered. All other jsdom output still comes through.
