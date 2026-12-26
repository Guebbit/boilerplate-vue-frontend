---
source: tests/e2e/specs/journeys/ac6-give-me-my-data.cy.ts
source_sha256: 5c3a25ab7b3941ec13a1ce92fdab92c137b8a4abc6f86bafb3dbc97c3a42fe9c
context_sha256: 8ba23dd429325593a017e8ffa006cf8ea6da0275fbdb88fd580a2e79738ea016
generated_at: 2026-12-24T23:45:54.599430+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/e2e/specs/journeys/ac6-give-me-my-data.cy.ts

## Purpose
Cypress end-to-end journey for acceptance criterion AC6, "Give me my data". It covers the GDPR account export. The customer requests it from the profile page and is told a link will be mailed. They follow the mailed link and download a JSON file. The test checks that the file contains the customer's profile, sessions and sign-in methods, and that it holds no secrets and nothing belonging to other people. The address book and orders belong to a separate shop-side criterion, AC6b. The file is tagged `// requires-module: account`.

## Key elements
- **`describe('AC6 · Give me my data')`** has a `beforeEach` that visits `/en`, calls `cy.restore()`, then visits `/en` again.
- **Test 1, the export file.**
  - It skips unless a mailbox is available (`cy.skipUnlessMailbox`).
  - It logs in as `user`, opens `/en/profile`, clicks the export button, and expects a `202` from `POST **/account/export`.
  - It reads the mailed link, checks the mail template is `account.export-ready`, and visits the link.
  - It clicks the download button and checks the `GET **/account/export/file` response.
  - The served filename must match a pattern of `account-export-`, a date in `YYYY-MM-DD` form, then `.json`.
  - The file on disk, read from `downloadsFolder`, must deep-equal the response body.
  - The profile id and email must match the account.
  - There must be at least one session, and `signInMethods` must have exactly the keys `providers` and `twoFactor`.
  - No key name may match the secret pattern, except `personalTokens`.
  - The JSON must contain no signed token and no full credential secret.
  - The `admin`, `editor` and `moderator` email addresses must not appear.
  - After a reload, the profile shows the "ready" state.
  - A second request is made, and the same link again offers a download that returns `200`.
- **Test 2, expiry (demo backend only).**
  - It skips unless on demo and a mailbox is available.
  - It requests an export and saves the link.
  - It calls `cy.travel(7 days + 1 hour)` and runs the job `reap-account-exports`.
  - After logging out and in again, the old link shows `account-export-none`, the "An export is kept for a few days" text, and a disabled download button.
  - Requesting again and revisiting the same link makes the download work (`200`).
- **Constants and regexes:**
  - `HOUR_MS` and `DAY_MS` are time constants.
  - `SECRET_KEY` matches `password|token|secret|hash`.
  - `TOKEN_LIST_KEY` is `'personalTokens'`.
  - `SIGNED_TOKEN` matches a JWT-like string.
  - `CREDENTIAL_SECRET` matches a full `sk_` or `pat_` secret.
- **`ExportData`** is an interface for the download body.
- **`keysOf(value)`** returns every key name in a JSON value, at any depth.

## Relationships
- `tests/support/e2e/commands.ts` provides `exportLinkOf(mail)` and `expectMailTemplate(mail, template)`. The spec also uses custom `cy.*` commands: `restore`, `loginAs`, `logout`, `accountOf`, `accountInRole`, `emailTo`, `skipUnlessMailbox`, `skipUnlessDemo`, `travel`, `runJob` and `step`. This file doesn't show where they are defined.
- `tests/support/e2e/steps.ts` provides `servedFileName(contentDisposition)`, which extracts the filename from the download response.
- `tests/cross-cutting/module-map.spec.ts` is a graph neighbor. This file shows no direct interaction with it. The `requires-module: account` header comment is the likely link, but that is an inference.

## Notes
- The mailed link no longer names an export, because an account has one export. The second mail carries the same address as the first, so the tests revisit `@firstLink`, and the page behind it proves the new export.
- The `emailTo` call uses no template filter, because a live mail sink can't say which template a mail came from. `expectMailTemplate` checks the template only where the outbox can name it.
- The secret-key check deliberately allows `personalTokens`, a list of the person's own tokens that carries only public names. Full secrets are caught separately by the value regexes.
- The expiry test depends on the demo backend's time travel and job runner.
