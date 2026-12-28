/**
 * @module
 * Where a visitor lands once a session exists — extracted so both login steps (the plain form and
 * the 2FA challenge) end the same way rather than each re-deriving it. Chains a locale-preference
 * switch, when one applies, before the actual navigation.
 */
import { useI18n } from 'vue-i18n';
import { useRoute, useRouter } from 'vue-router';
import { useAccountProfileStore } from '../stores/profile.ts';
import { supportedLanguages } from '@/i18n';
import { routerLinkI18n } from '@/i18n/router-link.ts';
import { isSameOriginPath } from '@/infrastructure/utils/same-origin-path.ts';
import { usePageGone } from '@/infrastructure/utils/use-page-gone.ts';

/**
 * Builds the post-login redirect for the view calling it.
 *
 * @returns `{ redirectAfterLogin }`, a promise-returning action a login step calls once a session
 *  is established.
 */
export const usePostLoginRedirect = () => {
    /**
     * Router instance, for the navigations this file performs.
     */
    const router = useRouter();

    /**
     * Current route, read for its params, query and name.
     */
    const route = useRoute();

    /**
     * The currently active locale code.
     */
    const { locale } = useI18n();

    /**
     * Whether the view that asked is gone by the time the answer lands.
     */
    const pageGone = usePageGone();

    /**
     * Navigates to the `?continue=` target when present, in the saved record's language
     * preference otherwise, or plain `Home` when neither applies.
     *
     * The record's language wins over the tab's: the saved preference is what this visitor asked
     * to read, and this is the moment their record joins the session. A `?continue=` deep link
     * keeps its own locale — the page it names wins — and a record with no preference (or one
     * this build does not speak) changes nothing.
     *
     * ROUTING ONLY, deliberately: `localeChoice` is what loads the dictionary (bundle plus any
     * edited overrides) and activates the language, off the `:locale` param this navigates to.
     * Activating it here first would load the bundle alone, and the guard would skip the overrides.
     *
     * A visitor who left the page that asked stays where they are. The one exception is a page for
     * guests only, where somebody signed in has no business: from there they are still moved.
     *
     * @returns A promise resolving once navigation settles, at once when nobody is moved.
     */
    const redirectAfterLogin = () => {
        if (pageGone() && route.meta.access !== 'guest') return Promise.resolve();

        const continueTo = isSameOriginPath(route.query.continue)
            ? route.query.continue
            : undefined;
        // A string, not `{ path }`: the router reads the query and hash out of a string only.
        if (continueTo) return router.push(continueTo);

        const saved = useAccountProfileStore().profile?.locale;
        const target =
            typeof saved === 'string' &&
            saved !== locale.value &&
            supportedLanguages.includes(saved)
                ? routerLinkI18n({ name: 'Home', params: { locale: saved } })
                : routerLinkI18n({ name: 'Home' });

        return router.push(target);
    };

    return { redirectAfterLogin };
};
