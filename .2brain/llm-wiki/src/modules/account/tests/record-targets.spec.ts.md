---
source: src/modules/account/tests/record-targets.spec.ts
source_sha256: d12df3417228799e1f045976dc45ae2724acacfd3c99391784726a55905067fe
context_sha256: 270fa87b0a20afb4e1689824dc3a36082794db543f1c91cc06d3bb43497e0566
generated_at: 2026-12-14T10:28:50.539767+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/account/tests/record-targets.spec.ts

## Purpose
A Vitest spec that checks the `account` module declares the staff-page event targets it should. It reads them the way the audit log and notification bell do: through the registry, with only the `account` module installed.

## Key elements
- `describe('the event targets account declares')`: the single test suite.
- `it.each([['account.deleted', 'UserTarget']])`: a parameterised case mapping an event name to the expected route. Each case is named "opens the page of the record %s was about".
- Test body:
  1. Calls `collectModuleEventTargets([appModule])` (from `src/kernel/registry.ts`) to gather the event targets declared by the module.
  2. Passes the result to `registerEventTargets(...)` (from `src/kernel/record-routes.ts`).
  3. Asserts that `eventTargetRouteOf(eventName)` returns the expected route (`'UserTarget'` for `account.deleted`).

## Relationships
- `src/modules/account/module.ts`: its default export (imported as `appModule`) is the only module passed to `collectModuleEventTargets`. The test verifies that the event targets declared there resolve to the expected routes.

## Notes
- Only one mapping is covered today: `account.deleted` → `UserTarget`. To cover another event, add a row to the `it.each` table.
- Registration happens inside each test case, not in a setup hook. The registry state is not reset in this file.
