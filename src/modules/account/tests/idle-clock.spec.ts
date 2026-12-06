/**
 * The staff idle clock on the credential store: read from the server's own answer, moved on by this
 * tab's requests, and cleared with the session. Only the transport is mocked.
 */
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { createPinia, setActivePinia } from 'pinia';
import type { SessionActivity } from '@types';
import { useCredentialStore } from '../stores/credential.ts';
import { useSessionStore } from '@/infrastructure/session.ts';
import { orvalMutator } from '@/infrastructure/http';
import { parseOrvalFixture } from '../../../../tests/support/unit/orval-fixture-schema.ts';

/** What `POST /account/sessions/current/touch` answers in the case at hand. */
let touchAnswer: unknown;

vi.mock('@/infrastructure/http', () => ({
    orvalMutator: vi.fn((config: { url: string; method: string }) =>
        Promise.resolve(
            parseOrvalFixture(
                config.method,
                config.url,
                config.url === '/account/sessions/current/touch' ? touchAnswer : undefined
            )
        )
    )
}));

beforeEach(() => {
    setActivePinia(createPinia());
    vi.mocked(orvalMutator).mockClear();
});

/** A staff answer: 30 minutes of idle time, 20 of them left, 2 hours before the cap. */
const STAFF_ACTIVITY: SessionActivity = {
    lastActiveAt: '2026-10-14T10:00:00.000Z',
    idleTimeoutSeconds: 1800,
    idleRemainingSeconds: 1200,
    lifetimeRemainingSeconds: 7200
};

/** The browser's own "now" in the cases: three hours AHEAD of the server's timestamp above. */
const BROWSER_NOW = Date.parse('2026-10-14T13:00:00.000Z');

beforeEach(() => {
    vi.useFakeTimers();
    vi.setSystemTime(BROWSER_NOW);
});

afterEach(() => {
    vi.useRealTimers();
});

describe('the idle clock, carried by the answer that sets the viewer', () => {
    const viewer = { id: 'u1', email: 'a@example.com' };

    it('counts down from the seconds the server says are left, with no touch asked', () => {
        useSessionStore().setViewer(viewer);
        useCredentialStore().applyActivity(STAFF_ACTIVITY);

        expect(useCredentialStore().idle).toEqual({
            timeoutMs: 1_800_000,
            endsAt: BROWSER_NOW + 1_200_000
        });
        expect(useCredentialStore().lifetimeEndsAt).toBe(BROWSER_NOW + 7_200_000);
        expect(vi.mocked(orvalMutator)).not.toHaveBeenCalled();
    });

    it.each([-3_600_000, 3_600_000])(
        'is not moved by a browser clock that is %i ms off the server’s',
        (skew) => {
            vi.setSystemTime(BROWSER_NOW + skew);

            useSessionStore().setViewer(viewer);
            useCredentialStore().applyActivity(STAFF_ACTIVITY);

            // The server's `lastActiveAt` (3 h behind the browser) is never read for the deadline.
            expect(useCredentialStore().idle?.endsAt).toBe(BROWSER_NOW + skew + 1_200_000);
        }
    );

    it('stays empty for a customer, and is cleared with the session', () => {
        useSessionStore().setViewer(viewer);
        useCredentialStore().applyActivity({ lastActiveAt: '2026-10-14T10:00:00.000Z' });
        expect(useCredentialStore().idle).toBeUndefined();
        expect(useCredentialStore().lifetimeEndsAt).toBeUndefined();

        useSessionStore().setViewer(viewer);
        useCredentialStore().applyActivity(STAFF_ACTIVITY);
        useCredentialStore().clearSession();

        expect(useCredentialStore().idle).toBeUndefined();
        expect(useCredentialStore().lifetimeEndsAt).toBeUndefined();
    });

    it('has no lifetime deadline while the cap is off, and still the idle one', () => {
        useSessionStore().setViewer(viewer);
        useCredentialStore().applyActivity({
            ...STAFF_ACTIVITY,
            lifetimeRemainingSeconds: undefined
        });

        expect(useCredentialStore().idle).toBeDefined();
        expect(useCredentialStore().lifetimeEndsAt).toBeUndefined();
    });

    it('keeps the rules already held when an answer carries none', () => {
        useSessionStore().setAbilities({ tenant: [['read', 'Locale']], platform: [] });
        useSessionStore().setViewer(viewer);

        expect(useSessionStore().tenantAbility.can('read', 'Locale')).toBe(true);
    });
});

describe('the idle clock', () => {
    it('is read from the server on a touch, in this client’s own milliseconds', async () => {
        touchAnswer = STAFF_ACTIVITY;

        await useCredentialStore().touchSession();

        expect(useCredentialStore().idle).toEqual({
            timeoutMs: 1_800_000,
            endsAt: BROWSER_NOW + 1_200_000
        });
        expect(useCredentialStore().lifetimeEndsAt).toBe(BROWSER_NOW + 7_200_000);
    });

    it('is absent for a customer, whose answer names no timeout', async () => {
        touchAnswer = { lastActiveAt: '2026-10-14T10:00:00.000Z' };

        await useCredentialStore().touchSession();

        expect(useCredentialStore().idle).toBeUndefined();
    });

    it('moves on with this tab’s own requests, a save interval short of the full timeout', async () => {
        touchAnswer = STAFF_ACTIVITY;
        await useCredentialStore().touchSession();
        vi.setSystemTime(BROWSER_NOW + 300_000);

        useCredentialStore().noteActivity();

        // Timeout minus the server's one-minute stamp interval: never past what the server grants.
        expect(useCredentialStore().idle?.endsAt).toBe(BROWSER_NOW + 300_000 + 1_800_000 - 60_000);
    });

    it('leaves a 25-minute pause outside the two-minute warning window, and opens it at 27', async () => {
        touchAnswer = STAFF_ACTIVITY;
        await useCredentialStore().touchSession();
        useCredentialStore().noteActivity();
        const warnsAt = (pauseMs: number) =>
            (useCredentialStore().idle?.endsAt ?? 0) - (BROWSER_NOW + pauseMs) <= 120_000;

        // The guess is the timeout less the server's one-minute stamp interval: 29 minutes.
        expect(warnsAt(25 * 60_000)).toBe(false);
        expect(warnsAt(27 * 60_000)).toBe(true);
    });

    it('never moves the lifetime deadline, whatever the person does', async () => {
        touchAnswer = STAFF_ACTIVITY;
        await useCredentialStore().touchSession();

        useCredentialStore().noteActivity();

        expect(useCredentialStore().lifetimeEndsAt).toBe(BROWSER_NOW + 7_200_000);
    });

    it('ends with the session, and says it ended for inactivity', async () => {
        touchAnswer = STAFF_ACTIVITY;
        await useCredentialStore().touchSession();

        useCredentialStore().signalIdle();

        expect(useCredentialStore().idle).toBeUndefined();
        expect(useCredentialStore().idleSignal).toBe(1);
        expect(useSessionStore().expiredSignal).toBe(0);
    });

    it('survives a failed read: the server stays the authority', async () => {
        vi.mocked(orvalMutator).mockRejectedValueOnce(new Error('network down'));

        await expect(useCredentialStore().touchSession()).resolves.toBeUndefined();
        expect(useCredentialStore().idle).toBeUndefined();
    });
});
