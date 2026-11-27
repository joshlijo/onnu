import js from "@eslint/js"
import { defineConfig } from "eslint/config"
import tseslint from "typescript-eslint"

const purityMessage =
  "D29: the rules package is pure. Inject randomness and time through arguments."
const serverRandomMessage = "D29: the server shuffles with cryptoRng (crypto.getRandomValues) only."

export default defineConfig(
  {
    ignores: ["**/node_modules/**", "**/.wrangler/**", "**/worker-configuration.d.ts", "docs/**"],
  },
  js.configs.recommended,
  tseslint.configs.strictTypeChecked,
  {
    languageOptions: {
      parserOptions: {
        projectService: true,
        tsconfigRootDir: import.meta.dirname,
      },
    },
  },
  {
    rules: {
      "@typescript-eslint/consistent-type-assertions": ["error", { assertionStyle: "never" }],
      "@typescript-eslint/no-non-null-assertion": "error",
      "no-console": "error",
    },
  },
  {
    files: ["packages/rules/src/**"],
    rules: {
      "no-restricted-globals": [
        "error",
        { name: "Date", message: purityMessage },
        { name: "fetch", message: purityMessage },
        { name: "crypto", message: purityMessage },
        { name: "setTimeout", message: purityMessage },
        { name: "setInterval", message: purityMessage },
        { name: "setImmediate", message: purityMessage },
        { name: "queueMicrotask", message: purityMessage },
        { name: "performance", message: purityMessage },
        { name: "process", message: purityMessage },
        { name: "globalThis", message: purityMessage },
      ],
      "no-restricted-properties": [
        "error",
        { object: "Math", property: "random", message: purityMessage },
      ],
    },
  },
  {
    files: ["apps/server/src/**"],
    rules: {
      "no-restricted-properties": [
        "error",
        { object: "Math", property: "random", message: serverRandomMessage },
      ],
    },
  },
  {
    files: ["**/*.mjs"],
    extends: [tseslint.configs.disableTypeChecked],
  },
  {
    files: ["**/scripts/*.mjs"],
    languageOptions: {
      globals: {
        process: "readonly",
        console: "readonly",
        setTimeout: "readonly",
        clearTimeout: "readonly",
        WebSocket: "readonly",
      },
    },
    rules: {
      "no-console": "off",
    },
  }
)
