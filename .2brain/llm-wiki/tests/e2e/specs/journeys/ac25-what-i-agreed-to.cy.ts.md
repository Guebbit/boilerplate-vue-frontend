---
source: tests/e2e/specs/journeys/ac25-what-i-agreed-to.cy.ts
source_sha256: aad3df794c16859fdae06478eb4bdbca13f194da23fddcca60c003be1545a87f
context_sha256: 7ade5463ff3232642661110e283b0e3fa18e7c96adafcd6bc981201e469c662a
generated_at: 2026-12-14T11:46:16.379417+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/e2e/specs/journeys/ac25-what-i-agreed-to.cy.ts

## Purpose
Cypress journey test for AC25, "What I agreed to". It checks that the signup form shows password strength and refuses to submit without the terms box ticked. It also checks that the account records what was agreed, with a time and a version. That record covers the terms and, when ticked, the analytics choice. Turning analytics off moves the analytics date but not the terms date. A second, demo-only test checks that a provider signup stamps the terms and records nothing about analytics. The file is tagged `// requires-module: account`.

## Key elements
- `VISITOR`: the email and password of the new customer used in the signup flow.
- `Agreement`: a local interface for the account fields the test reads: `analyticsConsent`, `analyticsConsentAt`, `termsAcceptedAt` and `termsVersion`.
- `agreementOf(device)`: calls `GET /account` as the given signed-in device through `requestAsDevice` and returns the body cast to `Agreement`.
- `beforeEach`: visits `/en`, calls `cy.restore()`, then visits `/en` again.
- Test 1, the main journey:
  - **Strength meter:** it shows "weak" for `abc` and "strong" or "good" for the real password.
  - **Missing terms box:** submitting shows "You must accept the Terms of Service". An intercept on `POST **/account/signup` confirms no request was sent, and the home page does not appear.
  - **Terms and analytics ticked:** the account is created. The test then logs in with `loginDeviceWith` and checks that analytics consent is `true`, that its timestamp is within ±60s of now, and that `termsAcceptedAt` and `termsVersion` are strings.
  - **Analytics switched off:** on `/en/profile` the test unticks the analytics switch and saves. It then checks that consent is `false`, that `analyticsConsentAt` is later than before, and that `termsAcceptedAt` is unchanged.
- Test 2, provider signup, which calls `cy.skipUnlessDemo()`:
  - **Setup:** the `/en/login` page must show `oauth-terms-notice` and the `oauth-fake` button. Clicking `oauth-fake` signs up an unknown identity.
  - **Checks:** the intercepted `GET /account` response must have string `termsAcceptedAt` and `termsVersion`, and a null or absent `analyticsConsentAt`.

## Relationships
- `tests/support/e2e/security-steps.ts`: provides `loginDeviceWith`, which signs in as the new visitor and returns a `Device`.
- `tests/support/e2e/harness.ts`: provides the `Device` type and `requestAsDevice`, used to read `/account` outside the browser session.
- `scripts/e2e/device-session.ts`: a graph neighbor, but the file does not import it. The device handling it likely supports is used here only through the harness and security steps.

## Notes
- The test reads the record from `GET /account` because that does not need an analytics build. The file says AC12 and VI4 skip on every push without Umami.
- The provider part is demo only, since `fake` is a demo double.
- The analytics timestamp check allows ±60s of clock skew.
- The analytics checkbox is checked with `force: true`.
- Steps are labelled with `cy.step(...)`.
