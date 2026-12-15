---
source: tests/e2e/specs/journeys/ac6-give-me-my-data.cy.ts
source_sha256: e24b5d091d08486cf9343e495352e3693f2f3ff8c533e2494f660dc911eedfca
context_sha256: 8ba23dd429325593a017e8ffa006cf8ea6da0275fbdb88fd580a2e79738ea016
generated_at: 2026-12-14T11:47:12.166202+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/e2e/specs/journeys/ac6-give-me-my-data.cy.ts

## Purpose
Cypress end-to-end journey for acceptance criterion AC6, "Give me my data". It checks the GDPR account export from the customer's side: request it from the profile, receive a mailed link, download the JSON file, and confirm it holds the customer's own profile, sessions and sign-in methods, with no secrets and nothing belonging to other people. The address book and orders are out of scope (AC6b). The file is marked `// requires-module: account`.

## Key elements
- **`HOUR_MS`, `DAY_MS`**: time constants used to advance the clock.
- **`SECRET_KEY`**: regex (`password|token|secret|hash`, case-insensitive) that no key in the export may match.
- **`SIGNED_TOKEN`**: regex for a signed-token shape (`eyJ…` with three base64url parts). It must not appear anywhere in the serialized export.
- **`ExportData`**: interface for the download body. It has `exportedAt`, `profile {id, email}`, `sessions`, and `signInMethods {providers, twoFactor}`.
- **`keysOf(value)`**: recursively collects every key name in a JSON value.
- **Test 1, the export file**:
  - It requests the export from `/en/profile` and expects a 202 from `POST **/account/export`.
  - It reads the mailed link and checks the `account.export-ready` template. It then opens the link and clicks the download button.
  - It reads the file from `downloadsFolder`, under the name given by `content-disposition`. That name must match a date-stamped pattern (`account-export-` plus a `YYYY-MM-DD` date, ending in `.json`), and the file must deep-equal the response body.
  - It checks the profile id and email against the logged-in user, a non-empty `sessions` list, and `signInMethods` keys of exactly `providers` and `twoFactor`.
  - It checks that no key matches `SECRET_KEY`, that no signed token appears, and that the admin, editor and moderator emails are absent.
  - After a reload the profile shows the "ready" state. Requesting again and reopening the first link still downloads with a 200.
- **Test 2, expiry (demo backend only)**: after requesting the export and capturing the link, it advances the clock by 7 days plus 1 hour with `cy.travel` and runs the `reap-account-exports` job. After logging in again, the old link shows `account-export-none`, the "An export is kept for a few days" text, and a disabled download button. A new request then makes the same link download again.

## Relationships
- **`tests/support/e2e/commands.ts`**: provides `exportLinkOf` and `expectMailTemplate`, imported directly. The custom `cy.*` commands used here (`restore`, `loginAs`, `accountOf`, `accountInRole`, `emailTo`, `skipUnlessMailbox`, `skipUnlessDemo`, `travel`, `runJob`, `logout`, `step`) are presumably defined in the support layer. This file does not show where.
- **`tests/support/e2e/steps.ts`**: provides `servedFileName`, which parses the `content-disposition` header into the file name.
- **`tests/cross-cutting/module-map.spec.ts`**: no interaction is visible in this file. The link is probably the `requires-module: account` header comment, which a module map could read.

## Notes
- Both tests need the mail outbox (`skipUnlessMailbox`). The expiry test also needs the demo backend (`skipUnlessDemo`).
- The mail lookup does not filter by template, because a live mail sink can't name the template. `expectMailTemplate` checks it only where the outbox can.
- The second export's mail carries the same link as the first, since an account has one export. So the test proves the new export by the page behind the link, not by a different URL.
- Each test starts with `cy.visit('/en')`, `cy.restore()`, then another visit to reset state.
