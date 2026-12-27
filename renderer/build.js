import { build } from "esbuild"
import { readFile } from "node:fs/promises"
import { relative, resolve } from "node:path"
import { singlePaint } from "./paint.js"

const src = resolve("node_modules/avataaars/src")

await build({
  entryPoints: ["index.js"],
  bundle: true,
  minify: true,
  format: "esm",
  plugins: [
    {
      name: "single-paint",
      setup(builder) {
        builder.onLoad({ filter: /\.tsx$/ }, async ({ path }) => {
          const file = relative(src, path).replaceAll("\\", "/")
          const source = await readFile(path, "utf8")
          const contents =
            file === "options/Selector.tsx"
              ? source.replace(
                  "return result",
                  "return result ?? this.props.fallbackArtwork ?? null"
                )
              : singlePaint(file, source)
          return { contents, loader: "tsx" }
        })
      },
    },
  ],
  define: { "process.env.NODE_ENV": '"production"' },
  outfile: "../lib/render.js",
  banner: {
    js: "/*! Avataaars by Pablo Stanley and Fang-Pen Lin. MIT notices in /licenses/ */",
  },
})
