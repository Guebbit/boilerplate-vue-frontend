/**
 * `sendKeepalive` — the one request a page may still make while it is being closed. It must be a
 * `fetch` with `keepalive` (axios dies with the page), carry what the session credential adds (the
 * bearer token, or nothing in `cookie` mode) and stay silent for a signed-out caller, whose request could only be a 401.
 */
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { createPinia, setActivePinia } from 'pinia';
import { sendKeepalive } from '@/infrastructure/http/keepalive.ts';
import { instance } from '@/infrastructure/http/client.ts';
import { signInForTest } from '../../../support/unit/fake-session.ts';

/** Stub for `fetch`, answering 200 to every ping. */
const fetchMock = vi.fn((_url: string, _init: RequestInit) =>
    Promise.resolve(new Response(null, { status: 200 }))
);

beforeEach(() => {
    setActivePinia(createPinia());
    vi.stubGlobal('fetch', fetchMock);
    instance.defaults.baseURL = 'http://api.test';
});

afterEach(() => {
    vi.clearAllMocks();
});

describe('sendKeepalive', () => {
    it('sends a keepalive fetch to the API base, with what the credential adds and the JSON body', () => {
        signInForTest({
            authorizeFetch: (headers) => {
                headers.Authorization = 'Bearer tok-123';
            }
        });

        sendKeepalive('PATCH', '/cart/items/p1', { quantity: 3 });

        expect(fetchMock).toHaveBeenCalledTimes(1);
        const [url, init] = fetchMock.mock.calls[0];
        expect(url).toBe('http://api.test/cart/items/p1');
        expect(init.method).toBe('PATCH');
        expect(init.keepalive).toBe(true);
        expect(init.credentials).toBe('include');
        expect((init.headers as Record<string, string>).Authorization).toBe('Bearer tok-123');
        expect(init.body).toBe(JSON.stringify({ quantity: 3 }));
    });

    it('sends nothing when nobody is signed in', () => {
        sendKeepalive('PATCH', '/cart/items/p1', { quantity: 3 });

        expect(fetchMock).not.toHaveBeenCalled();
    });

    it('swallows a failed send: nobody is left to read it', () => {
        signInForTest();
        fetchMock.mockReturnValueOnce(Promise.reject(new Error('gone')));

        expect(() => sendKeepalive('PATCH', '/cart/items/p1', { quantity: 3 })).not.toThrow();
    });
});
