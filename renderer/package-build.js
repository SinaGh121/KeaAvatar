import { build } from "esbuild"
import { readFile, writeFile, copyFile, mkdir } from "node:fs/promises"
import { resolve, relative } from "node:path"
const pkg = resolve("../packages/keaavatar")
const src = resolve("node_modules/avataaars/src")
const dist = resolve(pkg, "dist")
await mkdir(dist, { recursive: true })
const plugin = {
  name: "modern-context",
  setup(builder) {
    builder.onResolve({ filter: /^avataaars\/src\// }, ({ path }) => ({
      path: resolve(
        src,
        path.endsWith("piece")
          ? "avatar/piece.tsx"
          : path.split("/").pop() + "/index.tsx"
      ),
    }))
    builder.onResolve({ filter: /^\.\/Selector$/ }, () => ({
      path: resolve(pkg, "selector.jsx"),
    }))
    // Make original SVG references deterministic for hydration and unique per portrait.
    builder.onLoad({ filter: /\.tsx$/ }, async ({ path }) => {
      const text = await readFile(path, "utf8")
      if (!text.includes("uniqueId(")) return
      const file = relative(src, path).replace(/[^a-zA-Z0-9]/g, "_")
      const contents = text
        .replace(
          "import { uniqueId } from 'lodash'",
          'import { Prefix } from "kea-prefix"'
        )
        .replace(
          /(extends React\.Component[^\n{]*\{)/g,
          "$1\n static contextType=Prefix"
        )
        .replace(
          /private (\w+) = uniqueId\('[^']+'\)/g,
          (_, name) =>
            "get " +
            name +
            "(){return this.context+'-" +
            file +
            "-" +
            name +
            "'}"
        )
      if (
        contents.includes("uniqueId(") ||
        !contents.includes("contextType=Prefix")
      )
        throw Error(path)
      return { contents, loader: "tsx" }
    })
    builder.onResolve({ filter: /^kea-prefix$/ }, () => ({
      path: resolve(pkg, "selector.jsx"),
    }))
  },
}
for (const format of ["esm", "cjs"]) {
  await build({
    entryPoints: [resolve(pkg, "index.jsx")],
    bundle: true,
    external: ["react"],
    tsconfigRaw: { compilerOptions: { jsx: "react" } },
    format,
    plugins: [plugin],
    banner: {
      js: '"use client"; /*! Avataaars (c) 2017 Pablo Stanley, Fang-Pen Lin. MIT. See AVATAAARS-LICENSE.txt */',
    },
    outfile: resolve(dist, format === "esm" ? "index.mjs" : "index.cjs"),
  })
}
for (const name of ["Option", "OptionContext"])
  await copyFile(
    "node_modules/avataaars/dist/options/" + name + ".d.ts",
    resolve(dist, name + ".d.ts")
  )
const upstream = await readFile(
  "node_modules/avataaars/dist/index.d.ts",
  "utf8"
)
await writeFile(
  resolve(dist, "index.d.ts"),
  'import * as React from "react";\nimport Option from "./Option";\nimport OptionContext from "./OptionContext";\n' +
    upstream
      .slice(
        upstream.indexOf("export interface Props"),
        upstream.indexOf("export default class")
      )
      .replace(
        "avatarStyle: string;",
        "avatarStyle?: string; hatColor?: string; optionContext?: OptionContext;"
      ) +
    `
export {Option,OptionContext};
export declare const allOptions: Option[];
export declare enum AvatarStyle { Circle="Circle", Transparent="Transparent" }
export declare const AvatarProvider: React.Context<OptionContext|null>;
export declare class Avatar extends React.Component<Props> {}
export default function AvatarComponent(props: Props): React.ReactElement;
export declare function Piece(props: Props): React.ReactElement;
`
)
