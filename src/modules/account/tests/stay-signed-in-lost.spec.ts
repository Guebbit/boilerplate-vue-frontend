/**
 * @module
 * "Stay signed in" that the server never confirmed, through the real interceptor chain and MSW:
 * the send itself moves the idle clock on, so a failure has to put the old end back, here and in
 * every other tab, without a re-read of the screen that would move it again.
 */
import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import { http, HttpResponse } from 'msw';
import { createPinia, setActivePinia } from 'pinia';
import { server } from '../../../../tests/support/unit/msw-server.ts';
import { installInterceptors } from '../../../../tests/support/unit/install-interceptors.ts';
import { aProblem } from '../../../../tests/support/unit/fixtures.ts';
import { queryClient } from '@/infrastructure/query-client.ts';
import { registerSessionCredential, useSessionStore } from '@/infrastructure/session.ts';
import { loadLocale } from '@/i18n';
import accountModule from '../module.ts';
import { useCredentialStore } from '../stores/credential.ts';

/** The route the "stay" press calls. */
const TOUCH = '*/account/sessions/current/touch';

/** The end the server last confirmed, in this client's milliseconds. */
let confirmedEnd: number;

/** Every message this tab sends to the others. */
const posted = () => vi.mocked(BroadcastChannel.prototype.postMessage).mock.calls;

// Once: a second install would register every interceptor again.
beforeAll(installInterceptors);

beforeEach(() => {
    setActivePinia(createPinia());
    registerSessionCredential(accountModule.session);
    vi.spyOn(queryClient, 'invalidateQueries').mockResolvedValue();
    useCredentialStore().setAccessToken('token');
    useSessionStore().setViewer({ id: 'u1', email: 'a@example.com' });
    // A staff session with 100 seconds left: the prompt is open.
    useCredentialStore().applyActivity({
        lastActiveAt: new Date().toISOString(),
        idleTimeoutSeconds: 1800,
        idleRemainingSeconds: 100
    });
    confirmedEnd = useCredentialStore().idle!.endsAt;
    vi.spyOn(BroadcastChannel.prototype, 'postMessage');
    return loadLocale('en');
});

afterEach(() => {
    registerSessionCredential(undefined);
    vi.restoreAllMocks();
});

describe('a "stay signed in" the server never confirmed', () => {
    it.each([
        ['no answer', () => HttpResponse.error()],
        ['a refusal', () => new HttpResponse(null, { status: 503 })]
    ])('puts the old end back in every tab after %s, and reads nothing again', (_name, answer) => {
        server.use(http.post(TOUCH, answer));

        return useCredentialStore()
            .touchSession()
            .then((extended) => {
                expect(extended).toBe(false);
                expect(useCredentialStore().idle?.endsAt).toBe(confirmedEnd);
                expect(posted().at(-1)).toEqual([{ type: 'activity', endsAt: confirmedEnd }]);
                expect(queryClient.invalidateQueries).not.toHaveBeenCalled();
            });
    });

    it('keeps the newer end when another tab was used while it was out', () => {
        const otherTab = new BroadcastChannel('session');
        const newerEnd = confirmedEnd + 1_000_000;
        server.use(
            http.post(TOUCH, () => {
                otherTab.postMessage({ type: 'activity', endsAt: newerEnd });
                return vi
                    .waitFor(() => expect(useCredentialStore().idle?.endsAt).toBe(newerEnd))
                    .then(() => HttpResponse.error());
            })
        );

        return useCredentialStore()
            .touchSession()
            .then((extended) => {
                expect(extended).toBe(true);
                expect(useCredentialStore().idle?.endsAt).toBe(newerEnd);
            })
            .finally(() => otherTab.close());
    });

    it('puts no end back once that end has passed, so nobody is signed out', () => {
        vi.useFakeTimers({ toFake: ['Date'] });
        useCredentialStore().applyActivity({
            lastActiveAt: new Date().toISOString(),
            idleTimeoutSeconds: 1800,
            idleRemainingSeconds: 5
        });
        const passedEnd = useCredentialStore().idle!.endsAt;
        vi.mocked(BroadcastChannel.prototype.postMessage).mockClear();
        server.use(
            http.post(TOUCH, () => {
                // Another request of this tab goes through, then the old end passes.
                useCredentialStore().noteActivity();
                vi.setSystemTime(passedEnd + 1000);
                return HttpResponse.error();
            })
        );

        return useCredentialStore()
            .touchSession()
            .then((extended) => {
                expect(extended).toBe(true);
                expect(useCredentialStore().idle?.endsAt).toBeGreaterThan(Date.now());
                expect(posted()).not.toContainEqual([{ type: 'activity', endsAt: passedEnd }]);
            })
            .finally(() => vi.useRealTimers());
    });

    it('brings nothing back once the server says the session idled out', () => {
        server.use(
            // The idle answer is for the session's token; the replay without one is a guest.
            http.post(TOUCH, ({ request }) =>
                HttpResponse.json(
                    aProblem(
                        401,
                        request.headers.has('authorization')
                            ? [{ code: 'SESSION_IDLE', message: 'Ended for inactivity.' }]
                            : []
                    ),
                    { status: 401 }
                )
            )
        );

        return useCredentialStore()
            .touchSession()
            .then(() => {
                expect(useCredentialStore().idle).toBeUndefined();
                expect(useCredentialStore().idleSignal).toBe(1);
                expect(posted().at(-1)).not.toEqual([
                    expect.objectContaining({ type: 'activity', endsAt: confirmedEnd })
                ]);
            });
    });
});
