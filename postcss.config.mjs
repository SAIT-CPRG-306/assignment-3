/**
 * postcss.config.mjs — stylesheet build pipeline
 *
 * Author:  Eric Singer
 * Date:    2026-07-31
 * Course:  CPRG-306 Web Development 2 — Assignment 3
 *
 * Description:
 *   Tells PostCSS how to process the project's stylesheet. The input is
 *   app/globals.css together with the utility classes used throughout the
 *   components; the processing runs the Tailwind CSS v4 plugin, which scans the
 *   markup and generates only the utilities actually referenced; the output is
 *   the single compiled stylesheet the browser downloads. Tailwind v4 is
 *   configured from inside the CSS file via @import and @theme rather than a
 *   tailwind.config.js, which is why this file needs only the one plugin entry.
 */

const config = {
  plugins: {
    "@tailwindcss/postcss": {},
  },
};

export default config;
