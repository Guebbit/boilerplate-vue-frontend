---
source: tests/support/unit/human-check-stub.ts
source_sha256: 57c2eb0e44010026313f4ec9803f5a92923de6b3acfd8bcc7eaea019c6bacce8
context_sha256: 3882ab5bb97eb9aedfbafcd32fa9b53e15c777be1c55f12ec824a029d5405cd2
generated_at: 2026-12-29T06:19:40.905221+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/support/unit/human-check-stub.ts

## Purpose
A test helper that stands in for the real `human-check` slot widget in specs of forms that host it. The stub emits `solved` with a fixed token as soon as it mounts, which is what the real widget does once a visitor passes. The real widget's branching is tested separately, in `src/modules/<name>/tests/human-check.spec.ts`.

## Key elements
- `solvedHumanCheck(token)` returns a Vue component named `HumanCheckStub`. It renders an empty `<span />` and accepts a `resetSignal` number prop (default `0`). In `mounted()` it emits `solved` with `token`.
- `provideHumanChecks(humanChecks)` returns a mount option that provides `SLOTS_KEY` (cast `as symbol`) with `{ 'human-check': humanChecks }`. Spread or merge it into the `provide` option when mounting. An empty array simulates a build without `antibot`.

## Relationships
- It imports `SLOTS_KEY` from `@/kernel/slots`, so it feeds the same slot-injection mechanism the host forms read from.
- It is meant for the form specs in the neighbor files: `login-antibot.spec.ts`, `signup-antibot.spec.ts` and `password-reset-request-view.spec.ts`, all under `src/modules/account/tests/`. They use it to get a solved human-check without running the real widget.

## Notes
- `SLOTS_KEY` is a Symbol-typed `InjectionKey`. Vue's `provide` needs the symbol itself, which is why the code casts it `as symbol`.
- The stub declares `resetSignal` but never reacts to it. It emits only once, on mount.
