/**
 * @module
 * The notice every form shows on a refused send ("Please fix the highlighted form errors"), and
 * when it goes: the form is sent again, the page is left, or the dialog around it closes. Never by a timer,
 * which would take it away from a slow reader (WCAG 2.2.1); the fields keep their own errors.
 * https://www.w3.org/WAI/WCAG22/Understanding/timing-adjustable.html
 */
import { useNotificationsStore } from '@guebbit/vue-toolkit';
import { translate } from '@/i18n';

/** Hides the form notice, whichever form raised it. Every other toast stays. */
export const hideFormNotice = (): void => {
    const { messages, hideMessage } = useNotificationsStore();
    const notice = translate('generic.fix-errors');
    for (const { id, message } of messages) if (message === notice) hideMessage(id);
};
