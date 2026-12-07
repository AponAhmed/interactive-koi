import { defineConfig } from "vite";
import { VitePWA } from "vite-plugin-pwa";

export default defineConfig({
  base: "./", // relative paths, so the built site works from any folder
  plugins: [
    // Makes the pond installable and lets it open without a connection.
    VitePWA({
      registerType: "autoUpdate", // a new deployment replaces the old one without asking
      manifest: {
        name: "Interactive Koi",
        short_name: "Koi",
        description: "A koi pond. Feed the koi, drag the water hyacinths and hear the water.",
        theme_color: "#0F4C53",
        background_color: "#0F4C53",
        // no status or navigation bars; where that is unsupported it falls back to an app window
        display: "fullscreen",
        start_url: "./",
        scope: "./",
        icons: [
          { src: "icons/icon-192.png", sizes: "192x192", type: "image/png" },
          { src: "icons/icon-512.png", sizes: "512x512", type: "image/png" },
          { src: "icons/maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
        ],
      },
      workbox: {
        // saved on the first visit
        globPatterns: ["**/*.{html,js,css,png,webp,mp3}"],
        globIgnores: ["voice/**"], // too many to save at once: see below
        cleanupOutdatedCaches: true,
        navigateFallbackDenylist: [/photos\//], // the credits page is a page of its own
        // the web font is saved the first time it is used
        runtimeCaching: [
          // recorded sentences are saved as they are used; the app then fetches the rest of a chosen voice
          {
            urlPattern: /\/voice\/[\w-]+\/\w+\.mp3$/,
            handler: "CacheFirst",
            options: { cacheName: "voice" },
          },
          { urlPattern: /\/voice\/[\w-]+\/list\.json$/, handler: "NetworkFirst", options: { cacheName: "voice-lists" } },
          {
            urlPattern: /^https:\/\/fonts\.googleapis\.com\//,
            handler: "StaleWhileRevalidate",
            options: { cacheName: "font-styles" },
          },
          {
            urlPattern: /^https:\/\/fonts\.gstatic\.com\//,
            handler: "CacheFirst",
            options: {
              cacheName: "font-files",
              expiration: { maxEntries: 20, maxAgeSeconds: 60 * 60 * 24 * 365 },
              cacheableResponse: { statuses: [0, 200] },
            },
          },
        ],
      },
    }),
  ],
});
