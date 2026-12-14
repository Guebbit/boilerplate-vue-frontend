---
source: src/infrastructure/http/contract-mismatch-text.ts
source_sha256: 49e10afc1f06eff57dfc4c42853ebd91c3457885902c0f6c46ed948cc4123f6f
context_sha256: 076d234edf1030024c2082f09a44f3e4570a169e87783cdd9e8498f2594c981c
generated_at: 2026-12-14T08:08:18.850239+00:00
model: claude-code:claude-sonnet-5-5
---

# src/infrastructure/http/contract-mismatch-text.ts

## Purpose
Holds the shared wording for contract-mismatch diagnostics (`[contract] … does not match the …`). Three producers write this message: the response validator, the request validator, and the SSE client. The Cypress hook matches it. Defining the phrase in one place means rewording it can't silently break the hook.

## Key elements
- `CONTRACT_MISMATCH_TEXT`: a string constant, `'does not match the'`. It is the text that sits between the subject and the schema it was checked against in a contract diagnostic.

## Relationships
- `src/infrastructure/http/validate.ts`: a producer-side neighbor. It is in the same HTTP infrastructure folder and is one of the places the diagnostic text comes from. The validators and SSE client are named in the file's doc comment, but the comment does not say which of them live in `validate.ts`.
- `scripts/e2e/contract-mismatch.ts`: the Cypress-side consumer. It matches the shared phrase, so it imports this file rather than hardcoding the text.

## Notes
- The file must stay free of imports. The Cypress hook pulls in this file and nothing else from the app, so any import here would drag app code into the e2e bundle.
- Changing the constant changes both what the producers emit and what the hook matches. Because the phrase is defined once, the two stay in sync.
