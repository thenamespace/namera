import * as path from "node:path"
import { defineConfig } from "vitest/config"

// Stryker's test run: the unit tests that cover src/internal/core. Run from this package.
export default defineConfig({
  // Tests load internal modules through the path aliases in tsconfig.tests.json, as in the root config.
  resolve: { tsconfigPaths: true },
  test: {
    include: [
      "test/unit/sessions/Session.test.ts",
      "test/unit/conformance/**/*.test.ts",
      "test/runtime/Runtime.test.ts",
      "test/unit/accounts/**/*.test.ts",
      "test/unit/keys/**/*.test.ts"
    ],
    setupFiles: [path.join(import.meta.dirname, "../../vitest.setup.ts")]
  }
})
