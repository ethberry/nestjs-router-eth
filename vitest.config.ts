import swc from "unplugin-swc";
import { defineConfig } from "vitest/config";

export default defineConfig({
  // Nest's parameter decorators (@Payload, @Ctx) and the decorator metadata its DI reads: vite's own transform has
  // neither, SWC compiles them as tsc does
  plugins: [swc.vite()],
  test: {
    environment: "node",
    // the specs share the local chains and their accounts: one file at a time
    fileParallelism: false,
    // a line per test as it ends
    reporters: ["verbose"],
    projects: [
      {
        extends: true,
        test: {
          name: "unit",
          include: ["src/**/*.spec.ts"],
          // needs a Cosmos EVM node: `npm run test:integration`
          exclude: ["src/**/*.integration.spec.ts"],
        },
      },
      {
        extends: true,
        test: {
          name: "integration",
          include: ["src/**/*.integration.spec.ts"],
        },
      },
    ],
  },
});
