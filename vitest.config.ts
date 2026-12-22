import { defineConfig } from "vitest/config";

// Kept apart from vite.config.ts: unit tests need the "@/" alias, not the whole app build.
export default defineConfig({
  resolve: { tsconfigPaths: true },
  define: { __SITE_ORIGIN__: JSON.stringify("") },
  test: { include: ["test/**/*.test.ts"], testTimeout: 30_000 },
});
