/**
 * @module
 * The cart badge's session watch (`module.ts`): the header seeds the cart (merging a guest cart, or reading the summary) when a session
 * appears, and a checkout draft must die with the session that typed it — but not with a reload,
 * which starts signed out and is restored a moment later.
 */
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { createPinia, setActivePinia } from 'pinia';
import { effectScope, nextTick } from 'vue';

import cartModule from '../module.ts';
import { useCartStore } from '../store.ts';
import { readCheckoutDraft, writeCheckoutDraft } from '../composables/use-checkout-draft.ts';
import { useSessionStore, type SessionViewer } from '@/infrastructure/session.ts';
import { asStub } from '../../../../tests/support/stub.ts';
import { signInForTest, signOutForTest } from '../../../../tests/support/unit/fake-session.ts';

/**
 * Runs the cart navigation entry's `badge` setup, as the shell does, inside a scope of its own.
 */
const wireBadge = () => {
    const entry = cartModule.navigation?.[0];
    effectScope().run(() => entry?.badge?.());
};

/**
 * Signs a stub visitor in on the session store.
 */
const signIn = () => {
    const session = useSessionStore();
    session.viewer = asStub<SessionViewer>({ id: 'u1', email: 'u1@example.com' });
    signInForTest();
};

beforeEach(() => {
    sessionStorage.clear();
    setActivePinia(createPinia());
    vi.spyOn(useCartStore(), 'seedAfterSignIn').mockResolvedValue(undefined);
});

describe('the cart badge watching the session', () => {
    it('drops the checkout draft when the signed-in visitor logs out', () => {
        signIn();
        wireBadge();
        writeCheckoutDraft('u1', { notes: 'Ring twice' });

        signOutForTest();

        return nextTick().then(() => {
            expect(readCheckoutDraft('u1')).toEqual({ notes: '' });
        });
    });

    it('keeps the draft through a reload, which starts signed out and is restored a moment later', () => {
        writeCheckoutDraft('u1', { notes: 'Ring twice' });
        wireBadge();

        signIn();

        return nextTick().then(() => {
            expect(readCheckoutDraft('u1')).toEqual({ notes: 'Ring twice' });
        });
    });
});

describe('the cart badge seeding itself for a signed-in session', () => {
    it('seeds for a signed-in session', () => {
        const seed = vi.spyOn(useCartStore(), 'seedAfterSignIn').mockResolvedValue(undefined);
        signIn();
        wireBadge();

        return nextTick().then(() => {
            expect(seed).toHaveBeenCalledTimes(1);
        });
    });
});
