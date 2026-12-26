/**
 * @module
 * Route access control. `enforceRouteAccess` asks `canAccess` (`src/kernel/route-access.ts`), the
 * single predicate the router guard, the nav and the History link share, so what is reachable and
 * what is shown can never disagree. `tryRestoreAuth` silently rehydrates the session before it runs.
 */
import { storeToRefs } from 'pinia';
import {
    sessionCredential,
    useSessionStore,
    type ActionOn,
    type PermissionSubject
} from '@/infrastructure/session';
import { canAccess } from '@/kernel/route-access';
import { useNotificationsStore } from '@guebbit/vue-toolkit';
import { readLocaleParameter, signInLocation } from '@/app/router/navigation';
import { translate } from '@/i18n';
import type { RouteLocationNormalized, Router } from 'vue-router';

/**
 * What a visitor must be to enter a route. Absent means public.
 *
 * - `guest` — anonymous only (login, signup, password reset): an authenticated visitor has no
 *   business on them and is sent home.
 * - `auth` — any authenticated visitor.
 * - `open` — anyone: a guest, or a signed-in visitor. `meta.can` is then asked of the signed-in
 *   only, so a screen that serves guests can still turn away an account whose role
 *   has no use for it.
 *
 * Anything narrower is not a LEVEL. A screen that needs a permission declares the rule it needs
 * in `meta.can`, and the rule is evaluated against the server's own published rules — there is no
 * ladder of roles here, because the model behind it is not a ladder: a translator is not a lesser
 * admin, and a moderator is not a greater user.
 */
export type RouteAccess = 'guest' | 'auth' | 'open';

/**
 * The permission a screen needs, as the pair CASL is asked: `[action, subject]`.
 *
 * A pair rather than a permission key string (`products.update`) because the client evaluates
 * RULES, and a rule is about a subject type — the key's own first segment is a plural family
 * (`products`) and the subject is the singular type (`Product`), so a key string would have to be
 * translated here against a table this repo has no copy of.
 *
 * A pair per declared subject: `['checkout', 'Order']` is a compile error, because no rule carries
 * `checkout` on `Order`. The lists come from `@api/permission-vocabulary`, generated from the
 * `authorization-keys.generated.yaml` that `sync:frontend` hands over.
 */
export type RoutePermission = {
    [TSubject in PermissionSubject]: readonly [action: ActionOn<TSubject>, subject: TSubject];
}[PermissionSubject];

/**
 * Declares `meta.access` so its VALUE is checked: `access: 'admni'` is a compile error.
 *
 * A misspelled KEY is not. vue-router's `RouteMeta extends Record<PropertyKey, unknown>`,
 * so `acces: 'admin'` type-checks and reads as a silently public page. What catches that is
 * each module's `<module>/tests/routes.spec.ts`, which pins every route's `meta.access` against a
 * hard-coded table.
 */
declare module 'vue-router' {
    /**
     * The name belongs to the library being augmented, not to this codebase: declaration
     * merging only works against the exact interface it declares.
     */
    interface RouteMeta {
        access?: RouteAccess;
        /**
         * The rule this screen needs, checked against the caller's own published rules. Absent
         * means the screen needs no permission beyond whatever {@link RouteAccess} it declares.
         */
        can?: RoutePermission;
        /**
         * Dictionary key of the page's title, resolved into `document.title` after every
         * navigation (WCAG 2.4.2), read out by the route announcer, and translated by
         * `LayoutDefault` (the route's own layout) as the default page hero. Absent on the
         * redirect shells that never render a page.
         */
        title?: string;
        /**
         * Whether `LayoutDefault` renders its own generic hero for this route at all — `false`,
         * the default, everywhere the page hero is just `title` translated. A route whose hero
         * needs something a static key cannot give (a dynamic title, richer markup) sets this
         * and renders its own `ui/molecules/PageHeader.vue` instead, at the top of its own body.
         */
        customHero?: boolean;
        /**
         * Whether `LayoutDefault` centers its content column instead of the ordinary left-aligned
         * flow — `Error.vue`'s own case, a full-height centered empty state.
         */
        centered?: boolean;
    }
}

/**
 * Silently restores the session — token, then who it belongs to — without redirecting. The module
 * that owns the sign-in does the work (`SessionCredential.restore`); with none registered there is
 * nothing to restore and the visitor stays a guest.
 *
 * Safe to use as a global guard or on public routes that show different content
 * depending on whether the visitor is an authenticated user or admin.
 *
 * @returns A promise resolving to `void` (a "proceed" verdict for the router)
 *  once the restore attempt has settled, successfully or not.
 */
export const tryRestoreAuth = (): Promise<void> =>
    (sessionCredential()?.restore() ?? Promise.resolve())
        // Discard the payload so the guard resolves to void (NavigationGuardReturn)
        .then(() => undefined)
        .catch(() => undefined);

/**
 * Enforce a route's `meta.access` and `meta.can`, notifying the visitor about any redirect.
 *
 * Mounted once globally rather than as a per-route `beforeEnter`, which is what makes the route
 * record the only place a screen's requirement is written down. It runs after
 * {@link tryRestoreAuth} in the same `beforeEach`, so the profile is already loaded and this
 * reads state instead of fetching it.
 *
 * @param to - Route being entered; supplies the requirement, the login `continue` target and the
 *  locale any redirect keeps.
 * @param router - The active router, so a redirect to sign-in can check `hasRoute` first —
 *  see {@link signInLocation}. A product with no `account` module ships no `Login` route, and
 *  pushing an unresolvable name throws inside vue-router instead of landing anywhere.
 * @returns `undefined` to let the navigation through, or the location to redirect to. A blocked
 *  visitor is always told why — silently bouncing someone reads as a broken link.
 */
export const enforceRouteAccess = (
    to: RouteLocationNormalized,
    router: Pick<Router, 'hasRoute' | 'isReady'>
) => {
    const session = useSessionStore();
    const { isAuth } = storeToRefs(session);
    /**
     * `can` is a plain function on the store, not a ref — `storeToRefs` drops actions, so it is
     * read off the store itself and stays bound to the live abilities.
     */
    const visitor = { isAuth: isAuth.value, can: session.can };
    if (canAccess(to.meta, visitor)) return;

    const locale = readLocaleParameter(to);
    const { addMessage } = useNotificationsStore();

    /**
     * Said once the first navigation has landed: on a direct page load the dictionary arrives after
     * this check, with the page the visitor is sent to, and until then a key translates to itself.
     * https://router.vuejs.org/api/interfaces/Router.html#isReady
     */
    const tell = (key: string): void => {
        void router
            .isReady()
            .then(() => addMessage(translate(key)))
            // A first navigation that failed opens the error page, which says why by itself.
            .catch(() => undefined);
    };

    // An authenticated visitor on a guests-only page: already where they wanted to be.
    if (to.meta.access === 'guest') {
        tell('navigation.error-already-logged');
        return { name: 'Home', params: { locale } };
    }

    /**
     * Anonymous: recoverable by logging in, so keep where they were going — or Home, on a
     * build with no `account` module at all.
     */
    if (!visitor.isAuth) {
        tell('navigation.error-not-logged');
        return signInLocation(router, to.fullPath, locale);
    }

    // Authenticated but not permitted: logging in again cannot help, so no `continue` target.
    tell('navigation.error-forbidden');
    return { name: 'Home', params: { locale } };
};
