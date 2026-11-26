/**
 * @module
 * `fetchAntibotChallenge` delegates to the generated `GET /antibot/challenge` call.
 * `human-check.spec.ts` mocks it away, so this is the only place proving the delegation.
 */
import { describe, expect, it, vi } from 'vitest';
import { getAntibotChallenge } from '@api';
import { fetchAntibotChallenge } from '../challenge.ts';

vi.mock('@api', () => ({
    getAntibotChallenge: vi.fn()
}));

describe('fetchAntibotChallenge', () => {
    it('delegates to GET /antibot/challenge', () => {
        vi.mocked(getAntibotChallenge).mockResolvedValue('challenge-response' as never);
        return expect(fetchAntibotChallenge()).resolves.toBe('challenge-response');
    });
});
