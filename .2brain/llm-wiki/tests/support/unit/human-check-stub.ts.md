---
source: tests/support/unit/human-check-stub.ts
source_sha256: 1642e2d2285db55753d4ca57fd09e19312226e308970b214742c7368ca89123e
context_sha256: bb4dafef408249ca45f57b242b28669eec21ce26b2070ecc65fdb1db14aa637e
generated_at: 2026-12-14T12:04:32.831766+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/support/unit/human-check-stub.ts

## Purpose
Test helper that stands in for the real widget contributed to the `human-check` slot. It lets specs of forms that host the slot (login, signup) simulate a visitor who has already passed the check. The widget's own branching is covered separately by `src/modules/<name>/tests/human-check.spec.ts`.

## Key elements
- `solvedHumanCheck(token)`: returns a Vue component named `HumanCheckStub`. It renders an empty `<span />` and emits `solved` with `token` as soon as it mounts.
- `provideHumanChecks(humanChecks)`: returns a mount option object. It sets `SLOTS_KEY` (cast `as symbol`) to `{ 'human-check': humanChecks }`, so the slot receives the given contributions.

## Relationships
- `src/modules/account/tests/login-antibot.spec.ts` and `src/modules/account/tests/signup-antibot.spec.ts` are the neighbors. They are the specs for the forms that host the `human-check` slot. They use these helpers to supply an already-solved widget.
- Depends on `SLOTS_KEY` from `@/kernel/slots` to inject into the slot registry.

## Notes
- Passing an empty array to `provideHumanChecks` models a build without `antibot`, where no module contributes to the slot.
- `SLOTS_KEY` is a Symbol-typed `InjectionKey`, so the cast to `symbol` is needed to use it as a computed key in the `provide` object.
