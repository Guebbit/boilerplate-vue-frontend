/**
 * @module
 * Switching the app's language: the one routing step, and the label of each choice. The language
 * menu in the bar and the language entries in the phone drawer both use it.
 */
import { useRoute, useRouter } from 'vue-router';
import { useI18n } from 'vue-i18n';
import { supportedLanguages } from '@/i18n';
import { languageLabel } from '@/i18n/language-label.ts';
import { isDraftLanguage } from '@/infrastructure/locale-overrides.ts';
import { sessionCredential } from '@/infrastructure/session.ts';

/**
 * The choices, the active one, and the action. Call it from `setup`.
 *
 * `switchLanguage` re-enters the current route under the new locale.
 *
 * ROUTING ONLY: `localeChoice` loads the dictionary and activates the language, both off the
 * `:locale` param it is handed. It clears no cache: a screen whose server text must follow the
 * language reads it again itself.
 *
 * The credential's `persistLocale` is deliberately NOT awaited: the page must be in the new language
 * before the account endpoint has answered, and a failed write must not un-switch it. The module
 * that owns the sign-in remembers the choice for whoever can have one remembered; this does not
 * know whether anyone is signed in, nor whether a build has such a module.
 *
 * @returns The language codes, the active one, a choice's label, whether a choice is a draft, and
 *  the switch.
 */
export const useLanguageSwitch = () => {
    const router = useRouter();

    const route = useRoute();

    /**
     * `te` (its "does this key exist" check) is read off the instance directly, so it stays
     * bound to it instead of floating as an unbound method reference.
     */
    const i18n = useI18n();

    const { t, locale } = i18n;

    /**
     * Re-enters the current route under the new locale.
     *
     * @param newLocale - Locale code picked by the user, e.g. `it`.
     * @returns A promise resolving once the router settles: on the same route with the new
     *  locale, or on `/` (locale recalculated) if that navigation fails.
     */
    const switchLanguage = (newLocale: string) => {
        /**
         * A draft is previewed for this session only, never saved as the account's language
         * (mail and the next sign-in would follow it).
         */
        // eslint-disable-next-line @typescript-eslint/no-floating-promises -- persistLocale never rejects (a failed save is dropped)
        if (!isDraftLanguage(newLocale)) void sessionCredential()?.persistLocale?.(newLocale);
        return (
            router
                .replace({
                    params: { ...route.params, locale: newLocale },
                    query: route.query
                })
                // if it fails: go home (with locale recalc)
                .catch(() => router.push('/'))
        );
    };

    /**
     * What a choice is called, in the active language.
     *
     * @param choice - a code from `supportedLanguages`
     */
    const choiceLabel = (choice: string) =>
        languageLabel(choice, locale.value, { t: (key) => t(key), te: (key) => i18n.te(key) });

    return {
        languages: supportedLanguages,
        locale,
        choiceLabel,
        isDraft: isDraftLanguage,
        switchLanguage
    };
};
