// https://nuxt.com/docs/api/configuration/nuxt-config
export default defineNuxtConfig({
  compatibilityDate: '2025-07-15',

  app: {
    rootId: 'ss-app',
    pageTransition: { name: 'page', mode: 'out-in' },
    head: {
      charset: 'utf-8',
      // titleTemplate: '%s ✷ ' + process.env.APP_NAME,
      meta: [
        { name: 'viewport', content: 'width=device-width, initial-scale=1' },
        { name: 'author', content: 'Web developer ES Design' },
        { property: 'og:type', content: 'website' },
        { property: 'og:image', content: '/socialshare.jpg' },
        { name: 'theme-color', content: '#672146' },
        { name: 'robots', content: process.env.ENV === 'prod' ? 'index, follow' : 'noindex, nofollow' },
      ],
      link: [
        { rel: 'icon', type: 'image/svg+xml', href: '/favicon.svg' },
        { rel: 'preconnect', href: 'https://fonts.googleapis.com' },
        { rel: 'preconnect', href: 'https://fonts.gstatic.com', crossorigin: 'anonymous' },
        { rel: 'stylesheet', href: 'https://fonts.googleapis.com/css2?family=Noto+Sans+TC&display=swap' },
        { rel: 'stylesheet', href: 'https://use.typekit.net/qpp0iio.css' },
      ],
      noscript: [
        { innerHTML: '<style>text{position:fixed;top:0;left:0;width:100vw;height:100vh;font-size:2rem;background-color:#000;color:#fff;z-index:10000;display:flex;align-items:center;justify-content:center;text-align:center;padding:5rem}</style>' },
        { innerHTML: '😓：Sorry your JavaScript is off or your browser does not support JavaScript 😓' },
      ],
      script: [
        // { src: ''}
      ],
    },
  },

  css: ['~/assets/scss/main.scss'],

  vite: {
    css: {
      preprocessorOptions: {
        scss: {
          additionalData: '@use "@/assets/scss/mixins/mixin.scss" as *;',
        },
      },
    },
    server: { // 解決開發時 websocket 問題
      allowedHosts: [
        'host.docker.internal',
      ],
    },
  },

  nitro: {
    storage: {
      cache: {
        driver: 'fs',
        base: './.cache',
      },
    },
    routeRules: {
      // ─── 一般靜態頁面：開啟 SWR（永久快取，靠 webhook 主動清）─────
      '/': { swr: true },
      // '/about': { swr: true },
      // '/contact': { swr: true },

      // ─── 列表頁 + 動態詳情頁 ─────────────────────────────────────
      // 用 ** 萬用字元一次涵蓋所有子頁
      // '/events': { swr: true },
      // '/events/**': { swr: true },

      // ─── 帶 TTL 的 SWR：適合「會自然過期」的內容 ─────────────────
      // '/news': { swr: 3600 },          // 1 小時自動 refresh
      // '/news/**': { swr: 3600 },

      // ─── 不要快取（流量低 / 個人化 / 動態 query 過多）─────────────
      // '/program': { swr: false },     // 動態 query 組合過多，避免快取爆炸
      // '/account': { swr: false },     // 個人化內容
      // '/checkout/**': { swr: false }, // 結帳流程

      // ─── 其他常用 routeRules（非快取相關）─────────────────────────
      // '/api/**': { cors: true },                                     // 開啟 CORS
      // '/old-page': { redirect: '/new-page' },                        // 重導
      // '/admin/**': { ssr: false },                                   // 改成 SPA 模式
      // '/sitemap.xml': { headers: { 'cache-control': 'max-age=3600' } }, // 自訂 header
    },
  },

  runtimeConfig: {
    public: {
      env: process.env.ENV,
      siteUrl: process.env.NUXT_SITE_URL,
      // 以環境變數控制是否啟用 i18n 功能（預設關閉）
      i18nEnabled: process.env.I18N_ENABLED === 'true',
    },
  },

  devtools: {
    enabled: process.env.ENV === 'dev',
  },

  modules: ['@nuxt/icon', '@nuxt/image', '@nuxtjs/sitemap', '@vueuse/nuxt'],

  icon: {
    customCollections: [
      {
        prefix: 'ss',
        dir: './app/assets/icons',
      },
    ],
  },

  sitemap: {
    includeAppSources: true,
  },
})