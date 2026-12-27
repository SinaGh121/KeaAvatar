import { build } from "esbuild"

await build({
  entryPoints: ["index.js"],
  bundle: true,
  minify: true,
  format: "esm",
  define: { "process.env.NODE_ENV": '"production"' },
  outfile: "../lib/render.js",
  banner: {
    js: "/*! Avataaars by Pablo Stanley and Fang-Pen Lin. MIT notices in /licenses/ */",
  },
})
