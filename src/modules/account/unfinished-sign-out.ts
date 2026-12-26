/**
 * @module
 * A sign-out on the screen: the layout's loader while the server is asked, and, when it did not
 * confirm, the page taken away and a window that offers to try again. The window comes before the
 * way to Home, which may not have been loaded yet when there is no network.
 *
 * @see docs/modules/account.md#unfinished-sign-out
 */
import { watch } from 'vue';
import type { Router } from 'vue-router';
import { useCoreStore } from '@guebbit/vue-toolkit';
import { logout as apiLogout } from '@api';
import { translate } from '@/i18n';
import { routerLinkI18n } from '@/i18n/router-link.ts';
import { useSessionStore } from '@/infrastructure/session.ts';
import { singleFlight } from '@/infrastructure/utils/single-flight.ts';
import { useDialogStore } from '@/ui/dialog.ts';

/**
 * Takes the page off the screen until the app lands on the next one.
 *
 * @param router - The app's router.
 */
export const hidePageUntilNext = (router: Router): void => {
    const session = useSessionStore();
    session.isEnding = true;
    // `afterEach` returns its own remover: https://router.vuejs.org/api/interfaces/Router.html#afterEach
    const stop = router.afterEach((_to, _from, failure) => {
        if (failure) return;
        stop();
        session.isEnding = false;
    });
};

/**
 * Blocks the screen with the layout's loader while a sign-out is asked for. Not for one that may
 * ask for the password first: the question would open over a blocked screen.
 *
 * @param call - The sign-out under way.
 * @returns The same outcome, once the loader is gone.
 */
export const whileSigningOut = (call: Promise<void>): Promise<void> => {
    const core = useCoreStore();
    core.setLoading('core', true);
    return call.finally(() => {
        core.setLoading('core', false);
    });
};

/**
 * Says that the sign-out did not finish and tries again as often as asked, then goes Home: on a
 * fresh page when a new try works, in this page otherwise. Does nothing when there is nothing to
 * finish (the password question was closed, the session ended by itself, somebody signed in) or
 * while its window is already up.
 *
 * @param router - The app's router.
 * @param isEverywhere - The sign-out was for every device: a new try can end this one only.
 * @returns A promise resolving once the person has answered, `undefined` for a dropped repeat; it
 *  never rejects.
 */
export const offerToFinishSignOut = singleFlight((router: Router, isEverywhere = false) => {
    const session = useSessionStore();
    if (!session.unconfirmedEnd) return Promise.resolve();
    hidePageUntilNext(router);

    const ask = (): Promise<unknown> => {
        // Built here: on a direct visit the router sets the language only with its first page.
        // `force`: Home may be the address on screen already.
        const home = routerLinkI18n({ name: 'Home', force: true });
        // The next person signed in, in another tab: a new try would sign them out.
        if (!session.unconfirmedEnd) return router.push(home);
        const dialogs = useDialogStore();
        const stop = watch(() => session.unconfirmedEnd, dialogs.declineAll);
        return dialogs
            .confirm({
                title: translate('unfinished-sign-out.title'),
                message: translate(
                    isEverywhere
                        ? 'unfinished-sign-out.message-everywhere'
                        : 'unfinished-sign-out.message'
                ),
                confirmLabel: translate('generic.retry'),
                cancelLabel: translate('unfinished-sign-out.button-leave')
            })
            .finally(stop)
            .then((again) =>
                again
                    ? // The call alone, not the store's `logout`: nothing is left to clear here.
                      whileSigningOut(apiLogout()).then(() => {
                          // Somebody signed in meanwhile, in another tab: the way Home loads their
                          // own fresh page, so no load from here.
                          if (!session.unconfirmedEnd) return router.push(home);
                          location.replace(router.resolve(home).href);
                      }, ask)
                    : router.push(home)
            );
    };

    return (
        router
            // On a direct visit to `/logout` the words and the window arrive with the first page.
            .isReady()
            .then(ask)
            .then(() => undefined)
            // A failed navigation opens the error page (`router.onError`), which says why.
            .catch(() => undefined)
    );
});
