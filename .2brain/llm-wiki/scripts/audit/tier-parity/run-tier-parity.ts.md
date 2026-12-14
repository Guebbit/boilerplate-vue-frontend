---
source: scripts/audit/tier-parity/run-tier-parity.ts
source_sha256: 714b68983bac382fcbdba0845b42b3828b74a47587d3339a0ee8eecb2eca3aca
context_sha256: bf9618bc8517f4e587292ce6eeac8cf49f8e9bbfcb6adc3abf1bdeae4e42c593
generated_at: 2026-12-14T07:40:37.093109+00:00
model: claude-code:claude-sonnet-5-5
---

# scripts/audit/tier-parity/run-tier-parity.ts

## Purpose
Command-line entry point for the tier-parity check, run via `npm run audit:tier-parity` from the repo root. It prints the differences between neighbouring tiers that `tier-parity.yaml` does not explain. It is a report, not a gate.

## Key elements
- No exports. The script runs one expression at load time: `loadConfig(...)` reads the YAML config, `tierParity(process.cwd(), config)` computes the differences, `formatReport(...)` renders them, and `console.log` prints the result.
- Shebang `#!/usr/bin/env tsx`, so it can be executed directly with tsx.

## Relationships
- Imports `formatReport`, `loadConfig` and `tierParity` from `./tier-parity` (`scripts/audit/tier-parity/tier-parity.ts`). That file holds all the logic. This one only wires the three calls together.
- The config path passed to `loadConfig` is built by this file, not by `tier-parity.ts`.

## Notes
- It exits 0 whatever differences it finds. Only git's own error stops it, for example when a tier's branch is missing locally.
- Paths use the working directory rather than `__dirname` or `import.meta`. The file is byte-identical in a CommonJS repo and an ESM repo, and each of those two only exists in one module system. The script therefore has to be run from the repo root.
