/**
 * `parseOrvalFixture` in `tests/support/unit/orval-fixture-schema.ts`: the check every canned
 * `orvalMutator` answer goes through.
 *
 * Pinned on `GET /` (the health probe, `{ status: 'ok' }`), a route no module owns, so a
 * failure is the helper's and not a module's.
 */
import { afterEach, describe, expect, it, vi } from 'vitest';
import { ZodError } from 'zod';
import { parseOrvalFixture } from '../../support/unit/orval-fixture-schema.ts';

afterEach(() => {
    vi.restoreAllMocks();
});

describe('parseOrvalFixture', () => {
    it('hands back the very fixture it was given when it matches the route’s schema', () => {
        const fixture = { status: 'ok' };

        expect(parseOrvalFixture('get', '/', fixture)).toBe(fixture);
    });

    it('throws the ZodError, and records it as a soft failure, for a fixture the contract refuses', () => {
        const record = { toBe: vi.fn() };
        const soft = vi.spyOn(expect, 'soft').mockReturnValue(record as never);

        expect(() => parseOrvalFixture('GET', '/', { status: 'down' })).toThrow(ZodError);
        expect(soft).toHaveBeenCalledWith(
            false,
            expect.stringContaining('GET / fixture does not match the contract:')
        );
        expect(record.toBe).toHaveBeenCalledWith(true);
    });

    it('throws for a route the contract does not have, naming the method and URL', () => {
        expect(() => parseOrvalFixture('GET', '/no-such-route', {})).toThrow(
            'parseOrvalFixture: no route in ROUTES for GET /no-such-route'
        );
    });
});
