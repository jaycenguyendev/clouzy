import path from "node:path";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vitest/config";

export default defineConfig({
  plugins: [react()],
  resolve: { alias: { "@": path.resolve(__dirname, "src") } },
  test: {
    environment: "jsdom",
    setupFiles: ["./vitest.setup.ts"],
    globals: false,
    // next/link reads this at render time; it mirrors trailingSlash: true in next.config.ts so hrefs match the built site.
    env: { __NEXT_TRAILING_SLASH: "true" },
  },
});
