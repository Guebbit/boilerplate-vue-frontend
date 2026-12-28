/**
 * @module
 * Pinia store (Composition API form) for the visitor's connected sign-in providers: the list,
 * connecting one and disconnecting one. A plain ref rather than the record structure — a link has no detail page and
 * is only ever read whole. Not `oauth-providers.ts`: that store holds the deployment's provider list, a
 * public fact, where this one is the signed-in visitor's own.
 */
import { ref } from 'vue';
import { defineStore } from 'pinia';
import { useStructureRestApi } from '@guebbit/vue-toolkit';
import {
    listOAuthLinks as apiListOAuthLinks,
    startOAuthLink as apiStartOAuthLink,
    unlinkOAuthProvider as apiUnlinkOAuthProvider
} from '@api';
import { queryClient } from '@/infrastructure/query-client.ts';
import { createRequestTickets, type RequestClaim } from '@/infrastructure/utils/request-ticket.ts';
import { useResetOnViewerChange } from '@/infrastructure/utils/use-reset-on-viewer-change.ts';
import { orAlreadyDone } from '@/infrastructure/utils/already-done.ts';
import { absentIs } from '@/infrastructure/utils/errors.ts';
import type { OAuthLink } from '@types';
import { useAccountProfileStore } from './profile.ts';

/**
 * Starts connecting a provider to the signed-in account: the server issues a short-lived connect
 * attempt (cookies) and answers the provider's consent URL, which the caller navigates the browser
 * to. A fresh session is required; the shared step-up prompt answers a stale one. Nothing is stored:
 * the account is only linked once the browser comes back through the callback, and the panel
 * re-reads the list then.
 *
 * @param provider - Registry key from `oauthProviders` on `GET /config`, e.g. `'google'`.
 * @param options - Where to land afterwards (a same-origin path) and the visitor's language.
 * @returns A promise resolving with the provider's consent URL.
 * @throws {Error} when the server answers no URL to go to.
 */
export const startProviderLink = (
    provider: string,
    options: { continueTo?: string; locale?: string } = {}
): Promise<string> =>
    apiStartOAuthLink(provider, {
        ...(options.continueTo ? { continue: options.continueTo } : {}),
        ...(options.locale ? { locale: options.locale } : {})
    }).then((data) => {
        const { authorizeUrl } = data;
        if (!authorizeUrl) throw new Error('The server answered no consent URL to connect to.');
        return authorizeUrl;
    });

/**
 * What a disconnect refused with a 404 does: it counts as done when the list no longer has
 * the provider.
 *
 * @param provider - Registry key.
 * @returns The `.catch` handler.
 */
const alreadyUnlinked = (provider: string) => (error: unknown) => {
    if (!absentIs(error, 404)) throw error;
    return orAlreadyDone(
        error,
        () => apiListOAuthLinks(),
        ({ links: linked }) => linked.every((link) => link.provider !== provider)
    );
};

/**
 * The providers linked to the signed-in account. Scoped to `ProfileConnectedAccounts.vue`.
 */
export const useAccountOAuthLinksStore = defineStore('account-oauth-links', () => {
    /**
     * The toolkit's REST slice for this store: the loading flag and the `fetchAny` wrapper
     * every action below goes through.
     */
    const { loading, fetchAny } = useStructureRestApi<OAuthLink, string>({
        resourceKey: 'account-oauth-links',
        queryClient
    });

    /**
     * The linked providers, each with when it was connected. Never carries a provider's own id.
     */
    const links = ref<OAuthLink[]>([]);

    /**
     * Orders the answers that write {@link links}: a slow older answer never lands over a newer
     * one, and a viewer change kills every answer still on the wire for the previous person.
     */
    const tickets = createRequestTickets();

    /**
     * Takes the links out of an answer that carries them (the list read, or an unlink), unless a
     * fresher answer already landed or the person left.
     *
     * @param data - The links envelope the server answered.
     * @param claim - Taken where the request left.
     * @returns The links now held.
     */
    const applyLinks = (
        data: Awaited<ReturnType<typeof apiListOAuthLinks>>,
        claim: RequestClaim
    ) => {
        if (claim()) links.value = data.links;
        return links.value;
    };

    /**
     * Loads the connected providers.
     *
     * @returns A promise resolving with the links.
     */
    const fetchLinks = () =>
        fetchAny(() => {
            const claim = tickets.take();
            return apiListOAuthLinks().then((data) => applyLinks(data, claim));
        });

    /**
     * Disconnects one provider. The answer is the links the account still has, so the list is
     * taken from it with no second read. The server asks for a fresh session; the shared step-up
     * prompt answers that, so nothing here handles it. The write changes the user record and drops
     * the tag held for `/account` (`infrastructure/http/etag.ts`), so the profile is read again.
     *
     * @param provider - Registry key from {@link fetchLinks}, e.g. `'google'`.
     * @returns A promise resolving with the links left, once the profile is fresh.
     */
    const unlinkProvider = (provider: string) =>
        fetchAny(() => {
            const claim = tickets.take();
            return apiUnlinkOAuthProvider(provider)
                .catch(alreadyUnlinked(provider))
                .then((data) => applyLinks(data, claim))
                .then((left) =>
                    useAccountProfileStore()
                        .fetchProfile(true)
                        .then(() => left)
                );
        });

    /**
     * Forgets the previous person's links and any answer still on the wire for them.
     */
    useResetOnViewerChange(() => {
        links.value = [];
        tickets.reset();
    });

    return { links, loading, fetchLinks, unlinkProvider };
});
