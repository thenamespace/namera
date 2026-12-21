import { playwright } from "@vitest/browser-playwright"
import { devnet } from "devnet/vitest/plugin"
import * as path from "node:path"
import { defineConfig, mergeConfig, type ViteUserConfig } from "vitest/config"

export const exclude = [
  "**/.*/**",
  "**/node_modules/**",
  "**/dist/**",
  "**/benchmark/**",
  "**/typetest/**",
  "**/typeperf/**",
  "**/coverage/**",
  "**/test/fixtures/**",
  "**/*.d.ts",
  "**/*.config.*",
  "**/vitest.*"
]

const shared: ViteUserConfig = {
  // Tests load internal modules through the path aliases in tsconfig.tests.json, as in Effect.
  resolve: {
    tsconfigPaths: true
  },
  server: {
    watch: {
      ignored: exclude
    }
  },
  test: {
    exclude,
    passWithNoTests: true,
    // Chain tests send user operations that the bundler simulates and traces (an ENABLE operation takes seconds).
    testTimeout: 10_000,
    setupFiles: [path.join(import.meta.dirname, "vitest.setup.ts")],
    sequence: {
      concurrent: true
    },
    include: ["test/**/*.test.{ts,tsx}"],
    coverage: {
      provider: "v8",
      reporter: ["html", "text-summary"],
      reportsDirectory: "coverage",
      exclude
    }
  }
}

// `mergeConfig` concatenates arrays, so a project's own `include` replaces the shared one afterwards, as in Effect.
const project = (name: string, directory: string, config: ViteUserConfig = {}) => {
  const merged = mergeConfig(shared, mergeConfig({ root: directory, test: { name } }, config))
  if (config.test?.include !== undefined) merged.test!.include = [...config.test.include]
  return merged
}

const devBundler = (process.env["NAMERA_BUNDLER"] ?? "dev") === "dev"

// The runtime matrix (`NAMERA_RUNTIME_TESTS=1`): the SDK's smoke test alone, for Bun, Deno and older Node, and in
// Chromium. workerd runs in the default suite through Miniflare.
const runtimeTests = process.env["NAMERA_RUNTIME_TESTS"] === "1"
  ? [
    project("@namera-ai/sdk/runtime", "packages/sdk", { test: { include: ["test/runtime/Runtime.test.ts"] } }),
    project("@namera-ai/sdk/browser", "packages/sdk", {
      test: {
        include: ["test/runtime/Runtime.test.ts", "test/runtime/browser/**/*.test.ts"],
        browser: { enabled: true, headless: true, provider: playwright(), instances: [{ browser: "chromium" }] }
      }
    })
  ]
  : []

// The live bundler and paymaster matrix (`NAMERA_LIVE=1`, `pnpm test:live`): real testnets, real vendor endpoints and
// the secrets in `packages/sdk/test/live/.env`, run by hand only. Its cells wait for testnet receipts (up to 180 s on
// Etherspot), so they get minutes instead of the 10 s every other test has.
const liveTests = process.env["NAMERA_LIVE"] === "1"
  ? [
    project("@namera-ai/sdk/live", "packages/sdk", {
      test: {
        include: ["test/live/**/*.test.ts"],
        globalSetup: ["test/setup/live.ts"],
        testTimeout: 300_000,
        hookTimeout: 600_000,
        sequence: { concurrent: false }
      }
    })
  ]
  : []

export default defineConfig({
  test: {
    passWithNoTests: true,
    projects: [
      project("scripts", "scripts"),
      project("@namera-ai/contracts", "packages/contracts"),
      project("@namera-ai/ui", "packages/ui", {
        // Components render into one shared document, so a file's tests run one after another.
        test: {
          environment: "jsdom",
          sequence: { concurrent: false },
          setupFiles: [path.join(import.meta.dirname, "packages/ui/test/setup.ts")]
        }
      }),
      // The SDK's unit tests need no chain; `*.chain.test.ts` run against the devnet. `test/runtime/browser/` needs a
      // browser (IndexedDB) and runs in the Chromium project of the runtime matrix; `test/live/` only in the live project.
      project("@namera-ai/sdk", "packages/sdk", {
        test: { exclude: [...exclude, "**/*.chain.test.ts", "test/runtime/browser/**", "test/live/**"] }
      }),
      // The chain tests on `devnet` (`test/chain/devnet.ts`), Effect only. A devnet runs one test at a time, between
      // a snapshot and a revert; parallelism comes from one devnet per worker. `NAMERA_BUNDLER` picks the bundler
      // (dev, alto or rundler); the ERC-7562 compliance reports come from the dev bundler only.
      project("@namera-ai/sdk/devnet", "packages/sdk", {
        plugins: [devnet({ config: "./test/chain/devnet.ts" })],
        test: {
          include: ["test/chain/**/*.chain.test.ts"],
          exclude: devBundler ? exclude : [...exclude, "test/chain/erc7562/**"],
          // Its own group: the plugin sets this project's maxWorkers to the devnets it starts.
          sequence: { groupOrder: 1 }
        }
      }),
      // The ai-docs examples, run against a devnet like the SDK's chain tests (`ai-docs/test/devnet.ts`).
      project("ai-docs/devnet", "ai-docs", {
        plugins: [devnet({ config: "./test/devnet.ts" })],
        test: { include: ["test/**/*.chain.test.ts"], sequence: { groupOrder: 2 } }
      }),
      ...runtimeTests,
      ...liveTests
    ]
  }
})
