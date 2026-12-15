---
source: src/modules/account/tests/two-factor-enroll-countdown.spec.ts
source_sha256: 83b25aabee43d037f9771be874cd06ee1cbe02bebda2002e0ddb431c757dbf02
context_sha256: b5fd41e332140bd5c3ef467b145e52ba92c351e6a0ee52aceb5e6f05560f2d86
generated_at: 2026-12-14T10:30:59.016433+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/account/tests/two-factor-enroll-countdown.spec.ts

## Purpose
A Vitest spec for the accessibility behavior of `TwoFactorEnroll.vue`'s setup-code countdown for a delivered method (email). It checks that the visible ticking "expires in" text is kept out of any live region and that a separate `role=status` element exists. The header says the shared announcement logic is already covered by `use-countdown.spec.ts`. It also says the same live-region split is proven for the login challenge in `two-factor-challenge-view.spec.ts`.

## Key elements
- `wireModulesIntoCore()`: called at module load to wire modules into core before the component is mounted.
- `responses`: a record of canned responses keyed by `METHOD /url`. Each test sets it before acting.
- `vi.mock('@/infrastructure/http')`: replaces `orvalMutator`. It builds the `METHOD /url` key, looks up the canned response, and returns it through `parseOrvalFixture(method, url, response)`.
- `mountEnroll()`: fills `responses` and creates a fresh Pinia. It then mounts `TwoFactorEnroll` with `method: 'email'`, attached to `document.body`, with the `vuetify` and `i18n` plugins. The canned responses are:
  - `GET /account`, built with `accountView(...)` for user `ada`, role `customer`.
  - `POST /account/2fa/methods/email/setup`, returning `delivers: true`, a masked `sentTo`, `resendAfter: 30`, and an `expiresAt` 300 seconds ahead.
- `beforeEach` / `afterEach`: `beforeEach` empties `document.body` and loads the `en` locale. `afterEach` reloads `en`.
- The single test, "keeps the visible ticking text out of any live region, offering a separate one": it flushes promises, mounts, flushes again, then asserts:
  - `p.opacity-muted:not([role])` exists and its text contains "expires in".
  - `[role=status]` exists.

## Relationships
- `src/modules/account/components/TwoFactorEnroll.vue`: the component under test.
- `tests/support/unit/wire-modules.ts`: provides `wireModulesIntoCore`.
- `tests/support/unit/account-view.ts`: provides `accountView`, which builds the `GET /account` fixture.
- `tests/support/unit/orval-fixture-schema.ts`: provides `parseOrvalFixture`, which the mocked mutator uses to parse each canned response.
- It also imports `i18n` and `loadLocale` from `@/i18n`, and `vuetify` from `@/ui/vuetify`.

## Notes
- The `GET /account` response is canned because, per an inline comment, the profile is read again after a setup changed the user record.
- Because the test uses `Date.now()`, its `expiresAt` is relative to the current time.
- The test only checks that the elements exist and that the ticking text contains "expires in". It does not check the content of the status region or any announcements.
