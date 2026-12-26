// requires-module: notes
import { asStub } from '../../../support/stub';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { ref } from 'vue';
import { flushPromises } from '@vue/test-utils';
import { enforceRouteAccess } from '@/app/guards/authentications';
import type { RouteAccess, RoutePermission } from '@/app/guards/authentications';
import type { RouteLocationNormalized, Router } from 'vue-router';

/** Stub for the toast dispatcher. */
const addMessageMock = vi.fn();

/**
 * The rules the mocked session answers with — a set of `"action subject"` strings rather than a
 * real `Ability`, since what these tests exercise is the guard's own logic, not CASL's.
 */
const held = new Set<string>();

/** The sign-in flag the mocked store answers with. */
const visitorStanding = { isAuth: ref(false) };

vi.mock('@/infrastructure/session', () => ({
    useSessionStore: () => ({
        can: (action: string, subject: string) => held.has(`${action} ${subject}`)
    })
}));

vi.mock('pinia', () => ({
    storeToRefs: () => visitorStanding
}));

vi.mock('@guebbit/vue-toolkit', () => ({
    useNotificationsStore: () => ({
        addMessage: addMessageMock
    })
}));

vi.mock('@/i18n', () => ({
    /**
     * Identity, so the assertions below read the dictionary KEY rather than a translation that
     * would change with the locale.
     */
    translate: (key: string) => key
}));

/** A route carrying just what `enforceRouteAccess` reads off it. */
const route = (access?: RouteAccess, can?: RoutePermission) =>
    asStub<RouteLocationNormalized>({
        fullPath: '/en/target',
        params: { locale: 'en' },
        meta: {
            ...(access ? { access } : {}),
            ...(can ? { can } : {})
        }
    });

/** A minimal router stub: the two calls `enforceRouteAccess` makes, with the first page already landed. */
const routerWithLogin = asStub<Router>({
    hasRoute: (name: string) => name === 'Login',
    isReady: () => Promise.resolve()
});

/** A build with no `account` module: `Login` does not resolve. */
const routerWithoutLogin = asStub<Router>({
    hasRoute: () => false,
    isReady: () => Promise.resolve()
});

describe('enforceRouteAccess', () => {
    beforeEach(() => {
        vi.clearAllMocks();
        visitorStanding.isAuth.value = false;
        held.clear();
    });

    it('lets a permitted navigation through without notifying anything', async () => {
        expect(enforceRouteAccess(route(), routerWithLogin)).toBeUndefined();
        await flushPromises();
        expect(addMessageMock).not.toHaveBeenCalled();
    });

    it('sends a guest to login, remembering where they were going', async () => {
        const result = enforceRouteAccess(route('auth'), routerWithLogin);

        await flushPromises();
        expect(addMessageMock).toHaveBeenCalledWith('navigation.error-not-logged');
        expect(result).toEqual(
            expect.objectContaining({ name: 'Login', params: { locale: 'en' } })
        );
    });

    it('keeps the blocked path as the login continue target', () => {
        // The point of redirecting rather than 403-ing: logging in must land them where they aimed.
        expect(
            JSON.stringify(enforceRouteAccess(route('auth', ['read', 'Note']), routerWithLogin))
        ).toContain('/en/target');
    });

    it('sends a guest to Home when this build has no Login route to resolve', async () => {
        // A product shipping no `account` module still must not throw here.
        const result = enforceRouteAccess(route('auth'), routerWithoutLogin);

        await flushPromises();
        expect(addMessageMock).toHaveBeenCalledWith('navigation.error-not-logged');
        expect(result).toEqual({ name: 'Home', params: { locale: 'en' } });
    });

    it('sends an authenticated visitor without the rule home, with no continue target', async () => {
        visitorStanding.isAuth.value = true;

        const result = enforceRouteAccess(route('auth', ['read', 'Note']), routerWithLogin);

        await flushPromises();
        expect(addMessageMock).toHaveBeenCalledWith('navigation.error-forbidden');
        // Logging in again cannot grant a permission, so offering to continue would loop them.
        expect(result).toEqual({ name: 'Home', params: { locale: 'en' } });
    });

    it('lets a guest into an open route, with no redirect and no toast', async () => {
        const result = enforceRouteAccess(route('open', ['updateAll', 'Note']), routerWithLogin);

        expect(result).toBeUndefined();
        await flushPromises();
        expect(addMessageMock).not.toHaveBeenCalled();
    });

    it('sends a signed-in visitor without the rule home from an open route', async () => {
        visitorStanding.isAuth.value = true;

        const result = enforceRouteAccess(route('open', ['updateAll', 'Note']), routerWithLogin);

        await flushPromises();
        expect(addMessageMock).toHaveBeenCalledWith('navigation.error-forbidden');
        expect(result).toEqual({ name: 'Home', params: { locale: 'en' } });
    });

    it('sends an authenticated visitor away from a guest-only route', async () => {
        visitorStanding.isAuth.value = true;

        const result = enforceRouteAccess(route('guest'), routerWithLogin);

        await flushPromises();
        expect(addMessageMock).toHaveBeenCalledWith('navigation.error-already-logged');
        expect(result).toEqual({ name: 'Home', params: { locale: 'en' } });
    });

    it('lets a visitor holding the rule through', async () => {
        visitorStanding.isAuth.value = true;
        held.add('read Note');

        expect(
            enforceRouteAccess(route('auth', ['read', 'Note']), routerWithLogin)
        ).toBeUndefined();
        await flushPromises();
        expect(addMessageMock).not.toHaveBeenCalled();
    });

    it('turns a customer away from a route that needs the staff action, staff through', async () => {
        visitorStanding.isAuth.value = true;
        held.add('read Note');

        expect(enforceRouteAccess(route('auth', ['readAll', 'Note']), routerWithLogin)).toEqual({
            name: 'Home',
            params: { locale: 'en' }
        });
        await flushPromises();
        expect(addMessageMock).toHaveBeenCalledWith('navigation.error-forbidden');

        held.add('readAll Note');
        expect(
            enforceRouteAccess(route('auth', ['readAll', 'Note']), routerWithLogin)
        ).toBeUndefined();
    });

    it('refuses a visitor who holds a different rule on the same subject', async () => {
        /**
         * `read` is not `update`, and the guard must not treat one as evidence of the other —
         * the server does not.
         */
        visitorStanding.isAuth.value = true;
        held.add('read Note');

        expect(enforceRouteAccess(route('auth', ['update', 'Note']), routerWithLogin)).toEqual({
            name: 'Home',
            params: { locale: 'en' }
        });
        await flushPromises();
        expect(addMessageMock).toHaveBeenCalledWith('navigation.error-forbidden');
    });
});
