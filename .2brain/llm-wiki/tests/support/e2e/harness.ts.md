---
source: tests/support/e2e/harness.ts
generated_at: 2026-12-14T08:47:57.118142+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/support/e2e/harness.ts

## Purpose
Typed helper functions over `cy.task` that give Cypress specs access to the harness's Node-side capabilities: a second device session, API calls made with an API key or no credential, TOTP codes, and the webhook receiver (the Cypress-hosted sink on demo, `webhook-tester` on live). They are plain functions rather than custom commands so each returns a named, typed chainable. The logic lives in `scripts/e2e/`; the tasks are registered in `cypress.config.ts`.

## Key elements
- `skipUnlessSessionMode(context, mode)` – skips the running test unless `E2E_SESSION_MODE` (read via `cy.env(['sessionMode'])`) matches. It needs Mocha's `this`, so the spec must be a regular `function`.
- `loginDeviceWith(email, password, totpSecret?)` – runs the `deviceLogin` task for accounts the seed doesn't know.
- `loginDevice(role = 'user')` – looks up a seeded account with `cy.accountOf` and delegates to `loginDeviceWith`. The login is made server-side, so the page's own cookies are untouched.
- `refreshDevice(device)` – `deviceRefresh` task. It uses `POST /account/refresh` in `jwt` mode and `GET /account` in `cookie` mode.
- `requestAsDevice(device, method, path, body?)` – `deviceRequest` task, a call made with the device's bearer token.
- `requestWithKey(credential, method, path, body?)` – calls `requestAsDevice` with a synthetic `jwt`-mode device that carries the given bearer value, such as an `sk_…` API key.
- `requestAsGuest(method, path)` – `guestApi` task with no credential. It returns only the status number.
- `totpCodeFor(secret, stepsFromNow = 0)` – `totpCode` task.
- `webhookSink.clear()` / `webhookSink.requests()` – demo-only sink tasks (`webhookSinkClear`, `webhookSinkRequests`).
- `forgetWebhooks()` – clears the demo sink. On the live profile (`liveProfile === true`) it does nothing.
- `webhooksReceived(subscriptionUrl)` – returns captured webhooks for one subscription. On live it calls the `webhookTesterRequests` task. On demo it reads the sink and filters by the URL's pathname.
- `signatureVerifies(received, secret)` – `webhookSignatureValid` task, run against the received headers and body.
- `otherTab.post(message)` / `otherTab.signIn(role)` – simulate another browser tab. `post` sends a message on a `BroadcastChannel('session')` created in the page under test. `signIn` does a `cy.request` login into the browser's own cookie jar, then posts `{ type: 'login' }`.
- Re-exported types: `Device`, `DeviceResponse`, `SessionMode`, `SinkRequest`, `ReceivedWebhook`.

## Relationships
- `scripts/e2e/device-session.ts` supplies the `Device`, `DeviceResponse` and `SessionMode` types behind the device and refresh tasks.
- `scripts/e2e/webhook-sink.ts` supplies the `SinkRequest` type, which describes the requests the demo sink captures.
- `scripts/e2e/webhook-tester.ts` supplies the `ReceivedWebhook` type, the shape returned on both profiles.
- `tests/support/scenario-description.ts` supplies the `E2ERole` type, used by `loginDevice` and `otherTab.signIn`.
- `tests/support/e2e/action-table.ts` is a graph neighbor, but this file has no visible interaction with it.

## Notes
- Non-2xx responses from the device and key calls, and from `requestAsGuest`, are returned as answers, not test failures.
- The webhook sink is demo-only, so tests that use it should open with `cy.skipUnlessDemo()`.
- The backend accepts a TOTP step only once. The code that confirms an enrolment is step 0, and each later code must use a higher `stepsFromNow`.
- On live, `webhook-tester` keeps history across the session and `forgetWebhooks` doesn't clear it. Journeys should pick out their own deliveries by the record they name.
- `signatureVerifies` passes if any one of the `v1,` signature entries matches, because a rotation signs with every secret on the ring.
- `otherTab` relies on a second `BroadcastChannel` object in the same page, because a channel never hears its own posts and the app's instance is module-private.
- The `cy.env`, `cy.accountOf` and `cy.skipUnlessDemo` helpers are defined elsewhere.
