/**
 * The CSS half of the UI guidelines, read from the CSS the app ships (`main.css`, every SFC
 * `<style>` block, the splash in `index.html`) and from Vuetify's own.
 *
 * Each rule is a function over CSS text, so every case below is proved twice: on a planted
 * violation (the rule fires) and on the real files (nothing fires). Nothing is frozen: today's
 * CSS has no hit of any rule. A hit that is a real exception takes an entry in a reasoned list in
 * this file, never a weaker rule.
 *
 * Sources: WIG:32, WIG:33, WIG:53, WIG:54, WIG:55, WIG:69, WIG:105, WIG:120 (Vercel Web Interface
 * Guidelines); the register of every check is `scripts/audit/ui-guidelines/register.yaml`.
 *
 * @see docs/build/design-lint.md
 */
import { describe, expect, it } from 'vitest';
import { readFileSync, readdirSync } from 'node:fs';
import path from 'node:path';
import postcss from 'postcss';
import type { Root } from 'postcss';
import selectorParser from 'postcss-selector-parser';
import {
    ROOT,
    MAIN_CSS,
    cssSources,
    documentCssSources,
    readRoot
} from '../../scripts/css-sources';
import vuetify from '../../src/ui/vuetify';

/** A property that moves other boxes or repaints them when it animates: layout, not paint. */
const LAYOUT_PROPERTY =
    /^(?:width|height|inset(?:-[\w-]+)?|top|right|bottom|left|margin(?:-[\w-]+)?|padding(?:-[\w-]+)?|font-size|line-height|(?:min|max)-(?:width|height|inline-size|block-size))$/;

/** What a rule found, and where. */
interface Finding {
    rule: string;
    detail: string;
}

/**
 * The properties a `transition` shorthand or `transition-property` value names.
 *
 * @param value - The declaration's value.
 * @returns Each property, without its duration, curve and delay.
 */
const transitionedProperties = (value: string): string[] =>
    value
        .split(',')
        .map((part) => part.trim().split(/\s+/, 1)[0] ?? '')
        .filter((name) => /^[a-z-]+$/.test(name) && name !== 'none');

/**
 * Whether a selector uses `:focus` itself, not `:focus-visible` or `:focus-within`.
 *
 * @param selector - A rule's selector list.
 * @returns `true` when a bare `:focus` pseudo is in it.
 */
const usesBareFocus = (selector: string): boolean => {
    let found = false;
    selectorParser((selectors) =>
        selectors.walkPseudos((pseudo) => {
            if (pseudo.value === ':focus') found = true;
        })
    ).processSync(selector);
    return found;
};

/**
 * Checks one piece of CSS against every CSS rule of the guidelines.
 *
 * @param css - The CSS text.
 * @returns One finding per violation, rule-named.
 */
const findingsIn = (css: string): Finding[] => {
    const root: Root = postcss.parse(css);
    const findings: Finding[] = [];
    const hasFocusVisibleStyle = (() => {
        let drawn = false;
        root.walkRules((rule) => {
            if (!rule.selector.includes(':focus-visible')) return;
            // `none` and `0` take the focus ring away again: not a replacement.
            rule.walkDecls(
                /^(?:outline|box-shadow|border)/,
                (declaration) =>
                    void (drawn ||= !/^(?:none|0(?:px)?)$/.test(declaration.value.trim()))
            );
        });
        return drawn;
    })();

    root.walkDecls((declaration) => {
        const { prop, value, parent } = declaration;
        const inKeyframes =
            parent?.type === 'rule' &&
            parent.parent?.type === 'atrule' &&
            'name' in parent.parent &&
            parent.parent.name.endsWith('keyframes');

        if (/^transition(?:-property)?$/.test(prop)) {
            const properties = transitionedProperties(value);
            if (properties.includes('all'))
                findings.push({ rule: 'transition-all', detail: `${prop}: ${value}` });
            for (const property of properties)
                if (LAYOUT_PROPERTY.test(property))
                    findings.push({ rule: 'layout-transition', detail: `${prop}: ${value}` });
        }
        if (inKeyframes && LAYOUT_PROPERTY.test(prop))
            findings.push({ rule: 'layout-keyframe', detail: `${prop}: ${value}` });
        const noOutline =
            (prop === 'outline' && /^(?:none|0)\b/.test(value)) ||
            (prop === 'outline-style' && value === 'none') ||
            (prop === 'outline-width' && /^0(?:px)?$/.test(value));
        if (noOutline && !hasFocusVisibleStyle)
            findings.push({ rule: 'outline-none', detail: `${prop}: ${value}` });
    });
    root.walkRules((rule) => {
        if (usesBareFocus(rule.selector))
            findings.push({ rule: 'bare-focus', detail: rule.selector });
    });
    return findings;
};

