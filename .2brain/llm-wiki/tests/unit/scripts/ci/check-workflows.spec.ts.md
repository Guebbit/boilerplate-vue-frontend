---
source: tests/unit/scripts/ci/check-workflows.spec.ts
source_sha256: 9cdae5d2cd1d843cf9a30569a0671fd984d6d378c0a22916aed020046ac914ff
context_sha256: 1db6f1e92515af6467e76d17917651897685b578d8c480dda6db78731674b2a0
generated_at: 2026-12-24T04:27:46.337027+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/scripts/ci/check-workflows.spec.ts

## Purpose
Vitest spec for the Dependabot rule in `scripts/ci/check-workflows.mts`. It runs the script as a subprocess, the way `check:workflows` does, against a temporary scratch `.github` folder. It checks that a grouped Dependabot entry is rejected when it sets `commit-message`.

## Key elements
- `REPO_ROOT`: the repo root, resolved four levels up from `__dirname`. The script under test and the repo's own `tsx` live there.
- `MISPLACED`: the expected stderr text, ``the docker entry sets `commit-message` ``.
- `COMMIT_MESSAGE`: an indented `commit-message:` block with `prefix: build`.
- `dependabot(extra)`: builds a `dependabot.yml` with version 2 and two entries.
  - The `npm` entry always has `COMMIT_MESSAGE`.
  - The `docker` entry has `multi-ecosystem-group: infrastructure` plus whatever `extra` is passed.
- `write(file, content)`: creates parent directories and writes a file inside the scratch `.github` folder.
- `run()`: uses `spawnSync` to run the repo's `tsx` on `scripts/ci/check-workflows.mts <scratch-dir>`, with output returned as UTF-8.
- `beforeEach` / `afterEach`: create a temp dir with `mkdtempSync` and seed it with a minimal valid composite action (`actions/noop/action.yml`) and workflow (`workflows/noop.yml`). The dir is removed after each test.
- Tests:
  - Grouped entry with `commit-message`: stderr contains `MISPLACED` and the exit status is `1`.
  - Only the ungrouped entry sets it: stderr is empty and the exit status is `0`.

## Relationships
It has no graph neighbors and imports nothing from the repo. It runs the script under test as a child process through the repo's `tsx` executable.

## Notes
- The file uses `@vitest-environment node` because it needs `node:child_process` and `node:fs`.
- The noop action and workflow keep the script's other checks quiet, so the Dependabot rule is the only variable.
- The tests rely on `tsx` being installed in the repo, so dependencies must be installed.
