/**
 * @module
 * The words every `[contract] … does not match the …` diagnostic shares. Three producers write
 * it (the response and request validators, the SSE client), so a rewording lives here once.
 *
 * Kept free of imports.
 */

/** What a contract diagnostic says between the subject and the schema it was checked against. */
export const CONTRACT_MISMATCH_TEXT = 'does not match the';
