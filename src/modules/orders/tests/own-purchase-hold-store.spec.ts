/**
 * @module
 * The buyer's own hold, read from `GET /account`'s `purchaseHold` member: kept while in force,
 * absent when the answer carries none, and read again when forced.
 */
import { beforeEach, describe, expect, it } from 'vitest';
import { http, HttpResponse } from 'msw';
import { createPinia, setActivePinia } from 'pinia';
import { queryClient } from '@/infrastructure/query-client.ts';
import { server } from '../../../../tests/support/unit/msw-server.ts';
import { wireModulesIntoCore } from '../../../../tests/support/unit/wire-modules.ts';
import { useOwnPurchaseHoldStore } from '../own-purchase-hold-store';

wireModulesIntoCore();

/** The hold the account answer carries. */
const HOLD = {
    until: '2999-01-01T12:00:00.000Z',
    reason: 'staff',
    note: 'Write to us.',
    setAt: '2026-10-19T10:00:00.000Z'
};

/** How many times `GET /account` was asked, and what it answers next. */
let asked: number;

let answer: Record<string, unknown>;

beforeEach(() => {
    setActivePinia(createPinia());
    queryClient.clear();
    asked = 0;
    answer = {};
    server.use(
        http.get('*/account', () => {
            asked += 1;
            return HttpResponse.json({
                id: 'u1',
                email: 'ada@example.com',
                username: 'ada',
                abilities: {
                    tenant: [],
                    platform: [],
                    grantableRoles: [],
                    secondFactorRequired: false,
                    version: 'v'
                },
                activity: { lastActiveAt: '2026-10-19T10:00:00.000Z' },
                ...answer
            });
        })
    );
});

describe('the buyer’s own purchase hold', () => {
    it('keeps the hold the account answer carries', async () => {
        answer = { purchaseHold: HOLD };
        const store = useOwnPurchaseHoldStore();

        await store.load();

        expect(store.hold).toMatchObject({ reason: 'staff', note: 'Write to us.' });
    });

    it('holds nothing when the answer carries no hold', async () => {
        const store = useOwnPurchaseHoldStore();

        await store.load();

        expect(store.hold).toBeUndefined();
    });

    it('reads again when forced, and drops a hold the account no longer carries', async () => {
        answer = { purchaseHold: HOLD };
        const store = useOwnPurchaseHoldStore();
        await store.load();

        answer = {};
        await store.load(true);

        expect(asked).toBe(2);
        expect(store.hold).toBeUndefined();
    });
});
