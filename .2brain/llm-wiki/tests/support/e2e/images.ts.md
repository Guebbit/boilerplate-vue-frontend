---
source: tests/support/e2e/images.ts
source_sha256: d5192bfafb8b1e0b2e15c6c2de1191ce8f387287f993102c0a78ba6eedf14e02
context_sha256: 7b2f576641bc316498b1537cb35595ee2f71c1d60592532f269d477f46a27a0c
generated_at: 2026-12-14T11:57:26.979447+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/support/e2e/images.ts

## Purpose
Shared Cypress helper for e2e specs that upload an image. A broker (RabbitMQ) runs the image digest off the request, so a page's first paint can show the pre-digest value, and neither app pushes the update. The only way to see the final `src` is to reload between reads, and this file does that.

## Key elements
- `UPLOAD_PATH` (exported `RegExp`): matches the path the API returns for an uploaded file. The format is `<owner>-<24-hex-content-hash>.<ext>` under `/images/`, with an optional `http(s)://host` prefix. The owner segment is variable-length hex. The extension can be png, jpg, jpeg or webp. Seeded images under `seed/` are deliberately not matched.
- `pollForImageSource(selector, pattern, deadline?)` (exported): reads the `src` of the element matching `selector`. If `src` doesn't match `pattern` and the deadline hasn't passed, it waits, reloads the page and recurses. It returns a `Cypress.Chainable<string>` of the last `src` read, whether or not it matched. `deadline` is an epoch-ms timestamp and defaults to now plus 15 s.
- `DIGEST_TIMEOUT_MS` (15 s) and `DIGEST_POLL_INTERVAL_MS` (500 ms): private constants for the default timeout and the pause between reads.

## Relationships
Used by the upload-related specs: `tests/e2e/specs/uploads.cy.ts`, `tests/e2e/specs/journeys/ac14-my-details-and-my-picture.cy.ts` and `src/modules/notes/tests/e2e/note.cy.ts`. The file header says it is shared by every spec that uploads an image. The specs' own code isn't shown here, so how each one calls the helpers is not documented on this page.

## Notes
- Before each read, the chain retries until `src` is non-empty and does not contain `no-image-placeholder`. A freshly loaded page paints the bundled placeholder until the record arrives, and a record whose digest is pending carries a pending image rather than the placeholder.
- Without a broker, the first read already matches and the function returns immediately.
- The function doesn't fail on timeout. It returns the last `src`, so the calling spec must assert on the result.
- The `cy.wait` is allowed by an eslint-disable comment for `cypress/no-unnecessary-waiting`. The polling is bounded by `deadline`, not by the wait length.
