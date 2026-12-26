/**
 * @module
 * The route access rule, in the kernel because four callers ask it: the router guard, the nav, the
 * History link and the audit links of the api-keys and personal-tokens revoke questions. One expression, so none of
 * them can disagree with the others.
 */
import type { RouteMeta } from 'vue-router';
import type { PermissionAction, PermissionSubject } from '@/infrastructure/session';

/**
 * Whether a visitor may enter a route, given both halves of its requirement.
 *
 * The single expression of the access rule, so navigation and rendering cannot disagree: the
 * router calls it through `enforceRouteAccess` (`app/guards/authentications.ts`) to decide whether
 * to *allow* a page, and `AppNavigation` calls it directly to decide whether to *show* the link to
 * it. When those were two separate lists, changing one silently produced either a visible link
 * that bounced you or a reachable page with no way to find it.
 *
 * The two halves are ANDed, and `meta.can` implies a session: a rule is answered from rules the
 * server published for a caller it identified, so an anonymous visitor is refused before the
 * abilities are consulted at all. The one exception is `access: 'open'`, which lets the anonymous
 * through and asks `meta.can` only of a signed-in visitor.
 *
 * @param meta - the route's requirement: `access` (standing) and `can` (permission). Both absent
 *  means public. A staff screen asks the staff action (`['readAll', 'Order']`), which a customer
 *  holding only `read:Order` does not satisfy.
 * @param visitor - `isAuth`, plus the `can` the session store answers rules with.
 * @returns `true` when the route may be entered and its link shown.
 */
export const canAccess = (
    meta: Pick<RouteMeta, 'access' | 'can'>,
    visitor: {
        isAuth: boolean;
        can: (action: PermissionAction, subject: PermissionSubject) => boolean;
    }
): boolean => {
    if (meta.access === 'guest') return !visitor.isAuth;
    if (meta.access === 'auth' && !visitor.isAuth) return false;
    if (meta.access === 'open' && !visitor.isAuth) return true;
    if (!meta.can) return true;

    return visitor.isAuth && visitor.can(meta.can[0], meta.can[1]);
};
