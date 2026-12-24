/**
 * @module
 * The shared admin key as this app's session: kept in `sessionStorage` (gone when the tab
 * closes), sent as the bearer on every request, never in a query string or a `VITE_` variable.
 * `Logout` forgets the key in this tab; there is no refresh and no idle clock: the key either works
 * or the first 401 drops it.
 *
 * @see docs/modules/admin-key.md#what-it-does
 */
import { ref } from 'vue';
import { checkAdminKey } from '@api';
import { ERROR_CODES } from '@api/error-codes';
import { useAnalyticsConsentStore } from '@/infrastructure/analytics-consent.ts';
import { BROWSER_STORAGE_NAME } from '@/infrastructure/browser-storage.ts';
import { getFirstApiError } from '@/infrastructure/http/envelope.ts';
import { onResponseReject } from '@/infrastructure/http/interceptors.ts';
import { useSessionStore, type SessionCredential } from '@/infrastructure/session.ts';
import { readJson, writeJson } from '@/infrastructure/utils/safe-storage.ts';

/**
 * Reads the key left in this tab's `sessionStorage`, if any.
 */
const storedKey = (): string | undefined => {
    const value = readJson('session', BROWSER_STORAGE_NAME.adminKey);
    return typeof value === 'string' && value !== '' ? value : undefined;
};

/**
 * The key this tab holds, `undefined` until one is entered.
 */
const adminKey = ref(storedKey());

/**
 * The one identity the key stands for. Only what the shell renders from: the server decides
 * everything else, and re-checks every request.
 */
const ADMIN_VIEWER = { id: 'admin-key', email: 'admin', role: 'admin', verified: true };

/**
 * Every rule, because the key is the full admin: CASL's `manage` on `all` answers yes to any
 * question the screens ask. It decides what is shown, never what is allowed.
 */
const ADMIN_ABILITIES = { tenant: [['manage', 'all']] };

/**
 * Tells the shell who the key holder is, once.
 */
const identify = (): void => {
    const session = useSessionStore();
    if (adminKey.value && !session.viewer) session.setViewer(ADMIN_VIEWER, ADMIN_ABILITIES);
};

/**
 * Asks the server whether it accepts a typed key, before the key is kept. The key is not stored
 * yet, so it goes on this one request by hand.
 *
 * @param key - the shared admin key, as typed
 * @returns A promise that resolves on a 204 and rejects with the problem otherwise (a 401 for a
 *  key the server does not know).
 */
export const checkKey = (key: string) =>
    checkAdminKey({ headers: { Authorization: `Bearer ${key}` } });

/**
 * Keeps a key the visitor typed, and tells the shell.
 *
 * @param key - the shared admin key
 */
export const signInWithKey = (key: string): void => {
    adminKey.value = key;
    writeJson('session', BROWSER_STORAGE_NAME.adminKey, key);
    identify();
};

/**
 * Drops the key and the identity it gave, so the shell treats the visitor as a guest again.
 */
export const dropKey = (): void => {
    adminKey.value = undefined;
    writeJson('session', BROWSER_STORAGE_NAME.adminKey);
    useSessionStore().setViewer();
    useAnalyticsConsentStore().syncTracker();
};

/**
 * How this module proves a session to the shell.
 */
export const adminKeySession: SessionCredential = {
    /** Puts the key on the outgoing request, when one is held. */
    authorize: (headers) => {
        if (adminKey.value) headers.Authorization = `Bearer ${adminKey.value}`;
    },
    /** A session exists exactly when a key is held. */
    hasSession: () => adminKey.value !== undefined,
    /** Tells the shell who the key holder is; nothing to fetch. */
    restore: () => {
        identify();
        return Promise.resolve();
    },
    /**
     * The shell hands every failed request here, not only a 401. A 401 means the server refused
     * this key: forget it, and let the shell send the visitor back to the key screen. Any other
     * failure is the request's own and leaves the key alone, and so is a 401 that asks for a
     * step-up (`REAUTH_REQUIRED`): the key is fine, the request wanted more proof. With no key
     * held there is nothing to forget and no session to expire: the 401 is the key screen's own
     * check of a typed key, which it answers on the field.
     */
    onUnauthorized: (error, body) => {
        if (
            error.response?.status !== 401 ||
            adminKey.value === undefined ||
            getFirstApiError(body)?.code === ERROR_CODES.REAUTH_REQUIRED
        )
            return Promise.resolve(onResponseReject(error));
        dropKey();
        useSessionStore().signalExpired();
        return Promise.resolve(onResponseReject(error));
    },
    /** No idle clock: the key never times out. */
    noteActivity: () => undefined
};
