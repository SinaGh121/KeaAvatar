import { build } from "esbuild"
import { readFile, writeFile, copyFile, mkdir } from "node:fs/promises"
import { resolve, relative } from "node:path"
import { singlePaint } from "./paint.js"
const pkg = resolve("../packages/keaavatar")
const src = resolve("node_modules/avataaars/src")
const dist = resolve(pkg, "dist")
await mkdir(dist, { recursive: true })
for (const name of [
  "LICENSE",
  "AVATAAARS-LICENSE.txt",
  "THIRD_PARTY_NOTICES.md",
]) {
  if (!(await readFile(resolve(pkg, name), "utf8")).trim()) throw Error(name)
}

function patchArtwork(path, source) {
  // Static design layer labels are repeated and never referenced by the art.
  let text = singlePaint(path, source).replace(/\s+id=(?:"[^"]*"|'[^']*')/g, "")
  function replace(pattern, replacement) {
    const updated = text.replace(pattern, replacement)
    if (updated === text) throw Error("Unexpected Avataaars source: " + path)
    text = updated
  }
  if (path === "avatar/index.tsx" || path === "avatar/piece.tsx") {
    replace(
      /(<svg\s[^>]*)(>)/,
      "$1 {...this.props.svgProps}$2{this.props.svgMetadata}"
    )
  }
  if (path === "avatar/index.tsx") {
    // The old unresolved mask isolated the transparent group in Chrome.
    // The float just below 1 preserves that layer and rounds to 255 alpha.
    replace(
      "mask={'url(#' + mask2 + ')'}",
      "mask={circle ? 'url(#' + mask2 + ')' : undefined} opacity={circle ? undefined : 0.99999994}"
    )
    replace("<desc>Created with getavataaars.com</desc>", "")
  }
  if (path === "avatar/piece.tsx") {
    replace(' maskID="1234"', "")
    replace(' maskID="5678"', "")
  }
  if (path === "avatar/Skin.tsx" || path === "avatar/clothes/Graphics.tsx") {
    // Keep the original graphics compositing layer for edge antialiasing
    // without referencing the standalone piece's nonexistent mask.
    const layer =
      path === "avatar/clothes/Graphics.tsx"
        ? " opacity={this.props.maskID ? undefined : 0.99999994}"
        : ""
    replace(
      /mask=\{`url\(#\$\{this.props.maskID\}\)`\}/g,
      "mask={this.props.maskID ? 'url(#' + this.props.maskID + ')' : undefined}" +
        layer
    )
  }
  return text
}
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
      const text = patchArtwork(
        relative(src, path).replaceAll("\\", "/"),
        await readFile(path, "utf8")
      )
      if (!text.includes("uniqueId(")) return { contents: text, loader: "tsx" }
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
    define: { "process.env.NODE_ENV": "process.env.NODE_ENV" },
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
const { options } = JSON.parse(await readFile("../lib/options.json", "utf8"))
options.pieceType = JSON.parse(
  await readFile(resolve(pkg, "pieces.json"), "utf8")
)
const values = Object.entries(options)
  .map(
    ([key, choices]) =>
      "  " +
      key +
      ": " +
      choices.map((value) => JSON.stringify(value)).join(" | ") +
      ";"
  )
  .join("\n")
const types = `import * as React from "react";
import Option from "./Option";
import OptionContext from "./OptionContext";
export { Option, OptionContext };
export interface AvatarOptions {
${values}
}
${Object.keys(options)
  .map(
    (key) =>
      "export type " +
      (key === "avatarStyle"
        ? "AvatarStyleValue"
        : key[0].toUpperCase() + key.slice(1)) +
      ' = AvatarOptions["' +
      key +
      '"];'
  )
  .join("\n")}
export type AvatarConfig = Partial<Omit<AvatarOptions, "pieceType">>;
export type PieceConfig = AvatarConfig & Pick<AvatarOptions, "pieceType">;
export declare function validateAvatarConfig(input: unknown): { config: Partial<AvatarOptions>; invalidKeys: string[] };
type LegacyOptions = { [K in keyof AvatarOptions]?: AvatarOptions[K] | (string & {}) };
type SvgProps = Pick<React.SVGProps<SVGSVGElement>,
  "id" | "preserveAspectRatio" | "opacity" | "className" | "style" | "width" | "height" | "viewBox" | "role" |
  "aria-label" | "aria-labelledby" | "aria-describedby" | "aria-hidden" | "focusable">;
interface SharedProps extends LegacyOptions, SvgProps {
  [key: \`data-\${string}\`]: string | number | boolean | undefined;
  size?: string | number;
  title?: string;
  description?: string;
  decorative?: boolean;
  idPrefix?: string;
  optionContext?: OptionContext;
}
export interface AvatarProps extends SharedProps {
  /** @deprecated Only Piece uses pieceType. */
  pieceType?: LegacyOptions["pieceType"];
  /** @deprecated Only Piece uses pieceSize. */
  pieceSize?: string | number;
}
export interface PieceProps extends SharedProps {
  pieceSize?: string | number;
}
export interface Props extends PieceProps {}
export declare function isAvatarOption<K extends keyof AvatarOptions>(key: K, value: unknown): value is AvatarOptions[K];
export declare const allOptions: Option[];
export declare enum AvatarStyle { Circle="Circle", Transparent="Transparent" }
export declare const AvatarProvider: React.Context<OptionContext|null>;
export declare class Avatar extends React.Component<Props> {}
export default function AvatarComponent(props: AvatarProps): React.ReactElement;
export declare function Piece(props: PieceProps): React.ReactElement;
`
// Keep one set of nominal Option classes across both module formats.
for (const name of ["index.d.ts", "index.d.cts"])
  await writeFile(resolve(dist, name), types)
await writeFile(
  resolve(dist, "index.d.mts"),
  `export * from "./index.cjs";
import type { AvatarProps } from "./index.cjs";
export default function AvatarComponent(props: AvatarProps): import("react").ReactElement;
`
)
