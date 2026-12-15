---
source: tests/support/e2e/harness.ts
source_sha256: 318afcdaac8b417f0375dbc6815e7dae5e57fea0a589fae00ecbccaee0d9fb77
context_sha256: 7ed5a35e2398966c1d903b5f3d876abd01a638e2915adba2e84c9f9fbf79aa52
generated_at: 2026-12-14T11:57:20.778853+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/support/e2e/harness.ts

## Purpose
Typed wrappers around the Cypress harness's Node-side tasks (`cy.task`). They let specs act as a second device, call the API with an API key or no credential, read the webhook receiver, compute TOTP codes, and simulate another browser tab. The logic lives in `scripts/e2e/`. The tasks are registered in `cypress.config.ts`. These are plain functions, not Cypress commands, so each one has a typed return value (e.g. `loginDevice('user').then((device) => …)`).

## Key elements
- `skipUnlessSessionMode(context, mode)`: skips the running test unless `E2E_SESSION_MODE` (read through `cy.env(['sessionMode'])`) matches `mode`. The spec must be a regular `function` so it has a Mocha context.
- `loginDeviceWith(email, password, totpSecret?)`: server-side login as a second device, using the `deviceLogin` task. It works for accounts the seed doesn't know.
- `loginDevice(role = 'user')`: the same login for a seeded account, resolved through `cy.accountOf(role)`.
- `refreshDevice(device)`: renews the device's session with the `deviceRefresh` task. In `jwt` mode this is `POST /account/refresh`. In `cookie` mode it is `GET /account`. A 401 is an answer, not a failure.
- `requestAsDevice(device, method, path, body?)`: an API call with the device's bearer token. It uses the `deviceRequest` task and returns a `DeviceResponse`.
- `requestWithKey(credential, method, path, body?)`: a call with an `sk_…` API key. It is built on `requestAsDevice` with a synthetic `jwt` device.
- `requestAsGuest(method, path)`: a call with no credential, using the `guestApi` task. It yields only the status code.
- `webhookSink.clear()` / `.requests()`: control the demo-profile sink (`webhookSinkClear`, `webhookSinkRequests`). It returns requests oldest first, each with `signatureValid`.
- `forgetWebhooks()`: clears the sink on demo. On live it does nothing, because `webhook-tester` keeps its history.
- `webhooksReceived(subscriptionUrl)`: returns the captured webhooks for one subscription on either profile. On live it calls the `webhookTesterRequests` task. On demo it filters sink requests by the URL's pathname.
- `signatureVerifies(received, secret)`: calls the `webhookSignatureValid` task. Any matching `v1,` entry is enough.
- `totpCodeFor(secret, stepsFromNow = 0)`: calls the `totpCode` task to get the code for a TOTP secret.
- `otherTab.post(message)` / `.signIn(role)`: simulate another tab on the page's `session` `BroadcastChannel`. `signIn` logs in with `cy.request` so the cookies land in the shared browser jar, then posts a `login` message.
- Re-exports the `Device`, `DeviceResponse`, `SessionMode`, `SinkRequest` and `ReceivedWebhook` types.

## Relationships
- Imports types from `scripts/e2e/device-session.ts` (`Device`, `DeviceResponse`, `SessionMode`), `scripts/e2e/webhook-sink.ts` (`SinkRequest`) and `scripts/e2e/webhook-tester.ts` (`ReceivedWebhook`), and re-exports them. Those modules hold the logic behind the tasks.
- Imports `E2ERole` from `../scenario-description`.
- It is used by the specs in the neighbor list:
  - `tests/e2e/specs/harness.cy.ts`.
  - The journey specs `ac2`, `ac4`, `ac13`, `ac14`, `ac17`, `ac21`, `ac25`, `at10` and `at11`.
  - The module specs `src/modules/account/tests/e2e/auth.cy.ts` and `profile.cy.ts`.

## Notes
- A non-2xx response is returned as data, not thrown, so specs can assert on refusals.
- `webhookSink` is demo-only. Open the test with `cy.skipUnlessDemo()`. The live profile is detected through `cy.env(['liveProfile'])`.
- The backend accepts each TOTP step only once. The code that confirms an enrolment is step 0, and later codes must use a larger `stepsFromNow`.
- Device calls run from Node, so the page's own cookies and session are untouched. `otherTab.signIn` is the exception: it deliberately shares the browser's cookie jar.
- `otherTab` creates a second `BroadcastChannel` in the same page, because a channel never hears its own posts and the app's instance is module-private.
