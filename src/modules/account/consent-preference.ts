/**
 * @module
 * Saves a signed-in person's answer about statistics to their account: the banner's buttons, also
 * when the footer's "Privacy choices" link reopened it. Not in the profile store, which exists only
 * once a page has asked for the profile: a press must be saved on any page.
 */
import { useNotificationsStore } from '@guebbit/vue-toolkit';
import { updateAccount as apiUpdateAccount } from '@api';
import { useAnalyticsConsentStore } from '@/infrastructure/analytics-consent.ts';
import { forgetEtag } from '@/infrastructure/http/etag.ts';
import { useSessionStore } from '@/infrastructure/session.ts';
import { notifyErrorMessages } from '@/infrastructure/utils/errors.ts';
import { warn } from '@/infrastructure/utils/logger.ts';
import { useAccountProfileStore } from './stores/profile.ts';

/**
 * Saves one answer. An answer that lands after the person left is dropped. A save that failed is
 * said, and the question comes back.
 *
 * @param granted - `true` for Accept, `false` for Decline.
 */
const saveAnswer = (granted: boolean): void => {
    const consent = useAnalyticsConsentStore();
    const session = useSessionStore();
    const asked = session.viewer?.id;
    // The last press wins, as for the language (`locale-preference.ts`): no `If-Match`.
    forgetEtag('/account');
    apiUpdateAccount({ analyticsConsent: granted }).then(
        () => {
            if (session.viewer?.id !== asked) return;
            consent.setAccountChoice(granted);
            consent.syncTracker();
            // A profile page holds the record: it must show what was just saved.
            const account = useAccountProfileStore();
            if (account.profile)
                return account
                    .fetchProfile(true)
                    .catch((error: unknown) => warn('the profile was not read again', error));
        },
        (error: unknown) => {
            if (session.viewer?.id !== asked) return;
            notifyErrorMessages(useNotificationsStore().addMessage, error);
            consent.reopen();
        }
    );
};

/**
 * Listens to the banner's two buttons for as long as the app runs. Called once, at boot. A guest's
 * press is the consent store's own: it writes the cookie.
 */
export const saveConsentAnswers = (): void => {
    const consent = useAnalyticsConsentStore();
    // Pinia: runs after every action of the store. https://pinia.vuejs.org/core-concepts/actions.html#Subscribing-to-actions
    consent.$onAction(({ name, after }) => {
        if ((name !== 'grant' && name !== 'deny') || !useSessionStore().isAuth) return;
        after(() => {
            consent.expectAccountAnswer();
            saveAnswer(name === 'grant');
        });
    });
};
