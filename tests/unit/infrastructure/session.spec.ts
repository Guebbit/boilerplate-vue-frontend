/**
 * The core session store — `src/infrastructure/session.ts`: who is signed in, and what they may do.
 * What PROVES a session is the registered credential's business (`account`'s own specs), so this file
 * uses the test credential: `isAuth` is "a held session AND a viewer", whichever module holds it.
 */
import { beforeEach, describe, expect, it } from 'vitest';
import { createPinia, setActivePinia } from 'pinia';
import { registerSessionCredential, useSessionStore } from '@/infrastructure/session.ts';
import { signInForTest } from '../../support/unit/fake-session.ts';

/** A visitor the shell may know about. */
const VIEWER = { id: 'u1', email: 'a@b.c', role: 'customer' };

/** Packed rules: the customer may read translations. */
const RULES = { tenant: [['read', 'Translation']], platform: [] };

beforeEach(() => {
    setActivePinia(createPinia());
});

describe('with no session credential registered', () => {
    it('is a guest everywhere: a viewer alone is not a signed-in visitor, and may do nothing', () => {
        const session = useSessionStore();

        session.setViewer(VIEWER, RULES);

        expect(session.hasSession).toBe(false);
        expect(session.isAuth).toBe(false);
        expect(session.can('read', 'Translation')).toBe(false);
    });
});

describe('with a credential that holds a session', () => {
    it('is signed in once a viewer is known, and answers from the rules the server published', () => {
        signInForTest();
        const session = useSessionStore();
        expect(session.isAuth).toBe(false);

        session.setViewer(VIEWER, RULES);

        expect(session.isAuth).toBe(true);
        expect(session.can('read', 'Translation')).toBe(true);
        expect(session.can('update', 'Translation')).toBe(false);
    });

    it('follows a credential registered later: `hasSession` flips without a new store', () => {
        const session = useSessionStore();
        session.setViewer(VIEWER, RULES);
        expect(session.hasSession).toBe(false);

        signInForTest();
        expect(session.hasSession).toBe(true);

        registerSessionCredential(undefined);
        expect(session.hasSession).toBe(false);
    });

    it('forgets the viewer and its rules together', () => {
        signInForTest();
        const session = useSessionStore();
        session.setViewer(VIEWER, RULES);

        session.setViewer();

        expect(session.viewer).toBeUndefined();
        expect(session.can('read', 'Translation')).toBe(false);
    });

    it('bumps the two signals the shell watches', () => {
        const session = useSessionStore();

        session.signalExpired();
        session.signalAbilitiesChanged();

        expect(session.expiredSignal).toBe(1);
        expect(session.abilitiesSignal).toBe(1);
    });
});
