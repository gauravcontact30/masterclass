import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  // Build scripts are CommonJS by extension: `require` is the module system
  // a .cjs file is written in, not a style choice to lint away.
  {
    files: ["**/*.cjs"],
    rules: { "@typescript-eslint/no-require-imports": "off" },
  },
  // The usual convention: a leading underscore marks an argument or variable kept on purpose (a mock's signature, a
  // destructured field left out of a rest object), so it is not reported as unused.
  {
    rules: { "@typescript-eslint/no-unused-vars": ["warn", { argsIgnorePattern: "^_", varsIgnorePattern: "^_", caughtErrorsIgnorePattern: "^_", ignoreRestSiblings: true }] },
  },
  // A test renders plain anchors as fixtures; the Link rule is about pages.
  {
    files: ["__tests__/**"],
    rules: { "@next/next/no-html-link-for-pages": "off" },
  },
  // Links go through components/site-link.tsx, which turns off automatic prefetching (Chrome's preload warnings).
  {
    files: ["app/**/*.tsx", "components/**/*.tsx"],
    ignores: ["components/site-link.tsx"],
    rules: { "no-restricted-imports": ["error", { paths: [{ name: "next/link", message: "Import Link from @/components/site-link." }] }] },
  },
  // Override default ignores of eslint-config-next.
  globalIgnores([
    // Default ignores of eslint-config-next:
    ".next/**",
    ".next-*/**",
    "coverage/**",
    "scratch/**",
    "out/**",
    "build/**",
    "next-env.d.ts",
    "artifacts/**",
    ".playwright-mcp/**",
    ".scannerwork/**",
    ".remember/**",
    ".local-tools/**",
  ]),
]);

export default eslintConfig;
