---
source: tests/unit/app/home-page.spec.ts
source_sha256: be1abe0bc34944915e3251956824c9b9f6bcb7c45425a3b20c892f9e528e670a
context_sha256: 1db6f1e92515af6467e76d17917651897685b578d8c480dda6db78731674b2a0
generated_at: 2026-12-24T23:26:30.800473+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/app/home-page.spec.ts

## Purpose
Vitest unit spec for `Home.vue` (`src/app/views/Home.vue`), which is an empty shell. It renders whatever modules contribute to the `home` slot and, in development only, the development panel after those contributions. The spec checks the `#home-page` root, the slot rendering, and the dev-only panel.

## Key elements
- `vi.mock('@/app/dev/DevelopmentPanel.vue', ...)`: replaces the real panel with a stub `<section data-test="dev-panel">`. The panel's own behavior is tested in `tests/unit/app/development-panel.spec.ts`.
- `mountHome(slots = {})`: mounts `Home` and provides `slots` under `SLOTS_KEY` (typed as `Slots`) through `global.provide`.
- `afterEach`: calls `vi.unstubAllEnvs()` to reset the `DEV` stubs.
- Tests in `describe('Home')`:
  - **No contributions, `DEV` false:** `#home-page` exists with empty text, and no `dev-panel` appears, even after `flushPromises()`.
  - **Contribution plus `DEV` true:** the children of `#home-page` are, in order, `landing` and then `dev-panel`.
  - **`home` contribution, `DEV` false:** the contributed `<p data-test="landing">` renders inside `#home-page`.

## Relationships
The dependency graph lists no neighbors for this file. It imports `SLOTS_KEY` and the `Slots` type from `@/kernel/slots` to inject slot contributions. It also imports the component under test and mocks the development panel, but both are outside the graph neighbors.

## Notes
- The dev panel loads asynchronously. Tests that assert on it, or on its absence, call `flushPromises()` first. The test that only checks contributed content does not.
- `import.meta.env.DEV` is controlled with `vi.stubEnv('DEV', ...)`.
- Contributions are inline component definitions (`{ template: '...' }`) in the `home` slot array.
