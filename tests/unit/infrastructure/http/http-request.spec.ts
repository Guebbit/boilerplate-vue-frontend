/**
 * The request interceptor of `src/infrastructure/http/index.ts`.
 *
 * `onRequest` has the session credential attach the bearer token, and attaches the active language to every outgoing request, plus
 * the guest `Analytics-Consent` header when it applies. Failing to attach the token logs the
 * user out from the API's point of view while the UI still believes they are signed in; failing to
 * attach the language silently serves every response in the fallback locale.
 *
 * The refresh-exclusion list is covered in `src/modules/<name>/tests/session-refresh.spec.ts`, which drives the real
 * interceptor chain against MSW and asserts on the server's own request log.
 */

import { asStub } from '../../../support/stub';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { ref } from 'vue';
import type { SessionCredential } from '@/infrastructure/session';
import type { AxiosError, InternalAxiosRequestConfig } from 'axios';

/** Whether the mocked session store holds a session (a token or a cookie), as the credential answers. */
const hasSession = ref(false);

/** Counts the requests the interceptor reports as the person acting. */
const noteActivity = vi.fn();

/** The credential the spec registers, or none: what `sessionCredential()` answers. */
const registered = vi.hoisted(() => ({ value: undefined as SessionCredential | undefined }));

/** The signed-in person the mocked session store reports, or nobody. */
const viewer = vi.hoisted(() => ({ value: undefined as { id: string } | undefined }));

vi.mock('@/infrastructure/session', () => ({
    useSessionStore: () => ({
        get viewer() {
            return viewer.value;
        }
    }),
    sessionCredential: () => registered.value
}));

vi.mock('pinia', async (importOriginal) => ({
    ...(await importOriginal<typeof import('pinia')>()),
    storeToRefs: () => ({ hasSession })
}));

/**
 * Registers a credential that holds a session and writes this bearer on a request; an empty token
 * writes none, as a `cookie`-mode credential does.
 *
 * @param token - the bearer the credential adds
 */
const signIn = (token: string) => {
    hasSession.value = true;
    registered.value = {
        authorize: (config) => {
            if (token) config.headers.Authorization = `Bearer ${token}`;
        },
        authorizeFetch: () => {},
        hasSession: () => true,
        restore: () => Promise.resolve(),
        onUnauthorized: (error) => Promise.reject(error),
        noteActivity
    };
};

/** Mutable per test — `useAnalyticsConsentStore().choice`'s current value. */
const analyticsConsentChoice = { value: 'unknown' as 'unknown' | 'granted' | 'denied' };

/** Mutable per test — whether Umami is configured (consent is asked). */
let analyticsGuestConsentEnabled = false;

vi.mock('@/infrastructure/analytics-consent.ts', () => ({
    useAnalyticsConsentStore: () => ({
        get choice() {
            return analyticsConsentChoice.value;
        }
    }),
    isAnalyticsConsentEnabled: () => analyticsGuestConsentEnabled
}));

/**
 * `translate` is not decoration here: `onResponseReject` calls it to build the 401 message, so a
 * mock without it throws before the refresh logic is ever reached.
 */
vi.mock('@/i18n', () => ({
    getCurrentLocale: () => 'it',
    translate: (key: string) => key,
    i18n: { global: { t: (key: string) => key } }
}));

/** The interceptors under test, imported after the mocks are in place. */
const { onRequest, onRequestReject } = await import('@/infrastructure/http/interceptors.ts');

/** Minimal outgoing config — `onRequest` only writes to `headers`. */
const makeConfig = (headers: Record<string, string> = {}) =>
    asStub<InternalAxiosRequestConfig<unknown>>({ headers });

beforeEach(() => {
    hasSession.value = false;
    registered.value = undefined;
    viewer.value = undefined;
    analyticsConsentChoice.value = 'unknown';
    analyticsGuestConsentEnabled = false;
    vi.clearAllMocks();
});

