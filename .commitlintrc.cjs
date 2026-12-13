'use strict';

// Stock Conventional Commits types. release-please titles are `chore: release …`, so no extra
// type is needed for them.
module.exports = {
    extends: [
        '@commitlint/config-conventional' // scoped packages are not prefixed
    ],
    // Dependabot writes "build(deps): Bump …" and has no option for the verb's case.
    // https://commitlint.js.org/reference/configuration.html (ignores)
    ignores: [(message) => /^build\(deps(?:-dev)?\): Bump /.test(message)]
};
