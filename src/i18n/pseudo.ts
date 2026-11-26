/**
 * @module
 * The pseudo-locale `en-XA`: English that is visibly not English, so a layout check can see
 * truncation and a hardcoded string without a translator. Accented letters and longer words
 * (the `accented` strategy of `pseudo-localization`), and every message wrapped in `⟦ ⟧`:
 * a missing `⟧` shows a clipped string, and a string with no `⟦` was never translated.
 *
 * Output side, not source side: vue-i18n's post-translation hook rewrites the finished text, so no
 * message syntax is parsed here and `{named}`, `|` plurals and `@:links` arrive already filled in.
 * `<i18n-t>` hands the hook an array of pieces: the strings are accented and the brackets sit on
 * the first and last.
 *
 * Never in a production bundle (the caller loads this file under a build-time flag), and never in
 * `supportedLanguages`: the backend accepts the tag, so a switcher that listed it would let a
 * tester save it to their account.
 *
 * Not bracketed, by design: Vuetify's own strings; finished text the backend sends (`detail`,
 * error `message`); a component with a local-scope composer (`useScope: 'local'`), which never
 * sees the global hook; and a `@:` linked message, which comes out as the one pair of its host.
 *
 * @see docs/understand/i18n.md#the-pseudo-locale
 */
import { Text, createTextVNode, isVNode, type VNode } from 'vue';
import { pseudoLocalizeString } from 'pseudo-localization';
import { i18n, updateLocale, type TranslationDictionaries } from '@/i18n';

/** The locale tag of the pseudo-locale, a private-use region the browser and the API both accept. */
export const PSEUDO_LOCALE = 'en-XA';

/** The brackets that wrap one message. */
const OPEN = '⟦';

/** The closing bracket. */
const CLOSE = '⟧';

/** What the post-translation hook is: vue-i18n's own type, read off the instance. */
type PostTranslationHandler = NonNullable<ReturnType<typeof i18n.global.getPostTranslationHandler>>;

/** What a post-translation hook may be given: a string, or the pieces of an `<i18n-t>`. */
type Translated = Parameters<PostTranslationHandler>[0];

/**
 * Whether the pieces are rendered: nodes, or the array of nodes a slot returns. The other kind,
 * a compiled-message resource node, is never handed to this hook: it has been rendered by then.
 * Only a text node is touched below, so a slot's array passes through as it came.
 *
 * @param pieces - The array arm of {@link Translated}.
 * @returns `true` for rendered pieces.
 */
const isRendered = (pieces: Exclude<Translated, string>): pieces is VNode[] =>
    pieces.every((piece) => isVNode(piece) || Array.isArray(piece));

/**
 * Accents a text node; any other node (what a slot rendered) is not ours to rewrite.
 *
 * @param node - One piece `<i18n-t>` rendered.
 * @returns The same node, or a text node holding the accented text.
 */
const accentNode = (node: VNode): VNode =>
    node.type === Text && typeof node.children === 'string'
        ? createTextVNode(pseudoLocalizeString(node.children, { strategy: 'accented' }))
        : node;

/**
 * The post-translation hook: under `en-XA`, accents the text and brackets it; under any other
 * locale, returns it as it came.
 *
 * `t()` hands over the finished string. `<i18n-t>` hands over its pieces as nodes: the text nodes
 * are accented, and a text node holding each bracket goes first and last.
 *
 * @param translated - A finished string, or the nodes `<i18n-t>` rendered.
 * @returns The same shape, accented and bracketed under `en-XA`.
 */
const pseudoLocalize: PostTranslationHandler = (translated) => {
    if (i18n.global.locale.value !== PSEUDO_LOCALE) return translated;
    if (typeof translated === 'string')
        return `${OPEN}${pseudoLocalizeString(translated, { strategy: 'accented' })}${CLOSE}`;
    if (!isRendered(translated)) return translated;
    return [
        createTextVNode(OPEN),
        ...translated.map((node) => accentNode(node)),
        createTextVNode(CLOSE)
    ];
};

/**
 * Registers `en-XA` with a copy of the English dictionary and installs the hook that rewrites its
 * output. Called once, before the first navigation: the router guard sends an unregistered tag to
 * the default language.
 *
 * @param english - The English dictionary as the app shows it: bundled text with the backend's
 *  overrides on top. A copy, not a reference to the running `en`, because `te()` looks only at the
 *  active locale and five call sites branch on it.
 * @returns A promise resolving once `en-XA` is registered.
 */
export const installPseudoLocale = (english: TranslationDictionaries): Promise<unknown> =>
    updateLocale(PSEUDO_LOCALE, english).then(() =>
        // vue-i18n: https://vue-i18n.intlify.dev/api/composition.html#setposttranslationhandler
        i18n.global.setPostTranslationHandler(pseudoLocalize)
    );
