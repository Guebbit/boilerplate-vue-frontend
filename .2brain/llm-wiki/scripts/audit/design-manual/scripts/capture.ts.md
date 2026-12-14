---
source: scripts/audit/design-manual/scripts/capture.ts
source_sha256: 17b00e29e05478a1d8d0cc94ba33453fcaf335cbb7213c9f8075a3674d71f303
context_sha256: 7458971718feb26f7cf23803c8ed85c6f6b67cd871f45864349600d91dea75d8
generated_at: 2026-12-14T07:39:27.084119+00:00
model: claude-code:claude-sonnet-5-5
---

# scripts/audit/design-manual/scripts/capture.ts

## Purpose
Executable script (`tsx`) behind `npm run audit:design:capture -- [scope]`. It photographs the app for the design review by running the module accessibility sweeps in capture mode through `npm run test:e2e:serial`, then merging the rows each spec wrote into a single `manifest.json` in `CAPTURE_DIR`. The scope can be empty (everything), `shell`, a module, a path, or `--diff`.

## Key elements
- `CHROME_SOURCES` – the shared-chrome files (layout, navigation, consent banner, Vuetify index, `main.css`). A change to one makes every capture stale. The list is recorded in the manifest header.
- `git(...)` – runs git and returns trimmed output. Used for `rev-parse HEAD`.
- `sweptModules()` – lists the `src/modules/*` directories that have `tests/e2e/specs/a11y.cy.ts`.
- `changedFiles()` – parses `git status --porcelain` into file paths (`line.slice(3)`).
- `runCapture(specs)` – spawns `npm run test:e2e:serial` with inherited stdio and these env vars:
  - `E2E_SPEC` (the specs, comma-joined).
  - `E2E_DESIGN_CAPTURE=true`.
  - `ELECTRON_EXTRA_LAUNCH_ARGS=--hide-scrollbars`.

  It rejects on a spawn error or a non-zero exit code.
- `readParts()` – reads `CAPTURE_DIR/parts/*.jsonl` and returns one `DesignShot[]` per part file (one JSON row per line).
- `viewportsOf(shots)` – builds the manifest's `viewports` map (width, height, touch) for the viewport names the shots used, looked up in `VIEWPORTS`.
- Top-level flow:
  1. Reads the scope from `process.argv[2]`.
  2. Resolves specs with `scopeToSpecs`.
  3. Prints a notice if the scope was `widened`.
  4. Wipes and recreates `CAPTURE_DIR`.
  5. Builds the header (version 1, `gitHead`, `dirty`, `capturedAt`, `scope`, `chromeSources`).
  6. Runs the capture.
  7. Merges the per-part manifests with `mergeManifests`.
  8. Writes `manifest.json`.
  9. Prints shot and tile counts.

  Any failure prints to stderr and exits with code 1.

## Relationships
- `capture-scope.ts` – supplies `scopeToSpecs`, which turns the scope, the swept modules, `existsSync`, and the changed files (only for `--diff`) into `{ specs, widened }`.
- `manifest.ts` – supplies `CAPTURE_DIR`, `mergeManifests`, and the `DesignCaptureManifest` and `DesignShot` types. The script writes the final merged manifest in this shape.
- `scripts/e2e/viewports.ts` – supplies `VIEWPORTS` and the `ViewportName` type, used to record the size and touch flag of each viewport.

## Notes
- A capture is a live e2e. It takes the e2e lock (`flock /tmp/claude-e2e.lock`) like any other run and never runs beside Stryker.
- Each run replaces the previous one entirely, because `CAPTURE_DIR` is removed first. The manifest's `scope` says what it covers.
- `changedFiles()` calls `execFileSync` directly rather than `git()`, because trimming would drop the leading space of the first status line.
- `--hide-scrollbars` makes scrolling pages lay out at full viewport width, as on a phone. It is the same switch the visual suite uses.
- The script runs on import. It has no exports and does its work at top level.
