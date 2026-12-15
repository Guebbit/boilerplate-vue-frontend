---
source: tests/e2e/specs/uploads.cy.ts
source_sha256: 8e4804dd953d0902bff518d2e16408b29c48f4455a802a8139a94efed04e5a4c
context_sha256: c194cc8f57bff4c4b7369a72fe522c18e4656d3a5868d3088131f949276d0081
generated_at: 2026-12-14T11:54:23.484112+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/e2e/specs/uploads.cy.ts

## Purpose
Cypress end-to-end spec for the core, module-independent half of image upload: creating a user with an avatar, and signing up with a profile image. The product-form upload tests (product edit/create, live backend) were moved to `src/modules/<name>/tests/e2e/uploads.cy.ts`. This file therefore doesn't depend on the shop module being present. It is marked `requires-module: none`.

## Key elements
- `selectSampleImage()` selects `tests/e2e/fixtures/sample-image.png` on `input[type=file]` with `force: true`, because Vuetify keeps the real input visually hidden.
- `describe('Image upload')` has a `beforeEach` that visits `/en` and calls `cy.restore()`.
- **User create** test:
  - Logs in as `admin` and fills the form at `/en/users/create`.
  - Attaches the image and submits.
  - Expects the "User created successfully" toast and a URL containing `/users/`.
  - Polls the detail page's lazy-image `img` (not the thumbnail) inside `#user-target` for a source matching `UPLOAD_PATH`.
  - This exercises the create branch, which uses a different generated client (`createUserWithMultipart`) and endpoint than update.
- **Signup** test:
  - Fills email, password and confirm-password, attaches the image, checks the first checkbox and submits at `/en/signup`.
  - Expects to leave `/signup` and land on `#home-page`.
  - Visits `/en/profile` and polls `img[alt="Image preview"]` for a source matching `UPLOAD_PATH`.
  - The avatar goes in a follow-up `PATCH /account`, because `POST /account/signup` takes no file.

## Relationships
- Imports `pollForImageSource` and `UPLOAD_PATH` from `tests/support/e2e/images.ts`. Both tests use them to wait for an image `src` that matches the uploaded-file server path.

## Notes
- The tests don't use `cy.intercept` to check that the request was multipart. They assert on the outcome instead. The API stores a file and returns a server path only if a `File` part arrived. A preview `src` that matches that path therefore shows the body was multipart and the file survived.
- The success toast, the URL change and the redirect to home would all still happen if the file were dropped. That is why both tests finish by checking the rendered image source.
- The custom Cypress commands `cy.restore()` and `cy.loginAs()` are used but not defined in this file.
