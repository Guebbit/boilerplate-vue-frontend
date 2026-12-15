---
source: tests/cross-cutting/account-needs-antibot.spec.ts
source_sha256: 4fce1a0ed7cd45fa3ae3213fc02ebc92b8402e35f0b61aa26657e21191cbea3a
context_sha256: 1db6f1e92515af6467e76d17917651897685b578d8c480dda6db78731674b2a0
generated_at: 2026-12-14T11:35:41.180192+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/cross-cutting/account-needs-antibot.spec.ts

## Purpose
A Vitest guard test that enforces a module-dependency rule: whenever the `account` module is enabled, the `antibot` module must be enabled too. `account` hosts forms that send an antibot token (signup, login, password reset). The widget reaches them only through the `human-check` slot that `antibot` fills. Without `antibot`, the slot goes quiet. A backend with `NODE_ANTIBOT_PROVIDER` set then refuses signup and reset, and the user has no widget to solve.

## Key elements
- `describe('account needs antibot')` contains a single test, `enables antibot whenever it enables account`.
- The test builds a `Set` of module names from `enabledModules` and asserts that `account` enabled without `antibot` is false.

## Relationships
- Imports `enabledModules` from `@/modules`, the list of enabled modules, and reads each entry's `name`.
- The graph shows no other dependency neighbors.

## Notes
- The rule is one-directional. `antibot` can be enabled without `account`.
- The test checks only module names. It does not check the `NODE_ANTIBOT_PROVIDER` configuration.
