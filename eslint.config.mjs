import withNuxt from "./.nuxt/eslint.config.mjs";

export default withNuxt(
  {
    // The app now lives at the repository root, so agent tooling, vendored
    // admin assets, and generated media are inside ESLint's scan path.
    ignores: [
      ".opencode/",
      ".impeccable/",
      "public/ElaAdmin/",
      "public/storage/",
    ],
  },
  {
    rules: {
      // Templates are ported from the Vue 2 app and keep their original
      // wrapping so the compiled CSS keeps matching the old markup.
      "vue/html-indent": "off",
      "vue/max-attributes-per-line": "off",
      "vue/singleline-html-element-content-newline": "off",
      "vue/multiline-html-element-content-newline": "off",
    },
  },
  {
    // The license text is copied verbatim from the old component. Its nested
    // <p> tags are invalid HTML, but Vue parses them the same way it always
    // has, so leave the legal copy untouched.
    files: ["app/pages/terms-and-conditions.vue"],
    rules: {
      "vue/no-parsing-error": "off",
      "vue/html-end-tags": "off",
      "vue/html-closing-bracket-spacing": "off",
      "vue/no-multi-spaces": "off",
      "@stylistic/no-multiple-empty-lines": "off",
    },
  },
);
