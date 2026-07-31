/**
 * next.config.ts — framework configuration
 *
 * Author:  Eric Singer
 * Date:    2026-07-31
 * Course:  CPRG-306 Web Development 2 — Assignment 3
 *
 * Description:
 *   Configures the Next.js framework itself. The input is the config object
 *   Next reads at startup; the processing is nothing beyond returning it,
 *   because this project needs no image domains, redirects or webpack
 *   overrides; the output is the settings that govern how every route is built
 *   and served. It stays deliberately empty — the defaults already do what the
 *   portal needs, and an unused option here would be one more thing to keep
 *   correct for no benefit. Session handling that would once have lived in
 *   middleware is in proxy.ts instead, which Next 16 discovers by filename
 *   rather than through this file.
 */

import type { NextConfig } from "next";

const nextConfig: NextConfig = {};

export default nextConfig;
