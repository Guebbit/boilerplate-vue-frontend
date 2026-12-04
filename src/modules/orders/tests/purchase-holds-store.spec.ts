/**
 * @module
 * The held-accounts list's store: the page it asks for, the two filters it sends, and the two
 * writes that reload the page and the nav badge's count.
 */
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { nextTick } from 'vue';
import { createPinia, setActivePinia } from 'pinia';
import { liftPurchaseHold, listPurchaseHolds, placePurchaseHold } from '@api';
import type { HeldAccount, HeldAccountsResponse } from '@types';
import { wireModulesIntoCore } from '../../../../tests/support/unit/wire-modules.ts';
import { usePurchaseHoldsStore } from '../purchase-holds-store';
import { useSessionStore, type SessionViewer } from '@/infrastructure/session.ts';
import { asStub } from '../../../../tests/support/stub.ts';

wireModulesIntoCore();

vi.mock('@api', async (importOriginal) => ({
    ...(await importOriginal<typeof import('@api')>()),
    listPurchaseHolds: vi.fn(),
    placePurchaseHold: vi.fn(),
    liftPurchaseHold: vi.fn()
}));

/** One held account. */
const ACCOUNT: HeldAccount = { userId: 'u1', email: 'ada@example.com', username: 'ada' };

/**
 * What the list answers.
 *
 * @param totalPages - the pager's length
 */
const answer = (totalPages = 1): HeldAccountsResponse => ({
    items: [ACCOUNT],
    meta: { page: 1, pageSize: 10, totalItems: 1, totalPages }
});

beforeEach(() => {
    setActivePinia(createPinia());
    vi.mocked(listPurchaseHolds).mockReset().mockResolvedValue(answer());
    vi.mocked(placePurchaseHold).mockReset().mockResolvedValue(ACCOUNT);
    vi.mocked(liftPurchaseHold).mockReset().mockResolvedValue(ACCOUNT);
});

describe('the held-accounts store', () => {
    it('reads the page with the filters it holds and keeps the rows and the pager', async () => {
        vi.mocked(listPurchaseHolds).mockResolvedValue(answer(3));
        const store = usePurchaseHoldsStore();
        store.filters.review = true;
        store.pageCurrent = 2;

        await store.load();

        expect(listPurchaseHolds).toHaveBeenCalledWith({ page: 2, pageSize: 10, review: true });
        expect(store.items).toEqual([ACCOUNT]);
        expect(store.pageTotal).toBe(3);
        expect(store.loading).toBe(false);
    });

    it('places a hold on the account named, then reads the page again', async () => {
        const store = usePurchaseHoldsStore();

        await store.placeHold('u1', { until: '2999-01-01T23:59:59.999Z', note: 'Write to us.' });

        expect(placePurchaseHold).toHaveBeenCalledWith('u1', {
            until: '2999-01-01T23:59:59.999Z',
            note: 'Write to us.'
        });
        expect(listPurchaseHolds).toHaveBeenCalledTimes(2);
    });

    it('lifts the hold on the account named, then reads the page again', async () => {
        const store = usePurchaseHoldsStore();

        await store.liftHold('u1');

        expect(liftPurchaseHold).toHaveBeenCalledWith('u1');
        // The page, and the badge's own count of what is still flagged.
        expect(listPurchaseHolds).toHaveBeenCalledTimes(2);
    });

    it('rejects a failed write and leaves the rows it had', async () => {
        const store = usePurchaseHoldsStore();
        await store.load();
        vi.mocked(liftPurchaseHold).mockRejectedValue(new Error('refused'));

        await expect(store.liftHold('u1')).rejects.toThrow('refused');

        expect(store.items).toEqual([ACCOUNT]);
    });
});

/** A signed-in person, by id. */
const person = (id: string) => asStub<SessionViewer>({ id, email: `${id}@x.y` });

describe('the held accounts of the person who left', () => {
    it("forgets the previous person's rows but not the filter or the page the list watches", async () => {
        const store = usePurchaseHoldsStore();
        useSessionStore().setViewer(person('a'));
        store.filters.review = true;
        store.pageCurrent = 2;
        await store.load();

        useSessionStore().setViewer(asStub<SessionViewer>({ id: 'a', email: 'new@x.y' }));
        await nextTick();
        expect(store.items).toEqual([ACCOUNT]);

        useSessionStore().setViewer(person('b'));
        await nextTick();

        expect(store.items).toEqual([]);
        expect(store.filters).toEqual({ review: true });
        expect(store.pageCurrent).toBe(2);
    });
});
