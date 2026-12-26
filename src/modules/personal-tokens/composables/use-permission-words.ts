/**
 * @module
 * The words of a permission, as the create form's list, the refusals and the list's chips say
 * them: the subject's name from the module that owns it, the action's from `permission-action`.
 */
import { useI18n } from 'vue-i18n';

/**
 * The two wordings, bound to the current locale.
 */
export const usePermissionWords = () => {
    const i18n = useI18n();

    /**
     * A subject's name, else the subject itself, so one this build does not word still shows.
     *
     * @param subject - the subject as the contract spells it
     */
    const subjectWord = (subject: string): string =>
        i18n.te(`permission-subject.${subject}`)
            ? i18n.t(`permission-subject.${subject}`)
            : subject;

    /**
     * One rule as words, `<subject>: <action>`.
     *
     * @param id - the rule as the contract spells it, `<action>:<Subject>`
     */
    const ruleWords = (id: string): string => {
        const [action = '', subject = ''] = id.split(':', 2);
        return i18n.t('personal-tokens-form.rule-words', {
            subject: subjectWord(subject),
            action: i18n.t(`permission-action.${action}`)
        });
    };

    return { subjectWord, ruleWords };
};
