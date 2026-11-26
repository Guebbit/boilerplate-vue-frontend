/**
 * @module
 * `local/img-dimensions`: an image reserves its box before it loads, so the page does not jump.
 *
 * Source: WIG:80 (Vercel Web Interface Guidelines, `command.md` at
 * https://github.com/vercel-labs/web-interface-guidelines/blob/434b7f91364665f2f733b310ec54809bf8f37937/command.md).
 *
 * - `<img>` needs `width` and `height`.
 * - `<v-img>` needs an `aspect-ratio`, or both `width` and `height`.
 *
 * An element that spreads `v-bind="props"` is skipped: the rule cannot see what it carries.
 */
import { ESLintUtils } from '@typescript-eslint/utils';
import {
    findAttribute,
    forEachElement,
    spreadsAttributes,
    tagOf,
    type TemplateElement
} from './template-elements';

/** `RuleCreator`'s two type parameters: this rule takes no options. */
type Options = [];

/** The rule's two message ids. */
type MessageIds = 'imgSize' | 'vImgSize';

/** Reports an image with no reserved box. */
export const imgDimensions = ESLintUtils.RuleCreator((name) => `docs/build/design-lint.md#${name}`)<
    Options,
    MessageIds
>({
    name: 'img-dimensions',
    meta: {
        type: 'problem',
        docs: { description: 'Refuse an image that does not reserve its box.' },
        schema: [],
        messages: {
            imgSize:
                'An `<img>` needs `width` and `height`, so the page does not jump when it loads.',
            vImgSize:
                'A `<v-img>` needs an `aspect-ratio`, or both `width` and `height`, so the page does not jump when it loads.'
        },
        defaultOptions: []
    },
    create: (context) => {
        /** One element's check. */
        const checkElement = (element: TemplateElement): void => {
            const tag = tagOf(element);
            if ((tag !== 'img' && tag !== 'v-img') || spreadsAttributes(element)) return;
            const sized =
                findAttribute(element, 'width') !== undefined &&
                findAttribute(element, 'height') !== undefined;
            if (tag === 'img' && !sized) context.report({ loc: element.loc, messageId: 'imgSize' });
            if (tag === 'v-img' && !sized && !findAttribute(element, 'aspect-ratio'))
                context.report({ loc: element.loc, messageId: 'vImgSize' });
        };
        return forEachElement(context, checkElement);
    }
});
