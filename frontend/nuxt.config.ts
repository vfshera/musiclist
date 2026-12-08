import tailwindcss from "@tailwindcss/vite";
import { site } from "./shared/site";

export default defineNuxtConfig({
  modules: ["@nuxt/fonts", "@pinia/nuxt", "@nuxt/eslint", "@nuxt/icon", "nuxt-auth-utils"],

  components: [{ path: "~/components", pathPrefix: false }],

  imports: {
    dirs: ["api"],
  },
  devtools: { enabled: false },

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
      ],
    },
  },

  css: ["~/assets/css/app.css"],

  routeRules: {
    "/tracks": { redirect: { to: "/beats", statusCode: 301 } },
    "/soundkits": { redirect: { to: "/kits", statusCode: 301 } },
    "/blog-posts": { redirect: { to: "/notes", statusCode: 301 } },
  },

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

  fonts: {
    families: [
      {
        name: "Anton",
        provider: "google",
        weights: [400],
        styles: ["normal"],
        subsets: ["latin"],
        preload: true,
      },
      {
        name: "Archivo",
        provider: "google",
        weights: ["100 900"],
        styles: ["normal"],
        subsets: ["latin"],
        preload: true,
      },
      {
        name: "Azeret Mono",
        provider: "google",
        weights: ["400 700"],
        styles: ["normal"],
        subsets: ["latin"],
      },
    ],
  },
});
