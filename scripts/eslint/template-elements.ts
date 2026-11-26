/**
 * @module
 * What the UI-guideline rules read from a `vue-eslint-parser` template: elements, their
 * attributes, and the one visitor hook that walks them.
 *
 * Shared by `field-autofill`, `no-number-input`, `submit-button`, `navigation-is-a-link` and
 * `img-dimensions`. Each rule keeps its own checks; this file only names the parser's shapes.
 */
import type { TSESLint, TSESTree } from '@typescript-eslint/utils';

/** A node of an expression inside a directive: only the fields a rule walks. */
export interface ExpressionNode {
    type: string;
    range: TSESTree.Range;
    [key: string]: unknown;
}

/** A `vue-eslint-parser` attribute: static (`type="email"`) or a directive (`:type`, `@click`). */
export interface TemplateAttribute {
    directive: boolean;
    loc: TSESTree.SourceLocation;
    range: TSESTree.Range;
    key: {
        name: string | { name: string };
        argument?: { name?: string } | null;
    };
    value: { value?: string; expression?: ExpressionNode | null } | null;
}

/** A `vue-eslint-parser` element, with the part of its start tag the rules read. */
export interface TemplateElement {
    name: string;
    rawName: string;
    loc: TSESTree.SourceLocation;
    startTag: { range: TSESTree.Range; attributes: TemplateAttribute[] };
}

/** The element's tag in kebab case (`VTextField` and `v-text-field` are the same tag). */
export const tagOf = (element: TemplateElement): string =>
    element.rawName.replaceAll(/(?<!^)([A-Z])/g, '-$1').toLowerCase();

/** The directive name (`on`, `bind`…), or `undefined` for a static attribute. */
const directiveName = (attribute: TemplateAttribute): string | undefined =>
    attribute.directive && typeof attribute.key.name === 'object'
        ? attribute.key.name.name
        : undefined;

/** The attribute's name: `click` for `@click`, `type` for `:type` and for `type="…"`. */
const argumentOf = (attribute: TemplateAttribute): string | undefined =>
    attribute.directive
        ? attribute.key.argument?.name
        : typeof attribute.key.name === 'string'
          ? attribute.key.name
          : undefined;

/** The element's attribute `name`, static or bound (`:name`); `v-on` and other directives never match. */
export const findAttribute = (
    element: TemplateElement,
    name: string
): TemplateAttribute | undefined =>
    element.startTag.attributes.find((attribute) => {
        const directive = directiveName(attribute);
        return (directive === undefined || directive === 'bind') && argumentOf(attribute) === name;
    });

/** The element's `@event` / `v-on:event` listener, if it has one. */
export const findListener = (
    element: TemplateElement,
    event: string
): TemplateAttribute | undefined =>
    element.startTag.attributes.find(
        (attribute) => directiveName(attribute) === 'on' && argumentOf(attribute) === event
    );

/** The attribute's value when it is a plain string (`type="email"`); `undefined` for a binding. */
export const staticValue = (attribute: TemplateAttribute | undefined): string | undefined =>
    attribute && !attribute.directive ? (attribute.value?.value ?? '') : undefined;

/** Whether the element spreads an object (`v-bind="props"`), which may carry any attribute. */
export const spreadsAttributes = (element: TemplateElement): boolean =>
    element.startTag.attributes.some(
        (attribute) => directiveName(attribute) === 'bind' && attribute.key.argument == null
    );

/**
 * The range just after the element's last attribute, or after its tag name when it has none:
 * where a suggestion appends ` name="value"`.
 */
export const appendPoint = (element: TemplateElement): number => {
    const last = element.startTag.attributes.at(-1);
    return last ? last.range[1] : element.startTag.range[0] + 1 + element.rawName.length;
};

/**
 * Runs `check` on every element of the template. A file with no `<template>` (a plain `.ts`)
 * has no template visitor, so the rule does nothing there.
 */
export const forEachElement = <TMessage extends string, TOptions extends readonly unknown[]>(
    context: Readonly<TSESLint.RuleContext<TMessage, TOptions>>,
    check: (element: TemplateElement) => void
): TSESLint.RuleListener => {
    const services = context.sourceCode.parserServices as
        | {
              defineTemplateBodyVisitor?: (
                  template: object,
                  script: object
              ) => TSESLint.RuleListener;
          }
        | undefined;
    return services?.defineTemplateBodyVisitor
        ? services.defineTemplateBodyVisitor({ VElement: check }, {})
        : {};
};
