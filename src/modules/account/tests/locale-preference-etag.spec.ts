// requires-module: account
/**
 * A language pick goes out with no version check.
 *
 * Risk:    a tag held from an earlier read of `/account` is refused with 412 once the record changed
 *          (a quick second pick, a profile saved on the phone), and the pick is dropped in silence.
 * Asserts: the `PATCH /account` the REAL client hands its adapter carries no `If-Match`.
 * Real:    `persistLocalePreference`, the generated client, the shared axios instance and its tags.
 * Double:  the adapter, which captures the request instead of sending it.
 */
import { afterEach, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import type { InternalAxiosRequestConfig } from 'axios';
import { createPinia, setActivePinia } from 'pinia';
import { getAccount } from '@api';
import * as schemas from '@api/schemas';
import { instance } from '@/infrastructure/http/client.ts';
import { clearEtags, knownEtag } from '@/infrastructure/http/etag.ts';
import { useSessionStore } from '@/infrastructure/session.ts';
import { persistLocalePreference } from '../locale-preference.ts';
import { anAccount } from '../../../../tests/support/unit/fixtures-account.ts';
import { accountView } from '../../../../tests/support/unit/account-view.ts';
import { signInForTest } from '../../../../tests/support/unit/fake-session.ts';
import { installInterceptors } from '../../../../tests/support/unit/install-interceptors.ts';
import { contractResponse } from '../../../../tests/support/unit/orval-fixture-schema.ts';

const originalAdapter = instance.defaults.adapter;

/** The `If-Match` of every `PATCH` the adapter was handed. */
let fences: unknown[];

beforeAll(() => installInterceptors());

beforeEach(() => {
    setActivePinia(createPinia());
    signInForTest();
    useSessionStore().setViewer({ id: '1', email: 'a@b.c', role: 'customer' });
    clearEtags();
    fences = [];
    instance.defaults.adapter = (config: InternalAxiosRequestConfig) => {
        if (config.method === 'patch') fences.push(config.headers.get('If-Match'));
        return Promise.resolve({
            data: contractResponse(schemas.GetAccountResponse, accountView(anAccount())),
            status: 200,
            statusText: 'OK',
            headers: { etag: '"read-earlier"' },
            config
        });
    };
});

afterEach(() => {
    instance.defaults.adapter = originalAdapter;
});

describe('persistLocalePreference, over the real client', () => {
    it('sends no If-Match, though the account was read with a tag', () =>
        getAccount()
            .then(() => {
                expect(knownEtag('/account')).toBe('"read-earlier"');
                return persistLocalePreference('it');
            })
            .then(() => {
                expect(fences).toHaveLength(1);
                expect(fences[0]).toBeFalsy();
            }));
});
