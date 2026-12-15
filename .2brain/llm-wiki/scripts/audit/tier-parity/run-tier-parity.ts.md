---
source: scripts/audit/tier-parity/run-tier-parity.ts
generated_at: 2026-12-14T09:28:39.493376+00:00
model: claude-code:claude-sonnet-5-5
---

# scripts/audit/tier-parity/run-tier-parity.ts

## Purpose
Command-line entry point for the tier-parity check, run via `npm run audit:tier-parity` from the repo root. It prints the differences between neighbouring tiers that the tier-parity config does not explain. It is a report only, so it exits 0 whatever it finds.

## Key elements
- **Top-level script (no exports):** a single `console.log` call that chains three functions:
  1. `loadConfig` reads the config file at `scripts/audit/tier-parity/tier-parity.yaml`, resolved from `process.cwd()`.
  2. `tierParity(process.cwd(), config)` computes the differences.
  3. `formatReport` turns the result into the text that is printed.

## Relationships
- Imports `formatReport`, `loadConfig` and `tierParity` from `./tier-parity` (`scripts/audit/tier-parity/tier-parity.ts`). That module holds all of the logic. This file only wires the pieces together and prints the output.

## Notes
- The config path is `process.cwd()`-relative, not `__dirname`- or `import.meta`-based. The file is meant to be byte-identical in a CommonJS repo and an ESM repo, and `__dirname` and `import.meta` each exist in only one of them. Run it from the repo root.
- Findings do not change the exit code. Git's own error, such as a tier's branch missing in the local repo, stops it.
- It has a `#!/usr/bin/env tsx` shebang, so it runs under `tsx`.
