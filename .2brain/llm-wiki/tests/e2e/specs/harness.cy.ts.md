---
source: tests/e2e/specs/harness.cy.ts
source_sha256: e1285d8ad83249dca6d393ce5275d9edc8519e6e8203c328e1182658f026d461
context_sha256: 8962b51e2f00a5513a690aa856a94325c399e1e75638f9b8eabc05b559409f7c
generated_at: 2026-12-14T11:43:29.314301+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/e2e/specs/harness.cy.ts

## Purpose
A Cypress spec that tests the journey harness itself: `cy.travel`, the session mode, persona and staff accounts, a second device, the webhook sink, the job lever, and browser helpers. Journey specs depend on these, so they are proven once here rather than by whichever journey lands first. The shop-only levers are covered on the shop tier. The pure failure-prefix logic of `cy.step` is tested separately in `tests/unit/scripts/e2e/step-prefix.spec.ts`.

## Key elements
- `clockOffset()`: reads the backend's `offsetMs` from `GET {apiUrl}/__test/clock`.
- `HOUR_MS` / `DRIFT_MS`: one hour and a 5 s tolerance for real time passing between clock reads.
- `DeliveriesBody`: the slice of `GET /webhooks/deliveries` that the sink case reads.
- `beforeEach`: visits `/en` and calls `cy.restore()`.
- Test groups:
  - **cy.travel**: advances the clock one hour, then `cy.restore()` returns it (demo-only).
  - **session mode**: `/config` `session.mode` must equal the `sessionMode` env value.
  - **persona accounts**: `unverified`, `twoFactor`, `pendingEmail`, `banned` and `secondUser` are described by `cy.accountOf`, and `twoFactor` has 5 backup codes. The unverified and pending-email accounts can sign in. The two-factor account stops at `#two-factor-challenge-page`. The banned account gets no session.
  - **staff accounts**: `manager`, `support` and `operator` use `<role>@example.com` and sign in through the real form.
  - **second device**: `loginDevice`, `requestAsDevice` and `refreshDevice` show an independent bearer token and refresh cookie. After `DELETE /account/sessions` (204), the next refresh returns 401.
  - **webhook sink** (demo-only): publishes a note, waits for a `note.published` delivery, runs the `sweep-webhook-retries` job, clears the sink, then replays the delivery. It expects exactly one request at the sink, with a valid signature and a JSON body that has a `type`.
  - **job lever** (demo-only): `cy.runJob('reap-account-exports')` returns `{rows: 0, files: 0}`. An unknown job gets 404 from `/__test/jobs/not-a-job`.
  - **browser helpers**: `cy.grantClipboard` allows a clipboard write/read round trip. `cy.stubWindowOpen` exposes an `@windowOpen` alias that can be asserted on.

## Relationships
- `tests/support/e2e/harness.ts`: supplies `loginDevice`, `refreshDevice`, `requestAsDevice` and `webhookSink`. The `cy.*` commands used here (`travel`, `restore`, `accountOf`, `loginAs`, `logout`, `runJob`, `apiAs`, `createNote`, `skipUnlessDemo`, `grantClipboard`, `stubWindowOpen`, `step`) are custom commands, and the file does not show where they are defined.
- `tests/support/e2e/steps.ts`: supplies `eventually`, which polls until a predicate holds. It is used to wait for the webhook delivery and for the sink request.

## Notes
- The clock, sink and job lever cases begin with `cy.skipUnlessDemo()`. They rely on the backend's `/__test/*` endpoints and a listener hosted by this process. The other cases run on both profiles.
- The delivery waits as `pending` because the demo has no broker. The test triggers `sweep-webhook-retries` to send it, then clears the sink before replaying so the final assertion sees exactly one request.
- The file declares `// requires-module: none`.
