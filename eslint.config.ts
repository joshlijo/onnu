import js from "@eslint/js"
import reactHooks from "eslint-plugin-react-hooks"
import { defineConfig } from "eslint/config"
import tseslint from "typescript-eslint"

const purityMessage =
  "D29: the rules package is pure. Inject randomness and time through arguments."
const serverRandomMessage = "D29: the server shuffles with cryptoRng (crypto.getRandomValues) only."

export default defineConfig(
  {
    ignores: [
      "**/node_modules/**",
      "**/dist/**",
      "**/.wrangler/**",
      "**/worker-configuration.d.ts",
      "docs/**",
      ".superpowers/**",
    ],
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
    // C10, D83: the push log line is the one place the server writes to the Workers log.
    files: ["apps/server/src/push/push-log.ts"],
    rules: { "no-console": "off" },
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
    files: ["apps/web/**/*.{ts,tsx}"],
    ...reactHooks.configs.flat.recommended,
  }
)
