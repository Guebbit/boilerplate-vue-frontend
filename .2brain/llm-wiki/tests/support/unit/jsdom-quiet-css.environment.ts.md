---
source: tests/support/unit/jsdom-quiet-css.environment.ts
source_sha256: bba9a1a2b47b23a02a81a3426087864fb00ac73c13df51f89c01f595480a4f38
context_sha256: 1db6f1e92515af6467e76d17917651897685b578d8c480dda6db78731674b2a0
generated_at: 2026-12-14T12:04:55.800259+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/support/unit/jsdom-quiet-css.environment.ts

## Purpose
A custom Vitest environment that is Vitest's built-in `jsdom` environment with one kind of noise removed. Vuetify's stylesheets nest `@media` inside `@layer`, which jsdom's CSS parser can't read. jsdom then prints "Could not parse CSS stylesheet" dozens of times per run. The errors are harmless, since jsdom keeps every rule it could parse. They bury the warnings that matter, though. This environment drops only those errors and keeps CSS fully enabled, so specs can still assert on computed styles. Setting `css: false` would have silenced them too, but at that cost.

## Key elements
- `CSS_PARSING_ERROR` is the `'css-parsing'` type string that jsdom puts on CSS parse failures.
- `createFilteredConsole()` builds a jsdom `VirtualConsole`:
  - It captures the real `console` up front, because jsdom later replaces `globalThis.console` with one that routes back into the virtual console. Resolving it lazily would loop.
  - It forwards normal `console.*` calls to the real console with `jsdomErrors: 'none'`.
  - It handles `jsdomError` events itself. `css-parsing` errors are dropped. `unhandled-exception` errors with an `Error` cause log `cause.stack`. Anything else logs `error.message`.
- `withFilteredConsole(options)` returns a copy of the environment options with `jsdom.virtualConsole` set to a fresh filtered console. Other `jsdom` options are preserved.
- `environment` (the default export) is a Vitest `Environment` named `jsdom-quiet-css` with `viteEnvironment: 'client'`. Its `setup` and `setupVM` delegate to `builtinEnvironments.jsdom`, passing options through `withFilteredConsole`.

## Relationships
No graph neighbors. The file imports `builtinEnvironments` and `Environment` from `vitest/runtime` and `VirtualConsole` from `jsdom`. Per its header comment, specs opt in by naming this environment.

## Notes
- The console is built here and not in `vitest.config.ts`. The config is serialized to worker processes, and a `VirtualConsole` can't be cloned. Vitest spreads these options after its own `virtualConsole`, so this one takes precedence.
- jsdom's `type` field on errors isn't in the `Error` typing, so the code casts to read it.
- `setupVM` uses a non-null assertion (`setupVM!`) on the built-in environment.
- This is meant as a temporary workaround. The header says to go back to `environment: 'jsdom'` in `vitest.config.ts` once jsdom's parser handles nested at-rules inside `@layer`.
