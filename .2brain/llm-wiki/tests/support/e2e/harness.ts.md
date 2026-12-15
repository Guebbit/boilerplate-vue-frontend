---
source: tests/support/e2e/harness.ts
source_sha256: 318afcdaac8b417f0375dbc6815e7dae5e57fea0a589fae00ecbccaee0d9fb77
context_sha256: 3d5133a1005b577b7e575bb9482d6cb1aef0281da0793d09b838a2f571e11f80
generated_at: 2026-12-15T05:25:15.411934+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/support/e2e/harness.ts

## Purpose
Typed, promise-style wrappers over Cypress `cy.task` calls for the E2E harness's Node-side capabilities. These include a second device session, API calls made with an API key or no credential, TOTP codes, and the webhook receiver (the demo profile's sink or the live profile's `webhook-tester`). Specs call plain functions such as `loginDevice('user').then((device) => …)`, so the compiler knows what each one returns. The underlying logic lives in `scripts/e2e/`.

## Key elements
- **Re-exported types**: `Device`, `DeviceResponse`, `SessionMode`, `SinkRequest` and `ReceivedWebhook`.
- **`skipUnlessSessionMode(context, mode)`**: skips the running test unless the `sessionMode` env value matches `mode`. It needs a regular `function` spec so that Mocha's `this` is available.
- **`loginDeviceWith(email, password, totpSecret?)`**: does a server-side login (the `deviceLogin` task) for accounts the seed doesn't know.
- **`loginDevice(role = 'user')`**: looks up a seeded account by role and delegates to `loginDeviceWith`. The browser's own session and cookies are untouched.
- **`refreshDevice(device)`**: runs the `deviceRefresh` task. In `jwt` mode it calls `POST /account/refresh`. In `cookie` mode it calls `GET /account`. A refusal is returned as an answer, not thrown.
- **`requestAsDevice(device, method, path, body?)`**: makes one call with the device's bearer token (the `deviceRequest` task). A non-2xx response is not a failure.
- **`requestWithKey(credential, method, path, body?)`**: makes a call with a bearer credential such as an `sk_…` key. It builds a `jwt`-mode device and calls `requestAsDevice`. No browser cookie is sent.
- **`requestAsGuest(method, path)`**: makes a call with no credential (the `guestApi` task) and yields only the status code.
- **`webhookSink`**: has `clear()` and `requests()`, backed by the `webhookSinkClear` and `webhookSinkRequests` tasks. It is demo only.
- **`totpCodeFor(secret, stepsFromNow = 0)`**: gets the current TOTP code through the `totpCode` task.
- **`forgetWebhooks()`**: clears the demo sink. On the live profile it does nothing.
- **`webhooksReceived(subscriptionUrl)`**: returns captured webhooks on either profile. Live uses the `webhookTesterRequests` task. Demo reads the sink and filters by the URL's pathname.
- **`signatureVerifies(received, secret)`**: checks a webhook signature through the `webhookSignatureValid` task. Any matching `v1,` entry is enough.
- **`otherTab`**: simulates a second browser tab. `post(message)` sends a message on the `session` `BroadcastChannel` from the page under test. `signIn(role)` posts to `/account/login` with `cy.request`, then posts a `login` message.

## Relationships
- Imports its types from `scripts/e2e/device-session.ts` (`Device`, `DeviceResponse`, `SessionMode`), `scripts/e2e/webhook-sink.ts` (`SinkRequest`) and `scripts/e2e/webhook-tester.ts` (`ReceivedWebhook`), and re-exports them for specs. The task implementations live in those files.
- Imports `E2ERole` from `tests/support/scenario-description.ts` to type the `role` arguments.
- `tests/support/e2e/action-table.ts` is a graph neighbor, but this file shows no direct interaction with it.

## Notes
- A non-2xx response from a device, key or guest call is returned as a result, so specs assert on it.
- `webhookSink` is demo only, and tests using it should be opened with `cy.skipUnlessDemo()`.
- On the live profile `forgetWebhooks` leaves the `webhook-tester` history alone, so journeys should pick their own deliveries by the record they name.
- The backend accepts each TOTP step only once. The code that confirms an enrolment is step 0, and later codes need a higher `stepsFromNow`.
- `otherTab` creates a second `BroadcastChannel` in the same page, because a channel never hears its own posts and the app's instance is module-private. The `session` channel carries `login`, `logout` and `activity` messages.
