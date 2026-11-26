/**
 * @module
 * `local/navigation-is-a-link`: going to another page is a link, not a click handler.
 *
 * Sources: WIG:19 and WIG:98 (Vercel Web Interface Guidelines, `command.md` at
 * https://github.com/vercel-labs/web-interface-guidelines/blob/434b7f91364665f2f733b310ec54809bf8f37937/command.md).
 * A link opens in a new tab, takes Cmd/middle-click and shows its address; a button that calls
 * `router.push` does none of that.
 *
 * Refuses an `@click` whose handler only calls `router.push(…)` / `router.replace(…)`: written
 * inline, as an arrow function, or as a function of the same SFC whose body is that one call.
 * Use `:to` on the element. Suggestions only, never an autofix, and only for the inline form.
 */
import { ESLintUtils } from '@typescript-eslint/utils';
import {
    findListener,
    forEachElement,
    type ExpressionNode,
    type TemplateElement
} from './template-elements';

/** `RuleCreator`'s two type parameters: this rule takes no options. */
type Options = [];

/** The rule's message ids. */
type MessageIds = 'useLink' | 'addTo';

/** A node read as plain data: the fields the rule follows. */
type Node = ExpressionNode & Record<string, unknown>;

/** What a navigation call is made of. */
interface Navigation {
    method: 'push' | 'replace';
    /** The call's first argument, as the node it is. */
    target: Node | undefined;
    argumentCount: number;
}

/** Whether `value` is a parser node. */
const isNode = (value: unknown): value is Node =>
    typeof value === 'object' &&
    value !== null &&
    'type' in value &&
    typeof value.type === 'string';

/** The names `router` goes by in a template or a script. */
const ROUTER_NAMES = new Set(['router', '$router']);

/** `router.push(…)` / `router.replace(…)` (awaited or not) as a {@link Navigation}, else `undefined`. */
const asNavigation = (node: unknown): Navigation | undefined => {
    if (!isNode(node)) return undefined;
    if (node.type === 'AwaitExpression') return asNavigation(node.argument);
    if (node.type !== 'CallExpression' || !isNode(node.callee)) return undefined;
    const { callee } = node;
    if (callee.type !== 'MemberExpression' || callee.computed === true) return undefined;
    const { object, property } = callee;
    if (!isNode(object) || object.type !== 'Identifier' || !ROUTER_NAMES.has(String(object.name)))
        return undefined;
    if (!isNode(property) || (property.name !== 'push' && property.name !== 'replace'))
        return undefined;
    const callArguments = Array.isArray(node.arguments) ? (node.arguments as unknown[]) : [];
    return {
        method: property.name,
        target: isNode(callArguments[0]) ? callArguments[0] : undefined,
        argumentCount: callArguments.length
    };
};

/**
 * The one expression a function body is made of: `() => x`, `() => { x; }`, `() => { return x; }`.
 * `undefined` for anything longer.
 */
const soleExpression = (function_: Node): unknown => {
    const { body } = function_;
    if (!isNode(body)) return undefined;
    if (body.type !== 'BlockStatement') return body;
    const statements = Array.isArray(body.body) ? (body.body as unknown[]) : [];
    const [only] = statements;
    if (statements.length !== 1 || !isNode(only)) return undefined;
    return only.type === 'ReturnStatement' ? only.argument : only.expression;
};

/** The node types that are a function. */
const FUNCTION_TYPES = new Set([
    'ArrowFunctionExpression',
    'FunctionExpression',
    'FunctionDeclaration'
]);

/** Whether `node` is a function (arrow, expression or declaration). */
const isFunction = (node: unknown): node is Node => isNode(node) && FUNCTION_TYPES.has(node.type);

/** The top-level function of the script called `name`, if any. */
const findFunction = (program: { body: unknown[] }, name: string): Node | undefined => {
    for (const statement of program.body) {
        if (!isNode(statement)) continue;
        if (
            statement.type === 'FunctionDeclaration' &&
            isNode(statement.id) &&
            statement.id.name === name
        )
            return statement;
        if (statement.type !== 'VariableDeclaration' || !Array.isArray(statement.declarations))
            continue;
        for (const declarator of statement.declarations as unknown[]) {
            if (
                isNode(declarator) &&
                isNode(declarator.id) &&
                declarator.id.name === name &&
                isFunction(declarator.init)
            )
                return declarator.init;
        }
    }
    return undefined;
};

/** Reports a click that only navigates. */
export const navigationIsALink = ESLintUtils.RuleCreator(
    (name) => `docs/build/design-lint.md#${name}`
)<Options, MessageIds>({
    name: 'navigation-is-a-link',
    meta: {
        type: 'problem',
        hasSuggestions: true,
        docs: {
            description: 'Refuse a click handler whose only job is `router.push` or `replace`.'
        },
        schema: [],
        messages: {
            useLink:
                'A click that only calls `router.{{ method }}` is a link: use `:to`, so Cmd/middle-click and the address work.',
            addTo: 'Replace `@click` with `:to`.'
        },
        defaultOptions: []
    },
    create: (context) => {
        const { sourceCode } = context;

        /** What a click handler does, when all it does is navigate. */
        const navigationOf = (
            handler: Node
        ): { navigation: Navigation; inline: boolean } | undefined => {
            if (handler.type === 'VOnExpression') {
                const body = Array.isArray(handler.body) ? (handler.body as unknown[]) : [];
                const [only] = body;
                if (body.length !== 1 || !isNode(only)) return undefined;
                const navigation = asNavigation(only.expression);
                return navigation && { navigation, inline: true };
            }
            if (FUNCTION_TYPES.has(handler.type)) {
                const navigation = asNavigation(soleExpression(handler));
                return navigation && { navigation, inline: false };
            }
            if (handler.type === 'Identifier' && typeof handler.name === 'string') {
                const found = findFunction(sourceCode.ast, handler.name);
                const navigation = found && asNavigation(soleExpression(found));
                return navigation && { navigation, inline: false };
            }
            return undefined;
        };

        /** One element's check. */
        const checkElement = (element: TemplateElement): void => {
            const click = findListener(element, 'click');
            const handler = click?.value?.expression;
            if (!click || !isNode(handler)) return;
            const found = navigationOf(handler);
            if (!found) return;
            const { navigation } = found;
            const target = navigation.target && sourceCode.text.slice(...navigation.target.range);
            // The value sits in double quotes: a target holding one cannot be written back.
            const canSuggest =
                found.inline && navigation.argumentCount === 1 && target && !target.includes('"');
            context.report({
                loc: click.loc,
                messageId: 'useLink',
                data: { method: navigation.method },
                suggest: canSuggest
                    ? [
                          {
                              messageId: 'addTo',
                              fix: (fixer) =>
                                  fixer.replaceTextRange(
                                      click.range,
                                      `:to="${target}"${navigation.method === 'replace' ? ' replace' : ''}`
                                  )
                          }
                      ]
                    : []
            });
        };
        return forEachElement(context, checkElement);
    }
});
