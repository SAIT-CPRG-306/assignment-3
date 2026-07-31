/**
 * eslint.config.mjs — linting rules
 *
 * Author:  Eric Singer
 * Date:    2026-07-31
 * Course:  CPRG-306 Web Development 2 — Assignment 3
 *
 * Description:
 *   Defines the rules ESLint applies to every source file. The input is the
 *   project's TypeScript and TSX; the processing layers Next's core-web-vitals
 *   and TypeScript presets, which between them catch React Hook misuse, unsafe
 *   dependency arrays and accessibility slips; the output is the pass or fail
 *   reported by `bun run lint`. The generated build output is excluded so the
 *   linter only ever judges hand-written code. These rules are treated as
 *   errors to fix rather than warnings to silence — an earlier version of
 *   MovieForm tripped the set-state-in-effect rule, and the fix was to restructure
 *   the component so the cast field resets by remounting instead of suppressing it.
 */

import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  // Override default ignores of eslint-config-next.
  globalIgnores([
    // Default ignores of eslint-config-next:
    ".next/**",
    "out/**",
    "build/**",
    "next-env.d.ts",
  ]),
]);

export default eslintConfig;
