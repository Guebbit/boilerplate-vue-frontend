/**
 * @module
 * `local/field-autofill`: a text field says what it is, so the browser and the password manager
 * can fill it and the keyboard fits.
 *
 * Sources: WIG:39, WIG:40, WIG:43 and WIG:48 (Vercel Web Interface Guidelines, `command.md` at
 * https://github.com/vercel-labs/web-interface-guidelines/blob/434b7f91364665f2f733b310ec54809bf8f37937/command.md).
 *
 * Findings, on `input` (text-like types), `v-text-field`, `v-autocomplete`, `v-combobox` and
 * `v-otp-input`:
 * - `missingAutocomplete`: no `autocomplete` (a token, or `off` to say "do not fill").
 * - `missingName`: no `name`. Autofill and password managers key on it.
 * - `emailType` / `telType`: the `email` / `tel` token without `type="email"` / `type="tel"`.
 * - `codeInputmode`: `one-time-code` without `inputmode="numeric"` (or `decimal`), or with another value.
 * - `spellcheck`: an `email`, `username` or `one-time-code` token without `spellcheck="false"`, or with another value.
 *
 * An element that spreads `v-bind="props"`, or binds a value the rule cannot read, is skipped for
 * the checks that value would answer. Suggestions only, never an autofix: `eslint --fix` in
 * lint-staged would otherwise rewrite frozen hits in every file someone touches.
 */
import { ESLintUtils } from '@typescript-eslint/utils';
import type { TSESLint } from '@typescript-eslint/utils';
import {
    appendPoint,
    findAttribute,
    forEachElement,
    spreadsAttributes,
    staticValue,
    tagOf,
    type TemplateAttribute,
    type TemplateElement
} from './template-elements';

/** `RuleCreator`'s two type parameters: this rule takes no options. */
type Options = [];

/** The rule's message ids. */
type MessageIds =
    | 'missingAutocomplete'
    | 'missingName'
    | 'emailType'
    | 'telType'
    | 'codeInputmode'
    | 'spellcheck'
    | 'addAutocompleteOff'
    | 'addType'
    | 'addInputmode'
    | 'addSpellcheck';

/** The Vuetify fields that render a text input. */
const FIELD_TAGS = new Set(['v-text-field', 'v-autocomplete', 'v-combobox', 'v-otp-input']);

/** The `<input type>` values that take typed text; any other type is not a text field. */
const TEXT_TYPES = new Set(['text', 'email', 'tel', 'url', 'search', 'password', 'number']);

/** Tokens whose value a spell checker would only mangle. */
const NO_SPELLCHECK_TOKENS = new Set(['email', 'username', 'one-time-code']);

/** Whether the element is a text field this rule covers. */
const isTextField = (element: TemplateElement): boolean => {
    const tag = tagOf(element);
    if (FIELD_TAGS.has(tag)) return true;
    if (tag !== 'input') return false;
    const type = findAttribute(element, 'type');
    // A bound `:type` could be anything: the rule cannot tell, so it stays out.
    if (type && staticValue(type) === undefined) return false;
    return TEXT_TYPES.has(staticValue(type) ?? 'text');
};

/**
 * Whether a static attribute holds a value outside `allowed`. A bound value (`:inputmode`) could be
 * anything, so the rule cannot judge it and lets it be.
 */
const isWrongValue = (attribute: TemplateAttribute, allowed: readonly string[]): boolean => {
    const value = staticValue(attribute);
    return value !== undefined && !allowed.includes(value);
};

/** A suggestion that appends one attribute to the element's start tag. */
const append = (
    element: TemplateElement,
    messageId: MessageIds,
    attribute: string,
    data?: Record<string, string>
): TSESLint.ReportSuggestionArray<MessageIds> => [
    {
        messageId,
        data,
        fix: (fixer) => fixer.insertTextAfterRange([0, appendPoint(element)], ` ${attribute}`)
    }
];

/** Reports a text field that does not say what it is. */
export const fieldAutofill = ESLintUtils.RuleCreator((name) => `docs/build/design-lint.md#${name}`)<
    Options,
    MessageIds
>({
    name: 'field-autofill',
    meta: {
        type: 'problem',
        hasSuggestions: true,
        docs: { description: 'Refuse a text field that does not declare autocomplete and name.' },
        schema: [],
        messages: {
            missingAutocomplete:
                'A text field declares `autocomplete`: a token (`email`, `new-password`…), or `off` when it must not be filled.',
            missingName: 'A text field declares `name`: autofill and password managers key on it.',
            emailType:
                'An `email` field needs `type="email"`, so the phone shows the right keyboard.',
            telType: 'A `tel` field needs `type="tel"`, so the phone shows the dial pad.',
            codeInputmode:
                'A one-time code needs `inputmode="numeric"`, so the phone shows digits.',
            spellcheck:
                'An email, username or code field needs `spellcheck="false"`: a spell checker only mangles it.',
            addAutocompleteOff: 'Add `autocomplete="off"`.',
            addType: 'Add `type="{{ type }}"`.',
            addInputmode: 'Add `inputmode="numeric"`.',
            addSpellcheck: 'Add `spellcheck="false"`.'
        },
        defaultOptions: []
    },
    create: (context) => {
        /** One text field's checks, in the order the messages list them. */
        // A fix appends an attribute, so it is offered only where the attribute is missing: appending
        // beside a wrong value would write it twice.
        const checkField = (element: TemplateElement): void => {
            if (!isTextField(element)) return;
            const spreads = spreadsAttributes(element);

            const autocomplete = findAttribute(element, 'autocomplete');
            if (!autocomplete && !spreads)
                context.report({
                    loc: element.loc,
                    messageId: 'missingAutocomplete',
                    suggest: append(element, 'addAutocompleteOff', 'autocomplete="off"')
                });
            if (!findAttribute(element, 'name') && !spreads)
                context.report({ loc: element.loc, messageId: 'missingName' });

            const tokens = new Set((staticValue(autocomplete) ?? '').split(/\s+/).filter(Boolean));
            const type = findAttribute(element, 'type');
            // `undefined` when `:type` is bound: unknown, so the type checks are skipped.
            const typeValue = type ? staticValue(type) : 'text';

            if (tokens.has('email') && typeValue !== undefined && typeValue !== 'email')
                context.report({
                    loc: element.loc,
                    messageId: 'emailType',
                    suggest: type
                        ? []
                        : append(element, 'addType', 'type="email"', { type: 'email' })
                });
            if (tokens.has('tel') && typeValue !== undefined && typeValue !== 'tel')
                context.report({
                    loc: element.loc,
                    messageId: 'telType',
                    suggest: type ? [] : append(element, 'addType', 'type="tel"', { type: 'tel' })
                });
            const inputmode = findAttribute(element, 'inputmode');
            const spellcheck = findAttribute(element, 'spellcheck');
            if (
                tokens.has('one-time-code') &&
                !spreads &&
                (!inputmode || isWrongValue(inputmode, ['numeric', 'decimal']))
            )
                context.report({
                    loc: element.loc,
                    messageId: 'codeInputmode',
                    suggest: inputmode ? [] : append(element, 'addInputmode', 'inputmode="numeric"')
                });
            if (
                [...tokens].some((token) => NO_SPELLCHECK_TOKENS.has(token)) &&
                !spreads &&
                (!spellcheck || isWrongValue(spellcheck, ['false']))
            )
                context.report({
                    loc: element.loc,
                    messageId: 'spellcheck',
                    suggest: spellcheck
                        ? []
                        : append(element, 'addSpellcheck', 'spellcheck="false"')
                });
        };

        return forEachElement(context, checkField);
    }
});
