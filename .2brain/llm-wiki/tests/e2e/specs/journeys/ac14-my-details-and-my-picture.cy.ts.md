---
source: tests/e2e/specs/journeys/ac14-my-details-and-my-picture.cy.ts
source_sha256: a4c5fdd122c8244447ce95a1d38307bb47828e9f6cc7dd615620eaf80b0c6fc6
context_sha256: f16eb607d3da8c381c0c3f0430cd84baa2e4a2cb5f47d2c46d723db5674bb6cd
generated_at: 2026-12-14T11:44:13.955572+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/e2e/specs/journeys/ac14-my-details-and-my-picture.cy.ts

## Purpose
A Cypress end-to-end journey for acceptance criterion AC14, "My details and my picture". It runs as one long story on the customer's profile page (`/en/profile`) and covers these behaviours:
- Edit and persist username, phone and website.
- Clear a field to `null`.
- Upload and remove an avatar.
- Refuse a stale save with a 412 and offer the latest record.
- Discard typed input with "reset form".

The file is tagged `// requires-module: account`.

## Key elements
- `DETAILS`: the username, phone and website values the test types and reads back.
- `OTHER_DEVICE_USERNAME`: the username written by the second device.
- `AccountLike`: the slice of the account record the test reads (`username`, `phone`, `website`, `imageUrl`).
- `setField(testId, value)`: waits for `[data-test=<id>] input` to be enabled, clears it, then types the value. An empty value only clears.
- `saveDetails()`: clicks the form's first submit button and waits for it to become disabled again, which means the form is clean after saving.
- `accountNow()`: reads `GET /account` as the `user`.
- The single `it` runs these steps:
  1. Save the three fields, reload, and check the values.
  2. Clear the phone, then check through the API that it is `null` and the website is kept.
  3. Upload `tests/e2e/fixtures/sample-image.png`. Poll the API until `imageUrl` matches `UPLOAD_PATH`, reload, and check the preview image source.
  4. Remove the avatar through the confirm dialog, and check that the preview is gone and the API `imageUrl` is `null`.
  5. Let a second device PATCH the username, then save from the page. Expect a 412 and a non-empty `profile-form-error`.
  6. Click `profile-reload-latest` and expect the other device's username in the form.
  7. Type into the phone field, click `profile-reset-form`, and expect the phone to be empty and the username unchanged.

## Relationships
- `harness.ts`: provides `loginDevice('user')`, a second real login, and `requestAsDevice(device, 'PATCH', '/account', …)`. The device's write changes the record's version behind the page's back, which is how the 412 is triggered.
- `images.ts`: provides `UPLOAD_PATH`, a regex for the served upload path, and `pollForImageSource(selector, pattern)`, which waits for the avatar `<img>` to show an uploaded source.
- `steps.ts`: provides `eventually(fn, predicate)`, which retries `accountNow` until the upload is visible in the API.

## Notes
- The seeded customer already has a picture. The remove button therefore doesn't show that the upload finished, so the test waits for the API to hold an uploaded path.
- `saveDetails` deliberately avoids `cy.intercept` on `PATCH /account`. An intercept lasts to the end of the test, and one on that route would buffer and corrupt the later binary multipart avatar upload.
- The `staleSave` intercept is registered only after the avatar steps, just before the stale save, so it can't affect the upload.
- The file input is targeted with `selectFile(..., { force: true })`.
- `beforeEach` visits `/en`, restores state with `cy.restore()`, logs in, then opens the profile page.
- The test relies on custom Cypress commands (`cy.restore`, `cy.loginAs`, `cy.apiAs`, `cy.step`) that are defined elsewhere, not in this file.
