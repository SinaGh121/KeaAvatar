import { build } from "esbuild"
import { resolve } from "node:path"
import "./package-build.js"

await build({
  entryPoints: ["index.js"],
  bundle: true,
  minify: true,
  format: "esm",
  // The host app uses React 19. Keep the static renderer on its isolated React 17.
  alias: { react: resolve("node_modules/react") },
  define: { "process.env.NODE_ENV": '"production"' },
  outfile: "../lib/render.js",
  banner: {
    js: "/*! Avataaars by Pablo Stanley and Fang-Pen Lin. MIT notices in /licenses/ */",
  },
})

await import("./reference.js")
