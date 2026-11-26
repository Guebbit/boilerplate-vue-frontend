/**
 * @module
 * The held-accounts nav badge (`composables/use-held-accounts-badge.ts`): the total of the held
 * accounts list filtered to the ones flagged for review, read passively for a person who may read
 * purchase holds, and gone on sign-out.
 */
import { beforeEach, describe, expect, it } from 'vitest';
import { http, HttpResponse } from 'msw';
import { createPinia, setActivePinia } from 'pinia';
import { flushPromises } from '@vue/test-utils';
import ordersModule from '../module.ts';
import { queryClient } from '@/infrastructure/query-client.ts';
import { useSessionStore, type SessionViewer } from '@/infrastructure/session.ts';
import { server } from '../../../../tests/support/unit/msw-server.ts';
import { wireModulesIntoCore } from '../../../../tests/support/unit/wire-modules.ts';
import { mountBadge } from '../../../../tests/support/unit/badge-host.ts';
import { asStub } from '../../../../tests/support/stub.ts';
import { signInForTest, signOutForTest } from '../../../../tests/support/unit/fake-session.ts';

wireModulesIntoCore();

/**
 * The queries the list was asked with, and its answer's total.
 */
let asked: { query: URLSearchParams; passive: boolean }[];

let total: number;

beforeEach(() => {
    setActivePinia(createPinia());
    queryClient.clear();
    asked = [];
    total = 3;
    server.use(
        http.get('*/purchase-holds', ({ request }) => {
            asked.push({
                query: new URL(request.url).searchParams,
                passive: request.headers.get('Session-Passive') === 'true'
            });
            return HttpResponse.json({
                items: [],
                meta: { page: 1, pageSize: 1, totalItems: total, totalPages: total }
            });
        })
    );
});

/**
 * Runs the held-accounts nav entry's `badge` accessor as the shell does.
 */
const wireBadge = () => {
    const entry = ordersModule.navigation.find(({ name }) => name === 'HeldAccounts');
    return mountBadge(() => entry?.badge?.());
};

/**
 * Signs a stub staff member in.
 *
 * @param can - the rules they hold
 */
const signIn = (can: [string, string][]) => {
    const session = useSessionStore();
    session.viewer = asStub<SessionViewer>({ id: 'staff-1', email: 's@example.com' });
    signInForTest();
    session.setAbilities({ tenant: can, platform: [] });
};

describe('the held-accounts badge', () => {
    it('wears the flagged accounts of the list total, asked passively for one row', async () => {
        signIn([['read', 'PurchaseHold']]);

        const { result } = await wireBadge();
        await flushPromises();

        expect(result?.value).toBe(total);
        expect(asked).toHaveLength(1);
        expect(asked[0].passive).toBe(true);
        expect(asked[0].query.get('review')).toBe('true');
        expect(asked[0].query.get('pageSize')).toBe('1');
    });

    it('wears nothing, and asks nothing, for a session that may not read purchase holds', async () => {
        signIn([['read', 'Order']]);

        const { result } = await wireBadge();
        await flushPromises();

        expect(result?.value).toBeUndefined();
        expect(asked).toEqual([]);
    });

    it('wears nothing once the person signs out', async () => {
        signIn([['read', 'PurchaseHold']]);
        const { result } = await wireBadge();
        await flushPromises();

        signOutForTest();
        await flushPromises();

        expect(result?.value).toBeUndefined();
    });
});
