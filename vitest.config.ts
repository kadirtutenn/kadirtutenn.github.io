import { fileURLToPath } from "node:url";
import { defineConfig } from "vitest/config";

const TEST_DB = process.env.DATABASE_URL_TEST ?? "postgres://abdulkadirtuten@localhost:5432/portfolio_test";

export default defineConfig({
  resolve: {
    alias: {
      "@": fileURLToPath(new URL("./src", import.meta.url)),
      "server-only": fileURLToPath(new URL("./tests/server/server-only-stub.ts", import.meta.url)),
    },
  },
  test: {
    environment: "node",
    include: ["tests/**/*.test.ts"],
    globalSetup: ["tests/server/global-setup.ts"],
    // Tests never touch the dev DB.
    env: { DATABASE_URL: TEST_DB, DATABASE_URL_TEST: TEST_DB, AUTH_SECRET: "test-secret-test-secret-test-secret-0123" },
  },
});
