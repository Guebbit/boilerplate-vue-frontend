/**
 * @module
 * The cases every write that sends an `Idempotency-Key` through `sendKeyed` must pass, run
 * against a store spec's own mocked `orvalMutator`: the same key after a lost connection or the
 * API's "first attempt still running" 409, a fresh one after a success or any answer.
 */
import { expect, it, vi } from 'vitest';
import { orvalMutator } from '@/infrastructure/http';
import { IDEMPOTENCY_KEY_HEADER } from '@/infrastructure/http/idempotency.ts';

/** No answer arrived: the first attempt may still be running. */
const TRANSPORT_FAILURE = { status: 0 };

/** The API's own "the first attempt is still running" refusal. */
const IN_FLIGHT = { status: 409, errors: [{ code: 'IDEMPOTENCY_IN_FLIGHT' }] };

/** A refusal and a server fault: answers the API stores and replays for the same key. */
const ANSWERS = [
    ['a 422', { status: 422 }],
    ['a 500', { status: 500 }]
] as const;

/**
 * Sends once and reads the key that attempt carried: the first request made during it that holds
 * the header, so a re-read after the write cannot be mistaken for it.
 *
 * @param send - The write under test, as the caller makes it.
 * @param fail - What the transport rejects the attempt with, or nothing for a success.
 * @returns The key sent, and what the attempt settled with (the rejected value, when it failed).
 */
const attempt = (send: () => Promise<unknown>, fail?: unknown) => {
    const before = vi.mocked(orvalMutator).mock.calls.length;
    if (fail !== undefined) vi.mocked(orvalMutator).mockRejectedValueOnce(fail);
    return send().then(
        () => ({ key: keyAfter(before), failure: undefined }),
        (error: unknown) => ({ key: keyAfter(before), failure: error })
    );
};

/**
 * The `Idempotency-Key` of the first request made after `before` calls.
 *
 * @param before - How many requests the transport had seen.
 */
const keyAfter = (before: number): string | undefined =>
    vi
        .mocked(orvalMutator)
        .mock.calls.slice(before)
        .map(
            ([, options]) =>
                (options as { headers?: Record<string, string> } | undefined)?.headers?.[
                    IDEMPOTENCY_KEY_HEADER
                ]
        )
        .find((key) => key !== undefined);

/**
 * Registers the five cases of a keyed write. Call it inside the `describe` of the action; the
 * spec's `orvalMutator` mock must answer the write with a valid body after the rejection.
 *
 * @param send - The write under test. It must be repeatable with the same arguments.
 */
export const keyedWriteCases = (send: () => Promise<unknown>): void => {
    it.each([
        ['a lost connection', TRANSPORT_FAILURE],
        ['IDEMPOTENCY_IN_FLIGHT', IN_FLIGHT]
    ])('resends the same key after %s, and rejects with that very failure', (_name, failure) =>
        attempt(send, failure).then((first) => {
            expect(first.failure).toBe(failure);
            expect(first.key).toEqual(expect.any(String));
            return attempt(send).then((second) => expect(second.key).toBe(first.key));
        })
    );

    it('sends a fresh key after a success', () =>
        attempt(send).then((first) =>
            attempt(send).then((second) => {
                expect(first.key).toEqual(expect.any(String));
                expect(second.key).toEqual(expect.any(String));
                expect(second.key).not.toBe(first.key);
            })
        ));

    it.each(ANSWERS)(
        'sends a fresh key after %s, and rejects with that very failure',
        (_name, failure) =>
            attempt(send, failure).then((first) => {
                expect(first.failure).toBe(failure);
                expect(first.key).toEqual(expect.any(String));
                return attempt(send).then((second) => {
                    expect(second.key).toEqual(expect.any(String));
                    expect(second.key).not.toBe(first.key);
                });
            })
    );
};
