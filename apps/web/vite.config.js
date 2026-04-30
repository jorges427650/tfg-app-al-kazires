/* AKZ-DOC:BEGIN
 * ------------------------------------------------------------------------------
 * Archivo: apps/web/vite.config.js
 * Modulo principal: tooling/vite
 * Rol del fichero: Configuracion de Vite, PWA, proxy local y estrategia de chunking del cliente React.
 * Version: prebeta 0.1.0
 * Responsable: Jorge Pintado Vega
 * Ultima modificacion: 2026-04-13
 *
 * Referencias directas:
 * - doc/internal/README.md
 *
 * Puntos de entrada / bloques principales:
 * - Definiciones principales del archivo
 * ------------------------------------------------------------------------------
 * AKZ-DOC:END */
import { defineConfig, loadEnv } from "vite";
import react from "@vitejs/plugin-react";
import { VitePWA } from "vite-plugin-pwa";

function resolveViteHost(configuredHost) {
  if (typeof configuredHost !== "string") {
    return "127.0.0.1";
  }

  const normalizedHost = configuredHost.trim();
  return normalizedHost.length ? normalizedHost : "127.0.0.1";
}

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), "");
  const viteHost = resolveViteHost(env.AKZ_VITE_HOST);

  return {
    plugins: [
      react(),
      VitePWA({
        registerType: "autoUpdate",
        strategies: "injectManifest",
        srcDir: "src/service-worker",
        filename: "sw.js",
        injectManifest: {
          globPatterns: ["**/*.{js,css,html,ico,png,svg,webmanifest,woff2}"]
        },
        includeAssets: [
          "favicon.png",
          "icons/pwa-192x192.png",
          "icons/pwa-512x512.png",
          "icons/pwa-maskable-192x192.png",
          "icons/pwa-maskable-512x512.png",
          "icons/apple-touch-icon.png"
        ],
        manifest: {
          name: "Al-Kazires App",
          short_name: "Al-Kazires",
          description: "App del Grupo Scout Al-Kazires para eventos, asistencia, coins y merch.",
          theme_color: "#d61f26",
          background_color: "#f6f2eb",
          display: "standalone",
          scope: "/",
          start_url: "/",
          icons: [
            {
              src: "/icons/pwa-192x192.png",
              sizes: "192x192",
              type: "image/png"
            },
            {
              src: "/icons/pwa-512x512.png",
              sizes: "512x512",
              type: "image/png"
            },
            {
              src: "/icons/pwa-maskable-192x192.png",
              sizes: "192x192",
              type: "image/png",
              purpose: "maskable"
            },
            {
              src: "/icons/pwa-maskable-512x512.png",
              sizes: "512x512",
              type: "image/png",
              purpose: "maskable"
            }
          ]
        }
      })
    ],
    server: {
      host: viteHost,
      port: 5173,
      proxy: {
        "/auth": {
          target: "http://localhost:3000",
          changeOrigin: true
        },
        "/api": {
          target: "http://localhost:3000",
          changeOrigin: true
        },
        "/health": {
          target: "http://localhost:3000",
          changeOrigin: true
        },
        "/media": {
          target: "http://localhost:3000",
          changeOrigin: true
        }
      }
    },
    preview: {
      host: viteHost,
      port: 4173
    },
    build: {
      outDir: "dist",
      rollupOptions: {
        output: {
          manualChunks(id) {
            if (!id.includes("node_modules")) {
              return undefined;
            }

            if (id.includes("react-easy-crop")) {
              return "vendor-cropper";
            }

            if (id.includes("@tanstack/react-query")) {
              return "vendor-query";
            }

            if (id.includes("react-router")) {
              return "vendor-router";
            }

            if (
              id.includes("react-dom") ||
              /[\\/]node_modules[\\/]react[\\/]/.test(id) ||
              id.includes("scheduler")
            ) {
              return "vendor-react";
            }

            return undefined;
          }
        }
      }
    }
  };
});

