import withNuxt from "./.nuxt/eslint.config.mjs";

export default withNuxt(
  {
    // The storefront lives in apps/storefront, so vendored admin assets and
    // generated media stay inside ESLint's scan path.
    ignores: [
      ".opencode/",
      ".impeccable/",
      "public/ElaAdmin/",
      "public/storage/",
    ],
  },
);
