import tailwindcss from "@tailwindcss/vite";
import { site } from "./shared/site";

export default defineNuxtConfig({
  modules: ["@pinia/nuxt", "@nuxt/eslint", "@nuxt/icon", "nuxt-auth-utils"],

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
        { rel: "preconnect", href: "https://fonts.googleapis.com" },
        { rel: "preconnect", href: "https://fonts.gstatic.com", crossorigin: "anonymous" },
        { rel: "stylesheet", href: "https://fonts.googleapis.com/css?family=Nunito" },
        { rel: "stylesheet", href: "https://fonts.googleapis.com/css2?family=Raleway:ital,wght@1,500&display=swap" },
        { rel: "stylesheet", href: "https://fonts.googleapis.com/css2?family=Roboto+Slab&display=swap" },
        { rel: "stylesheet", href: "https://fonts.googleapis.com/css2?family=Poppins:wght@500&display=swap" },
      ],
    },
  },

  css: ["~/assets/css/app.css"],

  compatibilityDate: "2026-12-03",

  vite: {
    plugins: [tailwindcss()],
  },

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
