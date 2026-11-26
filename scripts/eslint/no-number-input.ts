/**
 * @module
 * `local/no-number-input`: a number is typed into a text field with a numeric keypad, never
 * `type="number"`.
 *
 * Source: GOV.UK, "why the GOV.UK Design System team changed the input type for numbers"
 * https://technology.blog.gov.uk/2020/02/24/why-the-gov-uk-design-system-team-changed-the-input-type-for-numbers/
 * (also WIG:40). `type="number"` scrolls its value on a wheel, accepts `e`, and is announced
 * badly. `type="text" inputmode="numeric"` has none of that.
 *
 * `v-number-input` is allowed: Vuetify renders it as a text field with `inputmode="decimal"`
 * (`node_modules/vuetify/lib/components/VNumberInput/VNumberInput.js`), not `type="number"`.
 * Suggestions only, never an autofix.
 */
import { ESLintUtils } from '@typescript-eslint/utils';
import {
    findAttribute,
    forEachElement,
    staticValue,
    tagOf,
    type TemplateElement
} from './template-elements';

/** `RuleCreator`'s two type parameters: this rule takes no options. */
type Options = [];

/** The rule's message ids. */
type MessageIds = 'numberInput' | 'useNumericText';

/** The tags that take a native `type`. */
const TYPED_TAGS = new Set(['input', 'v-text-field']);

/** Reports `type="number"`. */
export const noNumberInput = ESLintUtils.RuleCreator((name) => `docs/build/design-lint.md#${name}`)<
    Options,
    MessageIds
>({
    name: 'no-number-input',
    meta: {
        type: 'problem',
        hasSuggestions: true,
        docs: {
            description: 'Refuse `type="number"`; use a text input with `inputmode="numeric"`.'
        },
        schema: [],
        messages: {
            numberInput:
                '`type="number"` scrolls on a wheel and accepts `e`. Use `type="text" inputmode="numeric"`.',
            useNumericText: 'Use `type="text" inputmode="numeric"`.'
        },
        defaultOptions: []
    },
    create: (context) => {
        /** One element's check. */
        const checkElement = (element: TemplateElement): void => {
            if (!TYPED_TAGS.has(tagOf(element))) return;
            const type = findAttribute(element, 'type');
            if (!type || staticValue(type) !== 'number') return;
            const hasInputmode = findAttribute(element, 'inputmode') !== undefined;
            context.report({
                loc: type.loc,
                messageId: 'numberInput',
                suggest: [
                    {
                        messageId: 'useNumericText',
                        fix: (fixer) =>
                            fixer.replaceTextRange(
                                type.range,
                                hasInputmode ? 'type="text"' : 'type="text" inputmode="numeric"'
                            )
                    }
                ]
            });
        };
        return forEachElement(context, checkElement);
    }
});
