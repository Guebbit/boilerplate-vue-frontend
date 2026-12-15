---
source: scripts/audit/design-manual/scripts/capture.ts
generated_at: 2026-12-14T09:27:17.799791+00:00
model: claude-code:claude-sonnet-5-5
---

# scripts/audit/design-manual/scripts/capture.ts

## Purpose
CLI entry point (`npm run audit:design:capture -- [scope]`) that photographs the app for the design review. It resolves a scope into e2e spec paths, runs those accessibility sweeps in capture mode through `npm run test:e2e:serial`, and merges the rows each spec wrote into a single manifest file (`manifest.json`) in `CAPTURE_DIR`.

## Key elements
- `CHROME_SOURCES` – list of shared-chrome files (layout, navigation, consent banner, Vuetify setup, `main.css`). It is recorded in the manifest header as `chromeSources`.
- `git(...)` – runs git and returns trimmed output. Used for `rev-parse HEAD`.
- `sweptModules()` – lists `src/modules/*` directories that contain an `a11y.cy.ts` spec under `tests/e2e/`.
- `changedFiles()` – parses `git status --porcelain` into paths, dropping the 3-character status prefix. It deliberately avoids `git()` because trimming would eat the first line's leading space.
- `runCapture(specs)` – spawns `npm run test:e2e:serial` with inherited stdio. It sets `E2E_SPEC` (comma-joined specs), `E2E_DESIGN_CAPTURE=true` and `ELECTRON_EXTRA_LAUNCH_ARGS=--hide-scrollbars`. It rejects on a non-zero exit code or a spawn error.
- `readParts()` – reads every `*.jsonl` in `CAPTURE_DIR/parts`, one `DesignShot[]` per spec file.
- `viewportsOf(shots)` – builds the manifest's `viewports` map (width, height, touch) from the viewport names the shots used.
- Top-level script body:
  - Reads the scope from `process.argv[2]`.
  - Calls `scopeToSpecs`.
  - Wipes and recreates `CAPTURE_DIR`.
  - Builds the header (version 1, git HEAD, dirty files, timestamp, scope, chrome sources).
  - Runs the capture, merges the parts, writes the manifest file, and prints the shot and tile counts.
  - On failure, writes to stderr and exits with code 1.

## Relationships
- `capture-scope.ts` – supplies `scopeToSpecs`, which takes the scope, the swept modules, `existsSync` and the changed files (only for `--diff`). It returns `specs` and a `widened` flag. When `widened` is set, the script prints that shared chrome changed, so every screen is captured.
- `manifest.ts` – supplies `CAPTURE_DIR`, `mergeManifests`, and the `DesignCaptureManifest` and `DesignShot` types. These define the per-spec parts and the merged manifest that is written.
- `scripts/e2e/viewports.ts` – supplies `VIEWPORTS` and `ViewportName`, used to look up each viewport's width, height and touch flag for the manifest.

## Notes
- A capture is a live e2e run. It takes the e2e lock (`flock /tmp/claude-e2e.lock`) and must not run alongside Stryker. The script itself does not take the lock, so the header comment treats the lock as a convention.
- Each run deletes `CAPTURE_DIR` entirely before starting, so the manifest describes only the current scope.
- `--hide-scrollbars` makes scrolling pages lay out at the full viewport width, matching the visual suite.
- Each part file gets the same header and its own viewports. `mergeManifests` then combines them.
