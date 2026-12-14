---
source: tests/support/unit/human-check-stub.ts
source_sha256: 1642e2d2285db55753d4ca57fd09e19312226e308970b214742c7368ca89123e
context_sha256: 1db6f1e92515af6467e76d17917651897685b578d8c480dda6db78731674b2a0
generated_at: 2026-12-14T08:52:19.288007+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/support/unit/human-check-stub.ts

## Purpose
A test helper that stands in for the real `human-check` slot widget in specs of forms that host it. The stub emits `solved` with a fixed token as soon as it mounts, mimicking the real widget after a visitor passes. The real widget's branching is tested separately in `src/modules/<name>/tests/human-check.spec.ts`.

## Key elements
- `solvedHumanCheck(token)`: returns a Vue component (`HumanCheckStub`) that renders an empty `<span />` and emits `solved` with `token` in `mounted()`.
- `provideHumanChecks(humanChecks)`: returns a mount option, an object keyed by `SLOTS_KEY` that provides `{ 'human-check': humanChecks }`. An empty array models a build without `antibot`.

## Relationships
- Imports `SLOTS_KEY` from `@/kernel/slots`, the injection key the slots system uses. The helper provides slot contributions under that key.
- Imports `defineComponent` from `vue`.

## Notes
- `SLOTS_KEY` is a Symbol-typed `InjectionKey`, so it is cast `as symbol` to be used as a computed key in the `provide` object.
- The result of `provideHumanChecks` is meant to be passed as a `provide` mount option. This is inferred from the doc comment ("the mount option that provides...") and is not shown in the file.
