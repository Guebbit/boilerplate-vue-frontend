---
source: tests/e2e/specs/journeys/ac26-prove-it-by-mail.cy.ts
source_sha256: 745cd07bf1fb11c2cfc32830751578a48a2fdc4e4c7f00d4c1d2474ce158b2fb
context_sha256: 1db6f1e92515af6467e76d17917651897685b578d8c480dda6db78731674b2a0
generated_at: 2026-12-14T11:46:28.593272+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/e2e/specs/journeys/ac26-prove-it-by-mail.cy.ts

## Purpose
A Cypress end-to-end journey (AC26) showing that a provider-only account, one with no password, can re-authenticate by a code mailed to its address. It does this before arming an authenticator app. The guarded action is adding a TOTP authenticator, protected by `requireFreshAuth('critical')`. The checkout variant of the same guard belongs to AC15. The spec is demo-only and requires the `account` module.

## Key elements
- `// requires-module: account`: header marker declaring the module this spec needs.
- `PAST_CRITICAL_MS` (400,000 ms): the time jump used to get past the 300 s critical freshness window while staying inside the 600 s access-token life.
- `PROVIDER_EMAIL` (`oauth.demo@example.com`): the pre-verified address the fake OAuth provider returns. It is the mailbox the code is read from.
- `beforeEach`: visits `/en`, calls `cy.restore()` to reset state, then visits `/en` again.
- The single test follows these steps:
  1. Calls `cy.skipUnlessDemo()`, then signs in through `[data-test=oauth-fake]`.
  2. Calls `cy.travel(PAST_CRITICAL_MS)`, opens `/en/profile` and clicks add-TOTP. It asserts the `totp/setup` call returns 401 and the re-auth dialog appears.
  3. Asserts the dialog has no password field, shows a code field, and has the submit button disabled.
  4. Clicks send, asserts `reauth/methods/email/send` returns 200, the "sent" notice shows, and the send button is disabled (cooldown).
  5. Types a wrong code (`000000`). It asserts the code field shows a message that does not mention "password" and the dialog stays open.
  6. Calls `cy.typeMailedTwoFactorCode(PROVIDER_EMAIL, ...)` and submits. It asserts `POST /account/reauth` returns 200 and `[data-test=two-factor-enroll]` appears.

## Relationships
No dependency-graph neighbors; the file is self-contained within the graph. At runtime it uses custom Cypress commands and the demo backend's fake OAuth provider and movable clock, none of which are graph-linked here.

## Notes
- Runs only against the demo, because the fake OAuth provider exists only there. Elsewhere `cy.skipUnlessDemo()` skips it.
- Time is advanced through the demo backend's clock (`cy.travel`), not by waiting.
- The wrong-code check asserts that the error is worded about the code, not the password.