describe('onRequest', () => {
    it('counts a signed-in request as the person acting, and a passive one as not', () => {
        signIn('token');
        noteActivity.mockClear();

        onRequest(makeConfig());
        onRequest(makeConfig({ 'Session-Passive': 'true' }));

        expect(noteActivity).toHaveBeenCalledTimes(1);
    });

    it('lets the credential attach the bearer token when authenticated', () => {
        signIn('abc.def.ghi');

        const config = onRequest(makeConfig());

        /**
         * The `Bearer ` prefix is not decoration: the backend's `getTokenBearer` splits on a
         * space and takes index 1, so a bare token resolves to undefined and reads as anonymous.
         */
        expect(config.headers.Authorization).toBe('Bearer abc.def.ghi');
    });

    it('omits the Authorization header entirely when anonymous', () => {
        const config = onRequest(makeConfig());

        /**
         * Absent, not `Bearer undefined` — the latter is a malformed credential that some
         * servers answer 400 to rather than treating as anonymous.
         */
        expect(config.headers.Authorization).toBeUndefined();
    });

    it('omits the header for a credential that has no token to add', () => {
        signIn('');

        expect(onRequest(makeConfig()).headers.Authorization).toBeUndefined();
    });

    it('always sends the active language', () => {
        const config = onRequest(makeConfig());

        expect(config.headers['Accept-Language']).toBe('it');
    });

    it('sends the language even when anonymous', () => {
        /**
         * Public pages are localised too; tying the header to authentication would serve every
         * logged-out visitor the fallback locale.
         */

        expect(onRequest(makeConfig()).headers['Accept-Language']).toBe('it');
    });

    it('returns the same config object it was given', () => {
        const config = makeConfig();

        expect(onRequest(config)).toBe(config);
    });

    it('stamps the request with the viewer it is first sent for', () => {
        viewer.value = { id: 'A' };

        expect(onRequest(makeConfig())).toMatchObject({ _askedBy: 'A' });
    });

    it('keeps the stamp of a replay, whoever is signed in by then', () => {
        viewer.value = { id: 'B' };
        const replay = { ...makeConfig(), _askedBy: 'A' };

        expect(onRequest(replay)._askedBy).toBe('A');
    });

    it('stamps nothing for a guest', () => {
        expect(onRequest(makeConfig())._askedBy).toBeUndefined();
    });

    it('adds Analytics-Consent when anonymous, the flag is on, and consent was granted', () => {
        analyticsGuestConsentEnabled = true;
        analyticsConsentChoice.value = 'granted';

        expect(onRequest(makeConfig()).headers['Analytics-Consent']).toBe('true');
    });

    it('omits Analytics-Consent when the flag is off, granted or not', () => {
        analyticsGuestConsentEnabled = false;
        analyticsConsentChoice.value = 'granted';

        expect(onRequest(makeConfig()).headers['Analytics-Consent']).toBeUndefined();
    });

    it('omits Analytics-Consent while consent is still unknown', () => {
        analyticsGuestConsentEnabled = true;
        analyticsConsentChoice.value = 'unknown';

        expect(onRequest(makeConfig()).headers['Analytics-Consent']).toBeUndefined();
    });

    it('sends Analytics-Consent false to a guest who denied', () => {
        analyticsGuestConsentEnabled = true;
        analyticsConsentChoice.value = 'denied';

        expect(onRequest(makeConfig()).headers['Analytics-Consent']).toBe('false');
    });

    it('sends Analytics-Consent false to a signed-in caller who denied, in either credential mode', () => {
        analyticsGuestConsentEnabled = true;
        analyticsConsentChoice.value = 'denied';

        signIn('abc.def.ghi');
        expect(onRequest(makeConfig()).headers['Analytics-Consent']).toBe('false');
        signIn('');
        expect(onRequest(makeConfig()).headers['Analytics-Consent']).toBe('false');
    });

    it('omits Analytics-Consent when the flag is off, denied or not', () => {
        analyticsGuestConsentEnabled = false;
        analyticsConsentChoice.value = 'denied';

        expect(onRequest(makeConfig()).headers['Analytics-Consent']).toBeUndefined();
    });

    it('never adds a yes for a signed-in caller, even with a stale granted cookie', () => {
        /**
         * The account's own stored preference is authoritative once signed in — see `onRequest`'s
         * own docblock for why a leftover guest-cookie choice must not override it.
         */
        signIn('abc.def.ghi');
        analyticsGuestConsentEnabled = true;
        analyticsConsentChoice.value = 'granted';

        expect(onRequest(makeConfig()).headers['Analytics-Consent']).toBeUndefined();
    });
});

describe('onRequest in cookie mode', () => {
    it('sends no Authorization header: the HttpOnly cookie is the credential', () => {
        signIn('');

        expect(onRequest(makeConfig()).headers.Authorization).toBeUndefined();
    });

    it('never adds a yes for a signed-in caller, though it holds no token', () => {
        signIn('');
        analyticsGuestConsentEnabled = true;
        analyticsConsentChoice.value = 'granted';

        expect(onRequest(makeConfig()).headers['Analytics-Consent']).toBeUndefined();
    });
});

describe('onRequestReject', () => {
    it('forwards a setup failure untouched', () => {
        const error = asStub<AxiosError>({ message: 'Network Error' });

        return expect(onRequestReject(error)).rejects.toBe(error);
    });
});
