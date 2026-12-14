---
source: tests/cross-cutting/account-needs-antibot.spec.ts
source_sha256: 4fce1a0ed7cd45fa3ae3213fc02ebc92b8402e35f0b61aa26657e21191cbea3a
context_sha256: 1db6f1e92515af6467e76d17917651897685b578d8c480dda6db78731674b2a0
generated_at: 2026-12-14T08:37:57.026664+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/cross-cutting/account-needs-antibot.spec.ts

## Purpose
A Vitest guard test that enforces a module-dependency rule: whenever the `account` module is enabled, the `antibot` module must be enabled too. `account` hosts forms that send an antibot token (signup, login, password reset), and the widget is reached only through the `human-check` slot that `antibot` fills. Without `antibot`, the slot is empty. A backend with `NODE_ANTIBOT_PROVIDER` set would then refuse signup and reset, and the user would have no widget to solve.

## Key elements
- `describe('account needs antibot')` contains a single test, `enables antibot whenever it enables account`.
- The test builds a `Set` of module names from `enabledModules` (imported from `@/modules`). It asserts that `account` present and `antibot` absent is never true.

## Relationships
No graph neighbors. The only dependency is the `enabledModules` export from `@/modules`, which the test reads. Nothing imports this file.

## Notes
- The check is one-directional. `antibot` may be enabled without `account`.
- It tests the list of enabled modules, not runtime behavior. It does not exercise the slot or the backend provider setting.
