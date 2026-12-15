import { fileURLToPath } from "node:url";
import { defineConfig } from "vitest/config";

const sharedDir = fileURLToPath(new URL("../shared", import.meta.url));
const zodDir = fileURLToPath(new URL("./node_modules/zod", import.meta.url));

export default defineConfig({
  resolve: {
    alias: [
      { find: /^@shared\/(.*)$/, replacement: `${sharedDir}/$1` },
      // Make ../shared use the backend's zod copy (one zod instance at runtime).
      { find: /^zod$/, replacement: zodDir },
    ],
  },
  test: {
    environment: "node",
    globalSetup: ["tests/global-setup.ts"],
    setupFiles: ["tests/setup-env.ts"],
    // Integration tests share one database; run files sequentially.
    fileParallelism: false,
    testTimeout: 20_000,
    hookTimeout: 60_000,
  },
});
