---
source: scripts/audit/tier-parity/run-tier-parity.ts
generated_at: 2026-12-19T05:59:59.535149+00:00
model: claude-code:claude-sonnet-5-5
---

# scripts/audit/tier-parity/run-tier-parity.ts

## Purpose
Command-line entry point for the tier-parity check, run with `npm run audit:tier-parity` from the repo root. It prints the differences between neighbouring tiers that the tier-parity config does not explain. It is a report, not a gate.

## Key elements
- **Top-level script (no exports):** It loads the config with `loadConfig`, passes the result and `process.cwd()` to `tierParity`, then passes that result to `formatReport` and writes it with `console.log`.
- **Config path:** `scripts/audit/tier-parity/tier-parity.yaml`, joined onto `process.cwd()`. It is passed to `loadConfig` and is not read directly by this file.

## Relationships
- Imports `formatReport`, `loadConfig` and `tierParity` from `./tier-parity` (`scripts/audit/tier-parity/tier-parity.ts`). That module holds all of the logic. This file only wires the three calls together.

## Notes
- The script exits 0 whatever differences it finds. Only git's own error stops it, for example when a tier's branch is missing locally.
- The config path is `process.cwd()`-relative on purpose. The file is byte-identical in a CommonJS repo and an ESM repo, and `__dirname` and `import.meta` each exist in only one of them. Run it from the repo root.
- The shebang is `#!/usr/bin/env tsx`.
