/**
 * @module
 * `local/submit-button`: a button is never greyed out because the form is invalid.
 *
 * Sources: WIG:45 and WIG:46; GOV.UK (avoid disabled buttons); Shopify Polaris, button
 * https://shopify.dev/docs/api/app-home/polaris-web-components/actions/button. A grey Save gives
 * no reason; a pressable Save that shows every error on the first press does.
 *
 * Refuses a `:disabled` on `v-btn` / `button` whose expression reads `isValid`. It does NOT ask
 * for `:loading` (a spinner is optional), and a button greyed while nothing changed or while a
 * request is in flight (`!isDirty`, `loading`) stays allowed.
 */
import { ESLintUtils } from '@typescript-eslint/utils';
import { findAttribute, forEachElement, tagOf, type TemplateElement } from './template-elements';

/** `RuleCreator`'s two type parameters: this rule takes no options. */
type Options = [];

/** The rule's one message id. */
type MessageIds = 'disabledOnValidity';

/** The buttons the rule reads. */
const BUTTON_TAGS = new Set(['v-btn', 'button']);

/** Keys that point away from the expression itself: back up the tree, or at a position. */
const NOT_CHILDREN = new Set(['parent', 'loc', 'range']);

/** Whether `node` or anything under it names `isValid` (`isValid`, `form.isValid.value`). */
const readsIsValid = (node: unknown): boolean => {
    if (Array.isArray(node)) return node.some((child) => readsIsValid(child));
    if (typeof node !== 'object' || node === null) return false;
    if ('type' in node && node.type === 'Identifier' && 'name' in node && node.name === 'isValid')
        return true;
    return Object.entries(node).some(
        ([key, child]) => !NOT_CHILDREN.has(key) && readsIsValid(child)
    );
};

/** Reports a button greyed out by the form's validity. */
export const submitButton = ESLintUtils.RuleCreator((name) => `docs/build/design-lint.md#${name}`)<
    Options,
    MessageIds
>({
    name: 'submit-button',
    meta: {
        type: 'problem',
        docs: { description: 'Refuse a button disabled while the form is invalid.' },
        schema: [],
        messages: {
            disabledOnValidity:
                'A button greyed out by `isValid` gives no reason. Leave it pressable: the first press shows every error and focuses the first.'
        },
        defaultOptions: []
    },
    create: (context) => {
        /** One element's check. */
        const checkElement = (element: TemplateElement): void => {
            if (!BUTTON_TAGS.has(tagOf(element))) return;
            const disabled = findAttribute(element, 'disabled');
            if (disabled?.directive && readsIsValid(disabled.value?.expression))
                context.report({ loc: disabled.loc, messageId: 'disabledOnValidity' });
        };
        return forEachElement(context, checkElement);
    }
});