/** Every CSS source the app ships, with the file it came from. */
const shipped = [...cssSources(), ...documentCssSources()];

/** Every `.ts` and `.vue` file under `src/`, test folders excluded. */
const scriptFiles = (directory = 'src'): string[] =>
    readdirSync(path.join(ROOT, directory), { withFileTypes: true }).flatMap((entry) => {
        const relative = path.posix.join(directory, entry.name);
        if (entry.isDirectory()) return entry.name === 'tests' ? [] : scriptFiles(relative);
        return /\.(?:ts|vue)$/.test(entry.name) && !entry.name.endsWith('.spec.ts')
            ? [relative]
            : [];
    });

/** A call that animates from script, which the CSS kill switch cannot reach. */
const SCRIPT_ANIMATION = /\.animate\(|requestAnimationFrame\(/;

/**
 * Whether a script animates (`.animate()`, `requestAnimationFrame`) without ever reading
 * `prefers-reduced-motion`, which the CSS kill switch cannot do for it.
 *
 * @param text - A script or SFC's source.
 * @returns `true` when it animates and does not honour reduced motion.
 */
const animatesUnguarded = (text: string): boolean =>
    SCRIPT_ANIMATION.test(text) && !text.includes('prefers-reduced-motion');

/**
 * The files that animate from script and say why they may not read `prefers-reduced-motion`
 * themselves. Empty today: no file animates from script.
 */
const SCRIPT_ANIMATION_ALLOWED: Record<string, string> = {};

describe('css-guidelines: the rules fire on a planted violation', () => {
    it('refuses `transition: all` and `transition-property: all`', () => {
        expect(findingsIn('a { transition: all 0.2s ease; }').map((f) => f.rule)).toEqual([
            'transition-all'
        ]);
        expect(findingsIn('a { transition-property: all; }').map((f) => f.rule)).toEqual([
            'transition-all'
        ]);
        expect(findingsIn('a { transition: opacity 0.2s, transform 0.2s; }')).toEqual([]);
    });

    it('refuses a layout property in a transition or a keyframe', () => {
        expect(findingsIn('a { transition: width 0.2s; }').map((f) => f.rule)).toEqual([
            'layout-transition'
        ]);
        expect(
            findingsIn('a { transition-property: margin-left, opacity; }').map((f) => f.rule)
        ).toEqual(['layout-transition']);
        expect(
            findingsIn(
                '@keyframes grow { from { opacity: 0; } to { height: 10px; opacity: 1; } }'
            ).map((f) => f.rule)
        ).toEqual(['layout-keyframe']);
        expect(findingsIn('@keyframes fade { to { opacity: 1; transform: none; } }')).toEqual([]);
    });

    it('refuses `outline: none` unless a `:focus-visible` rule draws a replacement', () => {
        expect(findingsIn('button { outline: none; }').map((f) => f.rule)).toEqual([
            'outline-none'
        ]);
        expect(findingsIn('button { outline: 0; }').map((f) => f.rule)).toEqual(['outline-none']);
        expect(
            findingsIn(
                'button { outline: none; } button:focus-visible { box-shadow: 0 0 0 2px red; }'
            )
        ).toEqual([]);
        // A `:focus-visible` rule that only removes the ring replaces nothing.
        expect(
            findingsIn(
                'button { outline: none; } button:focus-visible { outline: none; box-shadow: none; }'
            ).map((f) => f.rule)
        ).toEqual(['outline-none', 'outline-none']);
    });

    it('refuses script animation that does not read `prefers-reduced-motion`', () => {
        expect(animatesUnguarded('el.animate([{ opacity: 0 }, { opacity: 1 }], 200);')).toBe(true);
        expect(animatesUnguarded('const tick = () => requestAnimationFrame(tick);')).toBe(true);
        expect(
            animatesUnguarded(
                "if (!matchMedia('(prefers-reduced-motion: reduce)').matches) el.animate([], 200);"
            )
        ).toBe(false);
        expect(animatesUnguarded('el.classList.add("open");')).toBe(false);
    });

    it('refuses `:focus` on its own, and allows `:focus-visible` and `:focus-within`', () => {
        expect(findingsIn('a:focus { color: red; }').map((f) => f.rule)).toEqual(['bare-focus']);
        expect(findingsIn('a:focus, b { color: red; }').map((f) => f.rule)).toEqual(['bare-focus']);
        expect(findingsIn('a:focus-visible, div:focus-within { color: red; }')).toEqual([]);
    });
});

describe('css-guidelines: the CSS the app ships', () => {
    it('has no hit of any rule', () => {
        const found = shipped.flatMap((source) =>
            findingsIn(source.css).map(
                (finding) => `${source.file} ${finding.rule}: ${finding.detail}`
            )
        );

        expect(found).toEqual([]);
    });

    it('reads some CSS at all', () => {
        // A canary: an empty scan would pass every rule above.
        expect(shipped.length).toBeGreaterThan(1);
        expect(shipped.some((source) => source.file === MAIN_CSS)).toBe(true);
    });

    it('keeps the global reduced-motion block in main.css', () => {
        const block = [
            ...readRoot(MAIN_CSS).matchAll(
                /@media \(prefers-reduced-motion: reduce\)\s*\{[^@]*?\}\s*\}/g
            )
        ];

        expect(block.map((match) => match[0]).join('')).toMatch(
            /transition-duration:\s*0\.01ms\s*!important/
        );
        expect(block.map((match) => match[0]).join('')).toMatch(
            /animation-duration:\s*0\.01ms\s*!important/
        );
    });

    it('animates from script only in files that honour reduced motion, or are listed with a reason', () => {
        const unguarded = scriptFiles().filter((file) => {
            const text = readFileSync(path.join(ROOT, file), 'utf8');
            return animatesUnguarded(text) && !(file in SCRIPT_ANIMATION_ALLOWED);
        });

        expect(unguarded).toEqual([]);
    });

    it('lists only files that still animate from script', () => {
        const stale = Object.keys(SCRIPT_ANIMATION_ALLOWED).filter(
            (file) => !SCRIPT_ANIMATION.test(readFileSync(path.join(ROOT, file), 'utf8'))
        );

        expect(stale).toEqual([]);
    });
});

describe('css-guidelines: the baseline', () => {
    it('balances heading lines in main.css, with the longhand', () => {
        let balance: string | undefined;
        postcss.parse(readRoot(MAIN_CSS)).walkRules(':is(h1, h2, h3, h4, h5, h6)', (rule) => {
            rule.walkDecls('text-wrap-style', (declaration) => void (balance = declaration.value));
            rule.walkDecls('text-wrap', () => void (balance = 'shorthand'));
        });

        expect(balance).toBe('balance');
    });

    it("has no tap highlight of its own: Vuetify's html rule clears it", () => {
        let highlight: string | undefined;
        postcss
            .parse(
                readFileSync(path.join(ROOT, 'node_modules/vuetify/lib/styles/main.css'), 'utf8')
            )
            .walkRules('html', (rule) =>
                rule.walkDecls(
                    '-webkit-tap-highlight-color',
                    (declaration) => void (highlight = declaration.value)
                )
            );

        expect(highlight).toBe('rgba(0, 0, 0, 0)');
    });

    it('declares the browser colour scheme through the Vuetify theme, for light and dark', () => {
        const styles = vuetify.theme.styles.value;

        expect(styles).toMatch(/:root\s*\{[^}]*color-scheme:\s*(?:light|dark)/);
        expect(styles).toMatch(/\.v-theme--light\s*\{[^}]*color-scheme:\s*light/);
        expect(styles).toMatch(/\.v-theme--dark\s*\{[^}]*color-scheme:\s*dark/);
    });
});
