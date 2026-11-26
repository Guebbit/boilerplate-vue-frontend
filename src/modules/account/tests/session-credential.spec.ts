/**
 * The `session` credential `account` hands the shell (`module.ts`): what the shell's interceptors
 * and the route guard delegate to. The credential store is real; only the transport is not needed.
 */
import { beforeEach, describe, expect, it } from 'vitest';
import { createPinia, setActivePinia } from 'pinia';
import { AxiosHeaders, type InternalAxiosRequestConfig } from 'axios';
import accountModule from '../module.ts';
import { useCredentialStore } from '../stores/credential.ts';

/** The credential under test: what `main.ts` registers for the shell. */
const credential = accountModule.session;

/**
 * An outgoing request config with no headers set.
 *
 * @returns A config whose `headers` the credential may write to.
 */
const outgoing = (): InternalAxiosRequestConfig => ({ headers: new AxiosHeaders() });

beforeEach(() => {
    setActivePinia(createPinia());
});

describe('the account session credential', () => {
    it('puts the bearer token on a request and on a keepalive fetch', () => {
        useCredentialStore().setAccessToken('tok-123');
        const config = outgoing();
        const headers: Record<string, string> = {};

        credential.authorize(config);
        credential.authorizeFetch(headers);

        expect(config.headers.Authorization).toBe('Bearer tok-123');
        expect(headers.Authorization).toBe('Bearer tok-123');
    });

    it('in cookie mode, adds no bearer: the browser carries the session cookie', () => {
        useCredentialStore().mode = 'cookie';
        useCredentialStore().startCookieSession();
        const config = outgoing();
        const headers: Record<string, string> = {};

        credential.authorize(config);
        credential.authorizeFetch(headers);

        expect(credential.hasSession()).toBe(true);
        expect(config.headers.has('Authorization')).toBe(false);
        expect(headers).not.toHaveProperty('Authorization');
    });

    it('holds a session only once a token or a cookie session was granted', () => {
        expect(credential.hasSession()).toBe(false);

        useCredentialStore().setAccessToken('tok-123');

        expect(credential.hasSession()).toBe(true);
    });
});
