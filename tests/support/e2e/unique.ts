/**
 * Names no other run can have used: specs share one backend, and a shared one keeps what a run made.
 */

/**
 * A part for a name, unique to this call: the time and a random number, digits and one dash only (at
 * most 24 characters). Digits never spell a word: a webhook test sink answers 503 to a path that
 * holds "dead". The random number is `crypto`'s, since CodeQL reads `Math.random` as a secret made
 * badly wherever the name ends up near a sign-in.
 *
 * @see https://developer.mozilla.org/docs/Web/API/Crypto/getRandomValues
 */
export const unique = (): string =>
    `${Date.now()}-${crypto.getRandomValues(new Uint32Array(1)).join('')}`;
