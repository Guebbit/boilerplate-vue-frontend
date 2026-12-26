/**
 * @module
 * The two token stores, mocking `orvalMutator` and inspecting the raw requests: the secret never
 * stays in the store, a revoke patches its row and never inserts one, the options are asked again
 * at each call, and the staff search sends both filters.
 */
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { createPinia, setActivePinia } from 'pinia';
import { flushPromises } from '@vue/test-utils';
import { orvalMutator } from '@/infrastructure/http';
import { queryClient } from '@/infrastructure/query-client.ts';
import { usePersonalTokensStore } from '../stores/own.ts';
import { useAllPersonalTokensStore } from '../stores/all.ts';
import { wireModulesIntoCore } from '../../../../tests/support/unit/wire-modules.ts';
import { parseOrvalFixture } from '../../../../tests/support/unit/orval-fixture-schema.ts';
import { aToken, aTokenPage } from './fixtures.ts';

wireModulesIntoCore();

/** What a mint answers: the token's own fields plus the secret, without `status` and `actions`. */
const SECRET = 'pat_a1b2c3d4_thesecret';

const { status: _status, actions: _actions, ...MINTED } = { ...aToken(), secret: SECRET, id: 't2' };

/** What the options read answers. */
const OPTIONS = { permissions: ['read:Account'], maxExpiresAt: '2027-01-01T00:00:00.000Z' };

vi.mock('@/infrastructure/http', () => ({ orvalMutator: vi.fn() }));

/** The answers by request, each checked against the contract. */
const answer = ({ method = '', url = '' }: { method?: string; url?: string }) => {
    const data =
        method === 'DELETE'
            ? undefined
            : url.endsWith('/options')
              ? OPTIONS
              : method === 'POST'
                ? MINTED
                : aTokenPage([aToken()]);
    return Promise.resolve(parseOrvalFixture(method, url, data));
};

/** The requests sent so far. */
const requests = () =>
    vi
        .mocked(orvalMutator)
        .mock.calls.map(([config]) => config as { url: string; method: string; params?: unknown });

/** Every single token the client cache holds, as text. */
const cachedTokens = () =>
    JSON.stringify(queryClient.getQueriesData({ queryKey: ['personal-tokens', 'target'] }));

beforeEach(() => {
    setActivePinia(createPinia());
    vi.clearAllMocks();
    vi.mocked(orvalMutator).mockImplementation(answer);
});

describe('usePersonalTokensStore', () => {
    it('returns the secret to the caller and keeps it out of the store', () => {
        const store = usePersonalTokensStore();

        return store
            .createToken({
                name: 'x',
                permissions: ['read:Account'],
                expiresAt: '2027-01-01T00:00:00.000Z'
            })
            .then((created) => {
                expect(created?.secret).toBe(SECRET);
                expect(cachedTokens()).toContain('"id":"t2"');
                expect(cachedTokens()).not.toContain(SECRET);
            });
    });

    it('patches the listed row on a revoke, and inserts none for an id it does not hold', () => {
        const store = usePersonalTokensStore();
        const { search } = store.watchPersonalTokensSearch();

        return search()
            .then(flushPromises)
            .then(() => store.revokeToken('t1'))
            .then(() => store.revokeToken('not-cached'))
            .then(() => {
                expect(store.pageItemList).toHaveLength(1);
                expect(store.pageItemList[0]).toMatchObject({
                    status: 'revoked',
                    actions: { revoke: false }
                });
                expect(cachedTokens()).not.toContain('not-cached');
            });
    });

    it('asks for the options again at each call', () => {
        const store = usePersonalTokensStore();

        return store
            .loadOptions()
            .then(() => store.loadOptions())
            .then(() => {
                expect(requests().filter((call) => call.url.endsWith('/options'))).toHaveLength(2);
                expect(store.options).toEqual(OPTIONS);
            });
    });
});

describe('useAllPersonalTokensStore', () => {
    it('sends both filters to the staff list', () => {
        const store = useAllPersonalTokensStore();
        store.filters = { credential: 'pat_a1b2c3d4', owner: 'u1' };
        const { search } = store.watchAllPersonalTokensSearch();

        return search()
            .then(flushPromises)
            .then(() => {
                expect(requests().at(-1)).toMatchObject({
                    url: '/personal-tokens',
                    params: { credential: 'pat_a1b2c3d4', owner: 'u1' }
                });
            });
    });

    it('revokes through the staff route', () => {
        return useAllPersonalTokensStore()
            .revokeToken('t9')
            .then(() => {
                expect(requests().at(-1)).toMatchObject({
                    method: 'DELETE',
                    url: '/personal-tokens/t9'
                });
            });
    });
});
