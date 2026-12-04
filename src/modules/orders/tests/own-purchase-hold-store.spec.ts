/**
 * @module
 * The buyer's own hold, read from `GET /account`'s `purchaseHold` member: kept while in force,
 * absent when the answer carries none, and read again when forced.
 */
import { beforeEach, describe, expect, it } from 'vitest';
import { nextTick } from 'vue';
import { flushPromises } from '@vue/test-utils';
import { http, HttpResponse } from 'msw';
import { createPinia, setActivePinia } from 'pinia';
import { queryClient } from '@/infrastructure/query-client.ts';
import { useSessionStore, type SessionViewer } from '@/infrastructure/session.ts';
import { asStub } from '../../../../tests/support/stub.ts';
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

/** When set, the next `GET /account` is answered only once this settles. */
let gate: Promise<unknown> | undefined;

beforeEach(() => {
    setActivePinia(createPinia());
    queryClient.clear();
    asked = 0;
    answer = {};
    gate = undefined;
    server.use(
        http.get('*/account', async () => {
            asked += 1;
            await gate;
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

/** A signed-in person, by id. */
const person = (id: string) => asStub<SessionViewer>({ id, email: `${id}@x.y` });

describe('the hold of the person who left', () => {
    it("forgets the previous person's hold when they leave, and keeps it on a refresh", async () => {
        answer = { purchaseHold: HOLD };
        const store = useOwnPurchaseHoldStore();
        useSessionStore().setViewer(person('a'));
        await store.load();

        useSessionStore().setViewer(asStub<SessionViewer>({ id: 'a', email: 'new@x.y' }));
        await nextTick();
        expect(store.hold).toBeDefined();

        useSessionStore().setViewer(person('b'));
        await nextTick();
        expect(store.hold).toBeUndefined();
    });

    it('never keeps a read that was still on the wire when the person left', async () => {
        answer = { purchaseHold: HOLD };
        const release = Promise.withResolvers<undefined>();
        gate = release.promise;
        const store = useOwnPurchaseHoldStore();
        useSessionStore().setViewer(person('a'));
        const read = store.load();
        await flushPromises();

        useSessionStore().setViewer(person('b'));
        await nextTick();
        release.resolve(undefined);
        await read;

        expect(store.hold).toBeUndefined();
    });
});
