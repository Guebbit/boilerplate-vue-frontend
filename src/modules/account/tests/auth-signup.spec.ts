/**
 * @module
 * Unit tests for the auth store's `signup` and its avatar follow-up, pinning the request each
 * produces. Same shape as the products/users store specs: `@api` is NOT mocked, since the
 * multipart encoding under test lives in the generated client — the transport (`orvalMutator`) is
 * mocked instead, so every assertion is about the request that actually goes out.
 *
 * Signup is JSON-only (the API takes no image from a stranger); a picked avatar is the
 * follow-up `PATCH /account` pinned at the bottom.
 */
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { createPinia, setActivePinia } from 'pinia';

import { useAccountAuthStore } from '../stores/auth.ts';
import { orvalMutator } from '@/infrastructure/http';
import { wireModulesIntoCore } from '../../../../tests/support/unit/wire-modules.ts';
import {
    contractRequest,
    parseOrvalFixture
} from '../../../../tests/support/unit/orval-fixture-schema.ts';

import { anAccount } from '../../../../tests/support/unit/fixtures-account.ts';
import { accountView } from '../../../../tests/support/unit/account-view.ts';
import { configAnswer } from '../../../../tests/support/unit/config-answer.ts';
import { keyedWriteCases } from '../../../../tests/support/unit/keyed-write-cases.ts';

import * as schemas from '@api/schemas';

wireModulesIntoCore();

/**
 * What each door answers, by the contract: the sign-up and the avatar PATCH answer the record,
 * `GET /account` the record with its rules and idle clock, a refresh a token with the rules.
 *
 * @param config - the request the mocked transport got
 */
const answerOf = (config: { url: string; method: string }) => {
    const record = anAccount({ id: 'u1', username: 'ada', email: 'ada@example.com' });
    if (config.url === '/config') return configAnswer();
    if (config.url === '/account/refresh')
        return { token: 'a-token', abilities: accountView(record).abilities };
    return config.method === 'GET' && config.url === '/account' ? accountView(record) : record;
};

vi.mock('@/infrastructure/http', () => ({
    orvalMutator: vi.fn((config: { url: string; method: string }) =>
        Promise.resolve(parseOrvalFixture(config.method, config.url, answerOf(config)))
    )
}));

/**
 * The axios config handed to orvalMutator on its most recent call.
 */
const lastRequest = () => {
    const call = vi.mocked(orvalMutator).mock.calls.at(-1);
    if (!call) throw new Error('orvalMutator was never called');
    return call[0] as { url: string; method: string; data: unknown };
};

/**
 * The most recent `PATCH` to `/account` — the avatar PATCH is followed by refetches.
 */
const lastAccountPatch = () => {
    const call = vi
        .mocked(orvalMutator)
        .mock.calls.findLast(([config]) => config.method === 'PATCH' && config.url === '/account');
    if (!call) throw new Error(`no PATCH /account request was made`);
    return call;
};

/**
 * The avatar PATCH's body, asserting it was multipart-encoded.
 */
const avatarFormData = () => {
    const { data } = lastAccountPatch()[0] as { data: unknown };
    if (!(data instanceof FormData)) throw new TypeError('last request body was not FormData');
    return data;
};

/**
 * A fresh avatar file per call, for signup's optional image-upload field.
 */
const IMAGE = () => new File(['x'], 'avatar.png', { type: 'image/png' });

/**
 * A fully-specified account, for the cases that are not about the defaults.
 */
const CREDENTIALS = {
    email: 'ada@example.com',
    password: 'Hunter2!hunter2',
    username: 'ada',
    passwordConfirm: 'Hunter2!hunter2',
    termsAccepted: true as const
};

describe('useAccountAuthStore.signup', () => {
    beforeEach(() => {
        setActivePinia(createPinia());
        vi.clearAllMocks();
    });

    it('posts JSON when no image is attached', () =>
        useAccountAuthStore()
            .signup({ email: 'ada@example.com', password: 'Hunter2!hunter2', termsAccepted: true })
            .then(() => {
                const request = lastRequest();
                expect(request).toMatchObject({ url: '/account/signup', method: 'POST' });
                expect(request.data).not.toBeInstanceOf(FormData);
                expect(contractRequest(schemas.SignupBody, request.data)).toMatchObject({
                    email: 'ada@example.com'
                });
            }));

    /**
     * The API takes no file at signup, so the request is JSON whatever the form held — a store
     * that built multipart would be refused by a route that mounts no multer.
     */
    it('carries every scalar field in the JSON body', () =>
        useAccountAuthStore()
            .signup(CREDENTIALS)
            .then(() => {
                expect(contractRequest(schemas.SignupBody, lastRequest().data)).toMatchObject({
                    email: 'ada@example.com',
                    username: 'ada',
                    password: 'Hunter2!hunter2',
                    passwordConfirm: 'Hunter2!hunter2'
                });
            }));

    it('defaults the username to the email address', () =>
        useAccountAuthStore()
            .signup({ email: 'ada@example.com', password: 'Hunter2!hunter2', termsAccepted: true })
            .then(() => {
                expect(contractRequest(schemas.SignupBody, lastRequest().data)).toMatchObject({
                    username: 'ada@example.com'
                });
            }));

    it('keeps the caller’s headers beside the Idempotency-Key, and resolves nothing', () =>
        useAccountAuthStore()
            .signup(CREDENTIALS, { headers: { 'X-Antibot-Token': 'solved' } })
            .then((result) => {
                const [, options] = vi.mocked(orvalMutator).mock.calls.at(-1) ?? [];
                // Narrowed: the signup request always carries a headers object, the key is merged into it.
                const { headers } = options as { headers: Record<string, string> };
                expect(headers['X-Antibot-Token']).toBe('solved');
                expect(headers['Idempotency-Key']).toBeTruthy();
                expect(result).toBeUndefined();
            }));

    keyedWriteCases(() => useAccountAuthStore().signup(CREDENTIALS));

    /**
     * The avatar is its own request, as the account signup just opened: `PATCH /account`, multipart,
     * after a token is minted and the profile loaded.
     */
    it('stores a picked avatar as a follow-up PATCH /account', () =>
        useAccountAuthStore()
            .setAvatarAfterSignup(IMAGE())
            .then(() => {
                expect(avatarFormData().get('imageUpload')).toBeInstanceOf(File);
            }));

    /**
     * `orvalMutator`'s second argument is the whole reason it takes one — `Signup.vue` passes
     * `onUploadProgress` through it to drive the progress bar of the avatar upload.
     */
    it('forwards the upload progress callback on the avatar request', () => {
        const onUploadProgress = vi.fn();

        return useAccountAuthStore()
            .setAvatarAfterSignup(IMAGE(), { onUploadProgress })
            .then(() => {
                expect(lastAccountPatch()[1]).toEqual(
                    expect.objectContaining({ onUploadProgress })
                );
            });
    });

    it('keeps the store id stable', () => {
        /**
         * Pinia keys the store, devtools and any persistence plugin by this string, and every
         * other test here reaches the store through useAccountAuthStore() so none would notice.
         */
        expect(useAccountAuthStore().$id).toBe('account-auth');
    });
});
