import { defineConfig } from "tsup";

// Bundles src/ plus ../shared into dist/. Runtime packages from package.json stay external
// and are resolved from backend/node_modules at runtime.
export default defineConfig({
  entry: { server: "src/server.ts" },
  format: ["esm"],
  platform: "node",
  target: "node20",
  outDir: "dist",
  clean: true,
  sourcemap: true,
  splitting: false,
});
