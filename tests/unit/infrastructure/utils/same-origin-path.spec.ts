/**
 * @module
 * The `?continue=` check: what a sign-in screen may follow, and the shapes an attacker crafts a
 * phishing link around.
 */
import { describe, expect, it } from 'vitest';
import { isSameOriginPath } from '@/infrastructure/utils/same-origin-path.ts';

describe('isSameOriginPath', () => {
    it.each([
        '/en/notes',
        '/en/notes?page=2#top',
        '/',
        '/products?category=x#top',
        "/products?q=o'neil",
        '/products#top',
        '/en/notes?next=//x'
    ])('accepts the path %s', (value) => {
        expect(isSameOriginPath(value)).toBe(true);
    });

    it.each([
        ['a repeated param (an array)', ['/en/notes', '/en/cart']],
        ['a protocol-relative URL', '//evil.example'],
        ['a backslash a browser reads as a slash', String.raw`/\evil.example`],
        ['an absolute URL', 'https://evil.example/phish'],
        ['a missing value', undefined],
        ['a path with no leading slash', 'en/notes'],
        ['dot segments that resolve to a protocol-relative URL', '/..//evil.example'],
        ['a backslash after a dot segment', String.raw`/.\/evil.example`],
        ['dot segments that climb out of the path', '/a/../..//evil.example'],
        ['the same, percent-encoded', '/%2e%2e//evil.example'],
        ['a tab a browser strips', '/\t/evil.example'],
        ['a newline a browser strips', '/\n/evil.example'],
        ['dot segments that only change the path', '/a/../b']
    ])('refuses %s', (_name, value) => {
        expect(isSameOriginPath(value)).toBe(false);
    });
});
