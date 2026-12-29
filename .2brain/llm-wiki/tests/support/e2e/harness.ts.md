---
source: tests/support/e2e/harness.ts
source_sha256: 318afcdaac8b417f0375dbc6815e7dae5e57fea0a589fae00ecbccaee0d9fb77
context_sha256: 5c87aabf645e3c3dee041ae6ea6df852af2d62590eb8036b8a04ef8f8065f05f
generated_at: 2026-12-29T06:17:01.234275+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/support/e2e/harness.ts

## Purpose
Typed wrappers over the Cypress Node-side tasks used by end-to-end specs. They cover a second device session, API calls made with an API key or no credential, a TOTP code generator, the webhook receiver, and simulated "other browser tab" messages. They are plain functions over `cy.task`, not custom commands. Each one names its return type, so a spec can write `loginDevice('user').then((device) => …)` and the compiler knows what `device` is. The logic lives in `scripts/e2e/`, and the tasks are registered in `cypress.config.ts`.

## Key elements
- **Type re-exports**: `Device`, `DeviceResponse`, `SessionMode`, `SinkRequest` and `ReceivedWebhook`.
- **`skipUnlessSessionMode(context, mode)`**: skips the running test unless `E2E_SESSION_MODE` (read from the `sessionMode` env value) matches. Because it calls `context.skip()`, the spec must be a regular `function`.
- **`loginDeviceWith(email, password, totpSecret?)`**: runs the `deviceLogin` task against `apiUrl`. It is for accounts a journey created itself.
- **`loginDevice(role = 'user')`**: looks up the seeded account with `cy.accountOf` and delegates to `loginDeviceWith`. The login is made server-side, so the page's own cookies are untouched.
- **`refreshDevice(device)`**: runs the `deviceRefresh` task. In `jwt` mode it calls `POST /account/refresh`. In `cookie` mode it calls `GET /account`. A refused answer is a result, not a failure.
- **`requestAsDevice(device, method, path, body?)`**: runs the `deviceRequest` task with the device's bearer token. Non-2xx responses are returned, not thrown.
- **`requestWithKey(credential, method, path, body?)`**: builds a synthetic `jwt`-mode device around an arbitrary bearer value, such as an `sk_…` key, and calls `requestAsDevice`.
- **`requestAsGuest(method, path)`**: runs the `guestApi` task with no credential and yields only the status code.
- **`webhookSink`**: the demo-profile sink. `clear()` resets it and ensures it is listening. `requests()` returns the requests received since the last clear, oldest first.
- **`forgetWebhooks()`**: clears the sink on demo. On live (`liveProfile === true`) it does nothing.
- **`webhooksReceived(subscriptionUrl)`**: returns captured webhooks on either profile. On live it runs the `webhookTesterRequests` task. On demo it filters sink requests by the subscription URL's pathname.
- **`signatureVerifies(received, secret)`**: runs the `webhookSignatureValid` task. Any matching `v1,` entry in the signature header is enough.
- **`totpCodeFor(secret, stepsFromNow = 0)`**: runs the `totpCode` task to get the authenticator code for a secret.
- **`otherTab`**: simulates a second tab of the same person on the page under test.
  - `post(message)` sends a message on a fresh `BroadcastChannel('session')` and then closes it.
  - `signIn(role)` does a `cy.request` login so the cookies land in the browser jar, then posts `{ type: 'login' }`.

## Relationships
- Imports its types from `scripts/e2e/device-session.ts`, `scripts/e2e/webhook-sink.ts` and `scripts/e2e/webhook-tester.ts`. Those files hold the logic behind the tasks and are registered in `cypress.config.ts`.
- Imports `E2ERole` from `../scenario-description`. It also uses the custom `cy.accountOf` command and mentions `cy.skipUnlessDemo()`.
- Its consumers are the specs in `tests/e2e/specs/` (including `harness.cy.ts` and the `journeys/ac*` files) and the module specs `src/modules/account/tests/e2e/{auth,profile,registration}.cy.ts`.
- The journeys cover stolen laptop, copied session cookie, authenticator app, "it was not me", script tokens and agreements. They use it for second-device sessions, API-key and guest calls, and webhook assertions.
- `otherTab` mirrors the `session` channel in `src/infrastructure/session.ts`, which carries `login`, `logout` and `activity` messages.

## Notes
- A non-2xx response from the device, key and guest calls is returned as data rather than failing the test.
- `webhookSink` is demo-only, so guard tests with `cy.skipUnlessDemo()`. On live, `forgetWebhooks` is a no-op and the `webhook-tester` keeps its history. Journeys should therefore pick out their own deliveries by the record they name.
- The backend accepts each TOTP step only once. The code that confirms an enrolment is step 0, so each later code needs a higher `stepsFromNow`.
- `otherTab` creates a second channel object on the same name in the same page. A `BroadcastChannel` never hears its own posts, and the app's own instance is module-private. The app responds to `login` by re-reading the shared session, so the page changes person without a reload.
