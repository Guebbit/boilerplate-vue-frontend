/**
 * @module
 * `fetchAntibotChallenge` against the network edge: `human-check.spec.ts` mocks it away, so this
 * is the one place proving the widget's call reaches `GET /antibot/challenge`.
 */
import { describe, expect, it } from 'vitest';
import { http, HttpResponse } from 'msw';
import { server } from '../../../../tests/support/unit/msw-server';
import { fetchAntibotChallenge } from '../challenge.ts';

describe('fetchAntibotChallenge', () => {
    it('fetches the challenge from GET /antibot/challenge', () => {
        const challenge = {
            parameters: {
                algorithm: 'PBKDF2/SHA-256',
                nonce: 'nonce',
                salt: 'salt',
                cost: 1,
                keyLength: 32,
                keyPrefix: 'prefix'
            },
            signature: 'signature'
        };
        server.use(http.get('*/antibot/challenge', () => HttpResponse.json(challenge)));

        return expect(fetchAntibotChallenge()).resolves.toEqual(challenge);
    });
});
