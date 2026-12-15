---
source: tests/unit/app/home-page.spec.ts
source_sha256: be1abe0bc34944915e3251956824c9b9f6bcb7c45425a3b20c892f9e528e670a
context_sha256: 1db6f1e92515af6467e76d17917651897685b578d8c480dda6db78731674b2a0
generated_at: 2026-12-14T12:10:53.739594+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/app/home-page.spec.ts

## Purpose
Vitest unit spec for `Home.vue` (`src/app/views/Home.vue`), which is an empty shell. It renders whatever modules contribute to the `home` slot and, in development only, the development panel after those contributions.

## Key elements
- `vi.mock('@/app/dev/DevelopmentPanel.vue', ...)`: replaces the panel with a stub `<section data-test="dev-panel">`. The panel's real contents are tested in `tests/unit/app/development-panel.spec.ts`.
- `afterEach`: calls `vi.unstubAllEnvs()` so `DEV` stubs don't leak between tests.
- `mountHome(slots = {})`: mounts `Home` with `SLOTS_KEY` provided as the given `Slots` object.
- Tests in `describe('Home')`:
  - With no contributions and `DEV=false`, only `#home-page` is rendered. It has empty text and no dev panel, checked after `flushPromises()`.
  - With a `home` contribution and `DEV=true`, the children of `#home-page` are, in order, `landing` then `dev-panel`.
  - With a `home` contribution and `DEV=false`, the contributed `landing` element renders inside `#home-page`.

## Relationships
The graph lists no neighbors for this file. It imports `SLOTS_KEY` and the `Slots` type from `@/kernel/slots`, and uses them only to provide slot contributions to the mounted component.

## Notes
- The environment is toggled with `vi.stubEnv('DEV', ...)`.
- The panel is loaded asynchronously, so the tests that check for it call `flushPromises()` first. Without it, an absence assertion could pass before the panel had time to appear.
- Contributions are plain component definitions with a `template`, for example `{ template: '<p data-test="landing">landing</p>' }`.
