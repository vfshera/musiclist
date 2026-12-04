import { site } from "./shared/site";

export default defineNuxtConfig({
  modules: ["@pinia/nuxt", "@nuxt/eslint", "nuxt-auth-utils"],

  components: [{ path: "~/components", pathPrefix: false }],

  imports: {
    dirs: ["api"],
  },
  devtools: { enabled: true },

  app: {
    head: {
      htmlAttrs: { lang: "en" },
      title: site.name,
      meta: [
        { name: "description", content: site.description },
        { name: "keywords", content: site.keywords },
      ],
      link: [
        { rel: "icon", type: "image/x-icon", href: "/favicon.ico" },
        { rel: "stylesheet", href: "/css/app.css" },
      ],
    },
  },

  compatibilityDate: "2026-12-03",

  typescript: {
    strict: true,
    typeCheck: false,
  },

  eslint: {
    config: {
      stylistic: {
        semi: true,
        quotes: "double",
      },
    },
  },
});
