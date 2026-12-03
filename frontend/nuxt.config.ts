export default defineNuxtConfig({

  modules: ['@pinia/nuxt', '@nuxt/eslint'],
  ssr: false,

  components: [{ path: '~/components', pathPrefix: false }],

  imports: {
    dirs: ['api'],
  },
  devtools: { enabled: true },

  app: {
    head: {
      htmlAttrs: { lang: 'en' },
      title: 'Tony Gregory | Tony On The Track',
      meta: [
        {
          name: 'description',
          content:
            'The official website of producer Tony Gregory aka Tony On The Track. Beats, drumkits, blog posts and more.',
        },
        {
          name: 'keywords',
          content:
            'Producer, Beat Maker, Beats, TonyOnTheTrack, Tony Gregory, Gengetone, Drill, Hip Hop, Kenya Beats, Afrobeats, Music',
        },
      ],
      link: [
        { rel: 'icon', type: 'image/x-icon', href: '/favicon.ico' },
        { rel: 'stylesheet', href: '/css/app.css' },
      ],
    },
  },

  runtimeConfig: {
    public: {
      useMocks: true,
      apiBase: '/',
    },
  },
  compatibilityDate: '2026-12-03',

  typescript: {
    strict: true,
    typeCheck: false,
  },

  eslint: {
    config: {
      stylistic: true,
    },
  },
})
