---
source: src/modules/antibot/tests/human-check.spec.ts
generated_at: 2026-12-14T10:38:00.792454+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/antibot/tests/human-check.spec.ts

## Purpose
Vitest unit tests for `HumanCheck.vue`, the provider-neutral human-challenge widget. The tests verify that the component picks the correct branch (nothing, ALTCHA, or Turnstile) based on the answer from `GET /config`. The vendor widgets themselves (`altcha`'s web component, Cloudflare's `window.turnstile`) are mocked out, because testing them would test a library rather than this component.

## Key elements
- `vi.mock('altcha', () => ({}))`: replaces the side-effect-only import that registers `<altcha-widget>`. No real custom-element or proof-of-work code runs.
- `vi.mock` of `src/modules/antibot/config.ts`: keeps the real module exports but replaces `fetchAntibotConfig` with a `vi.fn()`.
- `vi.mock` of `src/modules/antibot/challenge.ts`: replaces `fetchAntibotChallenge` with a `vi.fn()`.
- `beforeEach`: gives `fetchAntibotChallenge` a resolved dummy challenge (PBKDF2/SHA-256 parameters plus a signature). The `altcha` branch always fetches a challenge on mount, so without this default the other cases would hit an "undefined" rejection.
- `config(provider, parameters)`: helper that builds a `GET /config` response body. It sets `rungs` to `{ identityBudgets: true, emailPolicy: 'off' }`.
- `afterEach`: removes any `script[data-antibot-vendor]` elements from the document and calls `vi.clearAllMocks()`.
- `describe('HumanCheck — provider branching')`:
  - Provider `none` renders neither the altcha nor the turnstile element.
  - Provider `altcha` renders `[data-test=human-check-altcha]` and an `altcha-widget` element, with no turnstile element.
  - Provider `turnstile` renders `[data-test=human-check-turnstile]` and injects a `script[data-antibot-vendor=<scriptUrl>]` tag into the document, with no altcha element.
  - Dispatching a `verified` CustomEvent with `detail.payload` on `altcha-widget` makes the component emit `solved` with that token. Nothing is emitted before the event.
- `describe('HumanCheck — an API that cannot be reached')`: when `fetchAntibotConfig` rejects with an `aProblem(0, [{ code: 'NETWORK_ERROR', ... }])`, no widget renders and the logger's `warn` method is called exactly once.

## Relationships
- `src/modules/antibot/components/HumanCheck.vue`: the component under test, mounted with `@vue/test-utils`.
- `src/modules/antibot/config.ts`: `fetchAntibotConfig` is mocked per test to drive the provider branch. The other exports are kept via `importOriginal`.
- `src/modules/antibot/challenge.ts`: `fetchAntibotChallenge` is fully mocked.
- `tests/support/unit/fixtures.ts`: supplies `aProblem`, which builds the rejection used in the unreachable-API test.

## Notes
- Cleanup of `script[data-antibot-vendor]` tags in `afterEach` stops the Turnstile test's injected vendor script from leaking into later tests.
- The test name for the unreachable-API case says it leaves no unhandled rejection behind. The assertions only check that no widget renders and that the warning is logged once.
- The unreachable-API test spies on the logger's `warn` method (imported from `@/infrastructure/utils/logger.ts`) and stubs its implementation.
