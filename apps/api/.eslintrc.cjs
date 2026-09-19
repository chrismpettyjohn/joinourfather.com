// Referenced by path, not by package name: eslint 8 only resolves a shareable
// config whose name is `eslint-config-*` or `@scope/eslint-config`, and
// `@ourfather/config-eslint` is neither. The root .eslintrc.js does the same.
module.exports = {
  extends: ['../../libs/config-eslint/index.js'],
};
