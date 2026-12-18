// https://nuxt.com/docs/api/configuration/nuxt-config
import tailwindcss from "@tailwindcss/vite";
export default defineNuxtConfig({
  runtimeConfig: {},
  auth: {
    provider: {
      type: "authjs",
    },
  },
  app: {
    head: {
      htmlAttrs: {
        lang: "en",
      },
      title: "Dutch for Developers",
      meta: [
        {
          name: "description",
          content:
            "Learn Dutch like a programming language: grammar explained for developers, games to practise de/het, verbs and pronouns, and real Dutch news to read.",
        },
        {
          property: "og:title",
          content: "Learn Dutch with Dutch for Developers",
        },
        {
          property: "og:description",
          content:
            "Learn Dutch like a programming language: grammar explained for developers, games to practise de/het, verbs and pronouns, and real Dutch news to read.",
        },
        {
          property: "og:image",
          content: "https://www.dutchfordevelopers.com/og-cover.jpg",
        },
      ],
    },
  },

  routeRules: {
    // Legacy singular lesson slug renamed to plural (see content/prepositions.md)
    "/learn/preposition": { redirect: "/learn/prepositions" },
    // Utility/auth routes stay out of search indexes (public content routes
    // under /dashboard/courses|games|read remain indexable)
    "/dashboard": { headers: { "X-Robots-Tag": "noindex" } },
    "/login": { headers: { "X-Robots-Tag": "noindex" } },
    "/logout": { headers: { "X-Robots-Tag": "noindex" } },
    "/thank-you": { headers: { "X-Robots-Tag": "noindex" } },
  },

  site: {
    url: "https://www.dutchfordevelopers.com",
    name: "Dutch for Developers",
  },

  sitemap: {
    sources: ["/api/__sitemap__/urls"],
    exclude: [
      "/dashboard",
      "/dashboard/**",
      "/login",
      "/logout",
      "/thank-you",
      "/games/Status/**",
      "/learn/preposition",
    ],
  },

  plugins: ["~/plugins/prisma.server.ts"],
  devtools: { enabled: true },
  modules: [
    // Must be before @nuxt/content for the content integration (see docs)
    "@nuxtjs/sitemap",
    "@nuxt/content",
    "@pinia/nuxt",
    "@sidebase/nuxt-auth",
    "@nuxt/icon",
    //  "@netlify/nuxt",
  ],
  compatibilityDate: "2024-08-14",
  vite: {
    plugins: [tailwindcss()],
    optimizeDeps: {
      include: [],
    },
  },
  css: ["~/assets/css/main.css"],
});
