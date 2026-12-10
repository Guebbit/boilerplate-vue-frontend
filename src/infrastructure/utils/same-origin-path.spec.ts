/**
 * @module
 * The `?continue=` check: what a sign-in screen may follow, and the shapes an attacker crafts a
 * phishing link around.
 */
import { describe, expect, it } from 'vitest';
import { isSameOriginPath } from './same-origin-path.ts';

describe('isSameOriginPath', () => {
    it.each(['/en/notes', '/en/notes?page=2#top', '/'])('accepts the path %s', (value) => {
        expect(isSameOriginPath(value)).toBe(true);
    });

    it.each([
        ['a repeated param (an array)', ['/en/notes', '/en/cart']],
        ['a protocol-relative URL', '//evil.example'],
        ['a backslash a browser reads as a slash', String.raw`/\evil.example`],
        ['an absolute URL', 'https://evil.example/phish'],
        ['a missing value', undefined],
        ['a path with no leading slash', 'en/notes']
    ])('refuses %s', (_name, value) => {
        expect(isSameOriginPath(value)).toBe(false);
    });
});
