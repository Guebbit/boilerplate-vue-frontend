/**
 * @module
 * Pinia store (Composition API form) for the enabled OAuth provider list, plus the two pure
 * helpers `Login.vue`/`Signup.vue` need to render one button per provider. The list is a
 * deployment fact, not per-visitor state, so it is fetched once and reused rather than refetched
 * on every mount — see `fetchProviders`.
 */
import { ref } from 'vue';
import { defineStore } from 'pinia';
import { useStructureRestApi } from '@guebbit/vue-toolkit';
import { loadConfig } from '@/infrastructure/config.ts';
import { instance } from '@/infrastructure/http/client.ts';
import { queryClient } from '@/infrastructure/query-client.ts';
import type { StartOAuthLoginParams } from '@types';
import { REDIRECT_QUERY_ENUMS } from '@api/route-hints';

/**
 * The closed set of codes the backend's OAuth callback redirects with in `?error=`, read from the
 * contract (`x-redirect-query`). Lives here, not in the view: a component does not import the
 * contract's tables.
 */
export const OAUTH_CALLBACK_ERRORS = REDIRECT_QUERY_ENUMS.completeOAuthLogin.error;

/**
 * Display names for the providers this app knows about. A name absent here still renders — see
 * {@link providerLabel} — this only overrides the ones a bare capitalization gets wrong (`GitHub`,
 * not `Github`).
 */
const PROVIDER_LABELS: Record<string, string> = {
    github: 'GitHub'
};

/**
 * The button label for one provider — an override from {@link PROVIDER_LABELS}, or the registry
 * name capitalized.
 *
 * @param provider - Registry key, e.g. `'google'`.
 * @returns A display name, e.g. `'Google'`.
 */
export const providerLabel = (provider: string): string =>
    PROVIDER_LABELS[provider] ?? provider.charAt(0).toUpperCase() + provider.slice(1);

/**
 * The URL a login button points at — a real navigation target, not an API call: the redirect
 * dance needs an actual top-level browser navigation to reach the provider's consent screen and
 * come back with cookies set, which neither a `RouterLink` nor an axios call can do. This is why
 * the query is built by hand rather than through `startOAuthLogin` itself — the generated
 * function's own docblock says it is "not called programmatically" — keyed by its
 * `StartOAuthLoginParams` regardless, so a rename of a param breaks this build instead of
 * silently building the wrong URL.
 *
 * The prefix is read off the axios instance rather than `import.meta.env`, same reasoning as
 * `resolveImageUrl` — it follows the e2e shard runner's `__APP_CONFIG` override, a runtime value
 * a build-time env read can't see.
 *
 * @param provider - Registry key, e.g. `'google'`.
 * @param options - Both optional, both saved by the backend for the round trip:
 *  `continueTo` is a same-origin path to send the browser back to once login completes (the OAuth
 *  equivalent of the password-login flow's own `?continue=`, checked by
 *  `isSameOriginPath` in `infrastructure/utils/same-origin-path.ts`); `locale` is the
 *  language the visitor is reading, so a login with nowhere to return to still comes back in it.
 * @returns The backend's start-login URL for that provider.
 */
export const oauthStartUrl = (
    provider: string,
    options: { continueTo?: string; locale?: string } = {}
): string => {
    const startParameters = {
        continue: options.continueTo,
        locale: options.locale
    } satisfies StartOAuthLoginParams;
    const parameters = new URLSearchParams(
        Object.entries(startParameters).filter((entry): entry is [string, string] =>
            Boolean(entry[1])
        )
    );
    const query = parameters.size > 0 ? `?${parameters.toString()}` : '';
    return `${instance.defaults.baseURL ?? ''}/account/oauth/${provider}${query}`;
};

/**
 * The enabled OAuth providers — `Login.vue`/`Signup.vue` render one button per name, and render
 * none at all when the list is empty (no provider configured on this deployment).
 */
export const useAccountOAuthProvidersStore = defineStore('account-oauth-providers', () => {
    /**
     * The toolkit's REST slice for this store: the loading flag and the `fetchAny` wrapper
     * every action below goes through.
     */
    const { loading, fetchAny } = useStructureRestApi({
        resourceKey: 'account-oauth-providers',
        queryClient
    });

    /** The enabled provider names, e.g. `['google', 'github']` — empty until loaded. */

    /**
     * OAuth provider ids this build offers.
     */
    const providers = ref<string[]>([]);

    /** Whether {@link fetchProviders} has already resolved successfully once. */

    /**
     * Whether the provider list has been fetched, so it is fetched once.
     */
    const loaded = ref(false);

    /**
     * Loads the provider list, once — a later call is a no-op that resolves with the cached
     * list. Failures are swallowed rather than surfaced as a toast: a login page working with no
     * OAuth buttons is a fine degraded state, and `loaded` stays `false` so the NEXT mount tries
     * again instead of caching a transient failure as "no providers, forever".
     *
     * @returns A promise resolving with the provider names.
     */
    const fetchProviders = () => {
        if (loaded.value) return Promise.resolve(providers.value);
        return fetchAny(() =>
            loadConfig().then((config) => {
                // A failed read leaves `loaded` false, so the next mount asks again.
                if (!config) return providers.value;
                providers.value = config.oauthProviders;
                loaded.value = true;
                return providers.value;
            })
        ).catch(() => providers.value);
    };

    return {
        providers,
        loading,
        fetchProviders
    };
});
