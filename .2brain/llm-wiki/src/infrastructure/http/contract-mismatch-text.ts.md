---
source: src/infrastructure/http/contract-mismatch-text.ts
source_sha256: 49e10afc1f06eff57dfc4c42853ebd91c3457885902c0f6c46ed948cc4123f6f
context_sha256: 076d234edf1030024c2082f09a44f3e4570a169e87783cdd9e8498f2594c981c
generated_at: 2026-12-14T09:56:17.137625+00:00
model: claude-code:claude-sonnet-5-5
---

# src/infrastructure/http/contract-mismatch-text.ts

## Purpose
Holds the shared wording for contract-mismatch diagnostics (`[contract] … does not match the …`). Several producers emit this text and a Cypress hook matches it. Keeping the phrase in one place means a rewording can't silently break the hook.

## Key elements
- `CONTRACT_MISMATCH_TEXT` — the string constant `'does not match the'`. It is the text that sits between the subject and the schema it was checked against in a contract diagnostic.

## Relationships
- `src/infrastructure/http/validate.ts` — the module doc says the response and request validators (and the SSE client) produce this diagnostic. `validate.ts` is the listed neighbor on the producer side.
- `scripts/e2e/contract-mismatch.ts` — the Cypress hook that matches the diagnostic text. It imports this file so it stays in sync with the producers.

## Notes
- The file has no imports on purpose. The Cypress hook pulls in this file and nothing else from the app, so adding imports here would drag app code into the e2e script.
- Changing the constant changes both what is emitted and what the hook looks for.
