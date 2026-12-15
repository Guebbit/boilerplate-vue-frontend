---
source: src/modules/webhooks/tests/auto-disabled-badge.spec.ts
source_sha256: d16e5f1e2fea201249fd68324fb9555d5c84fd34ff978dc3d75019fc1533ea40
context_sha256: bef74060adc2122ed6a99c132fee0111b5776185d0a98d3f0bc83daa4abac154
generated_at: 2026-12-14T11:20:56.213697+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/webhooks/tests/auto-disabled-badge.spec.ts

## Purpose
Vitest unit spec for the webhooks nav badge (`src/modules/webhooks/composables/use-auto-disabled-badge.ts`). It checks that the badge shows the total of subscriptions the failure guard auto-disabled. It also checks that the badge is read passively, only for a session that may read subscriptions, and that it clears on sign-out.

## Key elements
- `wireModulesIntoCore()`: called at module load to register the modules before the tests run.
- `asked` / `total`: module-level state reset in `beforeEach`. `asked` records each request to the list endpoint (query params and whether the `Session-Passive` header was `'true'`). `total` (default `2`) is the `totalItems` and `totalPages` the fake response returns.
- `beforeEach`: sets a fresh Pinia, clears `queryClient`, and installs an MSW handler for `GET */webhooks/subscriptions`. The handler records the request and returns an empty `items` list with `meta` built from `total`.
- `wireBadge()`: finds the `WebhooksList` entry in the webhooks module's `navigation` and mounts its `badge()` accessor with `mountBadge`, like the shell does.
- `signIn(can)`: puts a stub viewer in the session store, calls `signInForTest()`, and sets tenant abilities to `can`.
- Tests:
  - With `['read', 'WebhookSubscription']`, the badge value equals `total`. Exactly one request is made, it is passive, and it carries `autoDisabled=true` and `pageSize=1`.
  - With only `['read', 'Locale']`, the badge value is `toBeUndefined` (no value) and no request is made.
  - After `signOutForTest()`, the badge value is again `toBeUndefined`.

## Relationships
- `src/modules/webhooks/module.ts`: its default export (`webhooksModule`) supplies the `navigation` list, whose `WebhooksList` entry's `badge` accessor is the code under test.
- `tests/support/unit/msw-server.ts`: provides the MSW `server` that gets the per-test handler.
- `tests/support/unit/wire-modules.ts`: `wireModulesIntoCore` sets up module wiring.
- `tests/support/unit/badge-host.ts`: `mountBadge` runs the accessor in a host component and returns its `result`.
- `tests/support/unit/fake-session.ts`: `signInForTest` and `signOutForTest` simulate session state.
- `tests/support/stub.ts`: `asStub` casts the partial viewer object to `SessionViewer`.

## Notes
- The badge is a single-row query (`pageSize=1`). The count comes from the response's `meta.totalItems`, not from `items`, which is always empty here.
- The "may not read" test only asserts that no request was made, so the permission check has to happen before the fetch.
