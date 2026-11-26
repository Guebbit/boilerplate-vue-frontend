/**
 * @module
 * The `@layer` order is stated twice, in `index.html` and at the top of `src/styles/main.css`, and
 * the two must be equal. A layer's place in the cascade is fixed by the first rule that names it,
 * and the bundler may load a component's chunk CSS before `main.css`: without the statement in the
 * HTML, Vuetify's reset would outrank its own components and a small button would render at 16px.
 */
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

/**
 * The layer names of the first `@layer a, b, c;` statement in a file.
 *
 * @param path - The file to read.
 * @returns The names, in the order the statement lists them.
 */
const layerOrder = (path: string): string[] => {
    const statement = /@layer ([\w, \n-]+);/.exec(readFileSync(path, 'utf8'));
    return (statement?.[1] ?? '').split(',').map((name) => name.trim());
};

describe('the @layer order', () => {
    it('is stated in index.html exactly as in main.css', () => {
        const fromCss = layerOrder('src/styles/main.css');

        expect(fromCss.length).toBeGreaterThan(1);
        expect(layerOrder('index.html')).toEqual(fromCss);
    });
});
