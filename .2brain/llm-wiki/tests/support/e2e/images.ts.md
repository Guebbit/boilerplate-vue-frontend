---
source: tests/support/e2e/images.ts
source_sha256: d5192bfafb8b1e0b2e15c6c2de1191ce8f387287f993102c0a78ba6eedf14e02
context_sha256: 96dfae8f2a6b4b7ca0eec0f6e698e83bf8668d6a4620739f7ac69fe133549326
generated_at: 2026-12-14T08:48:02.485985+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/support/e2e/images.ts

## Purpose
Shared Cypress helper for e2e specs that upload an image. Because a RabbitMQ broker digests the image off the request, a page's first paint may still show the pre-digest `src`, and neither app pushes the update. This file provides a reload-and-poll helper that waits for the final `src`.

## Key elements
- `UPLOAD_PATH` (exported regex): matches the path the API returns for an uploaded file, `[/<API-host>]/images/<hex-owner>-<24-hex-hash>.<png|jpg|jpeg|webp>`. The API-host prefix is optional. The owner segment is variable-length hex. `seed/` images deliberately don't match, since a seeded image is not an upload.
- `pollForImageSource(selector, pattern, deadline?)` (exported): returns `Cypress.Chainable<string>`.
  - It first waits until the element's `src` is non-empty and does not contain `no-image-placeholder`.
  - If `src` matches `pattern` or `deadline` has passed, it returns the last `src` read, matching or not.
  - Otherwise it waits 500 ms, reloads the page, and recurses.
  - `deadline` is an epoch-ms timestamp and defaults to now + 15 s.
- `DIGEST_TIMEOUT_MS` (15 s) and `DIGEST_POLL_INTERVAL_MS` (500 ms): private constants.

## Relationships
- Used by `src/modules/notes/tests/e2e/note.cy.ts`, an e2e spec that waits on uploaded images through this helper.

## Notes
- It does not fail on timeout. It returns the last `src`, so the calling spec must assert on the result.
- Without a broker, the first read already matches and it returns immediately.
- The placeholder wait exists because a freshly loaded page paints the bundled placeholder until the record arrives. A record with a pending digest carries a pending image, which is not the placeholder.
- The fixed `cy.wait` is intentional. An ESLint disable for `cypress/no-unnecessary-waiting` is in place, and the loop is bounded by `deadline`.
