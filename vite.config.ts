import { defineConfig } from "vite";
import { tanstackStart } from "@tanstack/react-start/plugin/vite";
import viteReact from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import { nitro } from "nitro/vite";

/**
 * BASE_PATH lets the same code live at the root of a domain ("/", default) or
 * in a subfolder behind a reverse proxy ("/meridiano/" on Balthasar). Vite uses
 * it for assets, TanStack Start derives the router basepath from it.
 */
function basePath() {
  const raw = (process.env.BASE_PATH ?? "/").trim() || "/";
  return `/${raw.replace(/^\/+|\/+$/g, "")}/`.replace(/\/{2,}/g, "/");
}

/** SITE_URL (any page of the site) gives the origin for share cards: they need absolute links. */
function siteOrigin() {
  const raw = (process.env.SITE_URL ?? "").trim();
  return raw ? new URL(raw).origin : "";
}

// Self-hosted build: `npm run build` produces a plain Node server in .output/
// (run it with `npm start`, or behind Apache/nginx/Caddy).
export default defineConfig(({ command }) => ({
  base: basePath(),
  define: { __SITE_ORIGIN__: JSON.stringify(siteOrigin()) },
  // Nitro must mount the same base, or it serves public files at the root.
  server: { host: "0.0.0.0", port: 8080, strictPort: true },
  resolve: { tsconfigPaths: true },
  plugins: [
    tailwindcss(),
    tanstackStart(),
    ...(command === "build" ? [nitro({ preset: "node-server", baseURL: basePath() })] : []),
    viteReact(),
  ],
}));
