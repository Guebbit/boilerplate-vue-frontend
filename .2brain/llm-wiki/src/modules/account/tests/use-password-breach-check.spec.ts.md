---
source: src/modules/account/tests/use-password-breach-check.spec.ts
source_sha256: 164bcce9d8f8ccc819e24d590b5ade1c37de2968867c791bf0f9a1cb5cca2d60
context_sha256: b1405dc7c50e81153a86bbcd0c1c64121028b1edaa9cfa40f01539daad6eae3e
generated_at: 2026-12-14T10:32:00.848159+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/account/tests/use-password-breach-check.spec.ts

## Purpose
Vitest suite for the `usePasswordBreachCheck` composable. It checks the debounce that stops a password hint form from calling `POST /account/password/check` on every keystroke. The tests use fake timers, so the debounce delay is tested directly without real waiting, which would be slow and flaky.

## Key elements
- `vi.mock('@api', ...)`: replaces `checkPasswordBreached` with a `vi.fn()` so no network calls happen.
- `DELAY` (500): milliseconds the fake timers advance to trigger the debounced check. It is also passed to `usePasswordBreachCheck(DELAY)`.
- `envelope(breached)`: returns a resolved `Promise<PasswordCheck>` of `{ breached }`, matching the real response body.
- `scope` / `useCheck()`: each case runs the composable inside an `effectScope`, as a component's `setup` would. `onScopeDispose` needs an active scope, and Vue warns without one, which would fail the case.
- `beforeEach` / `afterEach`: create a fresh scope, enable fake timers and reset the mock. Teardown stops the scope and restores real timers.
- `describe('debouncing')`:
  - A burst of `check('p')`, `check('pa')` and `check('pas')` results in exactly one API call, with `{ password: 'pas' }`.
  - Stopping the scope while a check is pending cancels the call.
  - `check('')` cancels the pending call and leaves `breached` false.
- `describe('the verdict')`:
  - A `breached: true` response sets `breached.value` to `true`.
  - A rejected request leaves `breached` false, since the check is advisory only.
  - A stale answer is dropped. The first request is held open and a second, clean request resolves first. When the first then resolves as breached, `breached` stays `false`.

## Relationships
- Tests `usePasswordBreachCheck` from `src/modules/account/composables/use-password-breach-check.ts`. It uses the returned `check` function and the `breached` ref.
- Mocks `checkPasswordBreached` from `@api` and uses the `PasswordCheck` type from `@types`.
- `src/modules/antibot/components/HumanCheck.vue` is not imported or exercised here.

## Notes
- Async steps use `vi.advanceTimersByTimeAsync` so promise callbacks run between timer ticks. The stale-response case also calls `flushPromises` from `@vue/test-utils`.
- Cases return promise chains instead of using `async`/`await`.
