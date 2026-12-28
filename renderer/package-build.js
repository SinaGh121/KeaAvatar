import { expandPath } from "./expand-path.js"
import { artwork } from "./layers.js"
import { createHash } from "node:crypto"
import { build } from "esbuild"
import {
  unlink,
  readdir,
  readFile,
  writeFile,
  copyFile,
  mkdir,
} from "node:fs/promises"
import { resolve, relative } from "node:path"
import { singlePaint } from "./paint.js"
const pkg = resolve("../packages/keaavatar")
const src = resolve("node_modules/avataaars/src")
const dist = resolve(pkg, "dist")
// Fail closed if the exact TSX or declarations expected by the transforms change.
const upstream = resolve(src, "..")
const paths = new Map()
const sourceHash = createHash("sha256")
const files = (await readdir(src, { recursive: true }))
  .map((file) => file.replaceAll("\\", "/"))
  .filter((file) => /\.tsx?$/.test(file))
  .sort()
for (const file of [
  ...files.map((file) => "src/" + file),
  "dist/options/Option.d.ts",
  "dist/options/OptionContext.d.ts",
]) {
  const text = await readFile(resolve(upstream, file), "utf8")
  for (const [, d] of text.matchAll(/\sd=['"]([^'"]{128,})['"]/g)) {
    paths.set(d, (paths.get(d) ?? 0) + 1)
  }
  sourceHash.update(file).update(text.replaceAll("\r\n", "\n"))
}
const digest = sourceHash.digest("hex")
if (
  digest !== "214a5fa3f56c5871e56a3de2c84fd04fd3c54c43ea5faf77c465e6fb53b5fdd1"
)
  throw Error(
    "Review Avataaars sources and declarations before rebuilding: " + digest
  )
await mkdir(dist, { recursive: true })
for (const name of [
  "LICENSE",
  "AVATAAARS-LICENSE.txt",
  "THIRD_PARTY_NOTICES.md",
]) {
  if (!(await readFile(resolve(pkg, name), "utf8")).trim()) throw Error(name)
}

function patchArtwork(path, source, onPaint) {
  // Static design layer labels are repeated and never referenced by the art.
  let text = singlePaint(path, source, onPaint).replace(
    /\s+id=(?:"[^"]*"|'[^']*')/g,
    ""
  )
  function replace(pattern, replacement) {
    const updated = text.replace(pattern, replacement)
    if (updated === text) throw Error("Unexpected Avataaars source: " + path)
    text = updated
  }
  if (
    path.startsWith("avatar/top/accessories/") &&
    !path.endsWith("/Blank.tsx")
  ) {
    // Change only the frame paint. Lens gradients and highlights stay intact.
    replace(
      /fill='(#252C2F|#D6EAF2|#F4F4F4)'/g,
      "fill={this.props.frame ?? '$1'}"
    )
  }
  if (path === "avatar/face/nose/Default.tsx") {
    replace("export default class Default", "class Default")
    text += `
      import FaceDetails from "kea-details"
      export default function Nose() {
        return <FaceDetails><Default /></FaceDetails>
      }`
  }
  if (path === "avatar/index.tsx" || path === "avatar/piece.tsx") {
    replace(
      /(<svg\s[^>]*)(>)/,
      "$1 {...this.props.svgProps}$2{this.props.svgMetadata}"
    )
  }
  if (path === "avatar/index.tsx") {
    text = 'import { CoveredSkin } from "kea-prefix"\n' + text
    replace(
      "<use xlinkHref={'#' + path3} />",
      "<use xlinkHref={'#' + path3} /><CoveredSkin />"
    )
    // The old unresolved mask isolated the transparent group in Chrome.
    // The float just below 1 preserves that layer and rounds to 255 alpha.
    replace(
      "mask={'url(#' + mask2 + ')'}",
      "mask={circle ? 'url(#' + mask2 + ')' : undefined} opacity={circle ? undefined : 0.99999994}"
    )
    replace("<desc>Created with getavataaars.com</desc>", "")
  }
  if (/^avatar\/top\/WinterHat[134]\.tsx$/.test(path)) {
    // Upstream references the brim path as a filter, painting black under white.
    replace(/(filter=\{[^}]+)path[24]/, "$1filter1")
  }
  if (path === "avatar/piece.tsx") {
    replace(' maskID="1234"', "")
    replace(' maskID="5678"', "")
  }
  // The upstream palette repeats the same painted group for every swatch.
  // Keep the group geometry and resolve its fill from the shared catalog.
  const palette = {
    "avatar/Skin.tsx": ["skinColor", "Light"],
    "avatar/clothes/Colors.tsx": ["clotheColor", "Gray01"],
    "avatar/top/HairColor.tsx": ["hairColor", "BrownDark"],
  }[path]
  if (palette) {
    const [key, fallback] = palette
    const group = text
      .match(/return\s*\(\s*(<g[\s\S]*?<\/g>)\s*\)/)[1]
      .replaceAll("this.props.maskID", "maskID")
    return `import * as React from "react"
      import {useSwatch} from "kea-prefix"
      export default function Palette({maskID}){
        const color=useSwatch("${key}","${fallback}")
        return ${group.replace(/mask=\{[^`]*`[^`]+`\}/, 'mask={maskID ? "url(#"+maskID+")" : undefined}')}
      }`
  }
  if (path === "avatar/clothes/Graphics.tsx") {
    // Keep the original graphics compositing layer for edge antialiasing
    // without referencing the standalone piece's nonexistent mask.
    const layer = " opacity={this.props.maskID ? undefined : 0.99999994}"
    replace(
      /mask=\{`url\(#\$\{this.props.maskID\}\)`\}/g,
      "mask={this.props.maskID ? 'url(#' + this.props.maskID + ')' : undefined}" +
        layer
    )
  }
  return text
}
const { options } = JSON.parse(await readFile("../lib/options.json", "utf8"))
const details = JSON.parse(await readFile("../lib/details.json", "utf8"))
Object.assign(options, details)
const additions = JSON.parse(await readFile("../lib/originals.json", "utf8"))
for (const [key, names] of Object.entries(additions)) {
  for (const name of names) {
    if (options[key].includes(name)) throw Error("Duplicate model " + name)
    options[key].push(name)
  }
}
const art = await artwork(src, options, additions)
// Intern identical long path strings without rounding any geometry.

const shared = [...paths].filter(([, n]) => n > 1).map(([d]) => d)
// Decode once per artwork module, never during a render. Skip scientific
// notation and compact syntax with adjacent numbers. Verify exact round trips.
function packPath(d) {
  if (!/^[ML][MLCQVASHTZ0-9., -]+$/.test(d)) return d
  const packed = d.replace(/(\d+)\.(\d+)/g, (raw, whole, fraction) => {
    if (whole.length > 3 || raw.length < 7) return raw
    const digits = Number("1" + whole + fraction)
    if (!Number.isSafeInteger(digits)) return raw
    return "BDF"[whole.length - 1] + digits.toString(36)
  })
  if (expandPath(packed) !== d) throw Error("SVG path round trip failed")
  return packed
}
const plugin = {
  name: "modern-context",
  setup(builder) {
    builder.onResolve({ filter: /^kea-expand$/ }, () => ({
      path: resolve("expand-path.js"),
    }))
    const catalog =
      builder.initialOptions.format === "esm"
        ? "./catalog.mjs"
        : "./catalog.cjs"
    builder.onResolve({ filter: /^\.\.\/\.\.\/lib\/catalog$/ }, () => ({
      path: catalog,
      external: true,
    }))
    builder.onResolve({ filter: /^kea-lazy$/ }, () => ({
      path: "lazy",
      namespace: "entry",
    }))
    builder.onLoad({ filter: /.*/, namespace: "entry" }, async () => ({
      contents:
        (await readFile(resolve(pkg, "index.jsx"), "utf8")).replace(
          '"kea-art"',
          '"kea-art-lazy"'
        ) + '\nexport {preloadAvatar} from "kea-art-lazy"',
      loader: "jsx",
      resolveDir: pkg,
    }))
    builder.onResolve({ filter: /^kea-art(-lazy)?$/ }, ({ path }) => ({
      path,
      namespace: "registry",
    }))
    builder.onLoad({ filter: /.*/, namespace: "registry" }, ({ path }) => ({
      contents: art.registry(
        path === "kea-art-lazy",
        builder.initialOptions.splitting
      ),
      resolveDir: src,
    }))
    builder.onResolve(
      { filter: /^\.\/art-.*\.mjs$/, namespace: "registry" },
      ({ path }) => ({ path, external: true })
    )
    builder.onResolve({ filter: /^kea-graphic:/ }, ({ path }) => ({
      path: path.split(":")[1],
      namespace: "graphic",
    }))
    builder.onLoad({ filter: /.*/, namespace: "graphic" }, ({ path }) => ({
      ...transform("avatar/clothes/Graphics.tsx", art.modules.get(path)),
      resolveDir: resolve(src, "avatar/clothes"),
    }))
    builder.onResolve({ filter: /^kea-path:/ }, ({ path }) => ({
      path,
      namespace: "paths",
    }))
    builder.onLoad({ filter: /.*/, namespace: "paths" }, ({ path }) => ({
      contents:
        "export default " + JSON.stringify(shared[Number(path.split(":")[1])]),
    }))
    let removed = 0
    builder.onEnd(() => {
      if (removed !== 46)
        throw Error("Unexpected number of single-paint layers: " + removed)
    })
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
      const file = relative(src, path).replaceAll("\\", "/")
      if (art.selectors.has(file))
        return { contents: art.selectors.get(file), loader: "tsx" }
      return transform(file, await readFile(path, "utf8"))
    })
    function transform(path, source) {
      const imports = new Set()
      const shapes = []
      const body = patchArtwork(path, source, () => removed++).replace(
        /\sd=['"]([^'"]{128,})['"]/g,
        (raw, d) => {
          const id = shared.indexOf(d)
          if (id === -1) {
            const packed = packPath(d)
            if (packed.length >= d.length) return raw
            imports.add('import {expandPath} from "kea-expand"')
            const name = "packedShape" + shapes.length
            shapes.push(
              "const " + name + "=expandPath(" + JSON.stringify(packed) + ")"
            )
            return " d={" + name + "}"
          }
          imports.add("import shape" + id + ' from "kea-path:' + id + '"')
          return " d={shape" + id + "}"
        }
      )
      const text = [...imports, ...shapes, body].join("\n")
      if (!text.includes("uniqueId(")) return { contents: text, loader: "tsx" }
      const file = path.replace(/[^a-zA-Z0-9]/g, "_")
      const contents = text
        .replace(
          "import { uniqueId } from 'lodash'",
          'import { Prefix } from "kea-prefix"'
        )
        .replace(
          /(extends React\.Component[^\n{]*\{)/g,
          "$1\n static contextType=Prefix"
        )
        .replace(/private \w+ = uniqueId\('[^']+'\)/g, "")
        // Build the prefix once per layer instead of emitting a getter for each ID.
        .replace(/const \{([\w,\s]+)\} = this(?![.\w])/g, (_, fields) => {
          const names = fields
            .split(",")
            .map((name) => name.trim())
            .filter(Boolean)
          if (
            !names.every((name) =>
              text.includes("private " + name + " = uniqueId(")
            )
          )
            throw Error(path)
          return (
            `const baseId = this.context + "-${file}-";` +
            names.map((name) => `const ${name} = baseId + "${name}";`).join("")
          )
        })
      if (
        contents.includes("uniqueId(") ||
        !contents.includes("contextType=Prefix")
      )
        throw Error(path)
      return { contents, loader: "tsx" }
    }
    builder.onResolve({ filter: /^kea-details$/ }, () => ({
      path: resolve("artwork/FaceDetails.jsx"),
    }))
    builder.onResolve({ filter: /^kea-prefix$/ }, () => ({
      path: resolve(pkg, "selector.jsx"),
    }))
  },
}
for (const format of ["esm", "cjs"]) {
  await build({
    entryPoints: ["../lib/catalog.ts"],
    bundle: true,
    format,
    outfile: resolve(dist, format === "esm" ? "catalog.mjs" : "catalog.cjs"),
  })
  const ext = format === "esm" ? "mjs" : "cjs"
  await build({
    entryPoints: ["../lib/ai.ts"],
    bundle: true,
    format,
    outfile: resolve(dist, "ai." + ext),
    plugins: [
      {
        name: "shared-catalog",
        setup(builder) {
          builder.onResolve({ filter: /^\.\/catalog$/ }, () => ({
            path: "./catalog." + ext,
            external: true,
          }))
        },
      },
    ],
  })
  const result = await build({
    entryPoints:
      format === "esm"
        ? {
            components: resolve(pkg, "index.jsx"),
            lazy: "kea-lazy",
            ...art.entries,
          }
        : [resolve(pkg, "index.jsx")],
    minify: true,
    metafile: true,
    bundle: true,
    define: { "process.env.NODE_ENV": "process.env.NODE_ENV" },
    external: ["react"],
    tsconfigRaw: { compilerOptions: { jsx: "react" } },
    format,
    plugins: [plugin],
    banner: {
      js: '"use client"; /*! Avataaars (c) 2017 Pablo Stanley, Fang-Pen Lin. MIT. See AVATAAARS-LICENSE.txt */',
    },
    ...(format === "esm"
      ? {
          splitting: true,
          outdir: dist,
          outExtension: { ".js": ".mjs" },
          chunkNames: "art-[hash]",
        }
      : { outfile: resolve(dist, "index.cjs") }),
  })
  if (format === "esm") {
    const outputs = new Set(
      Object.keys(result.metafile.outputs).map((file) => resolve(file))
    )
    for (const file of await readdir(dist)) {
      if (
        /^art-(?:[A-Z0-9]{8}|[a-zA-Z]+Type-[a-zA-Z0-9]+)\.mjs$/.test(file) &&
        !outputs.has(resolve(dist, file))
      )
        await unlink(resolve(dist, file))
    }
  }
}
// Keep the React graph removable for consumers importing only catalog values.
await writeFile(
  resolve(dist, "index.mjs"),
  `"use client";
export { default, Avatar, AvatarProvider, Piece, Option, OptionContext, allOptions } from "./components.mjs";
export * from "./catalog.mjs";
`
)
for (const name of ["Option", "OptionContext"])
  await copyFile(
    "node_modules/avataaars/dist/options/" + name + ".d.ts",
    resolve(dist, name + ".d.ts")
  )
options.pieceType = JSON.parse(
  await readFile(resolve(pkg, "pieces.json"), "utf8")
)
const values = Object.entries(options)
  .map(
    ([key, choices]) =>
      "  " +
      key +
      (Object.hasOwn(details, key) ? "?: " : ": ") +
      choices.map((value) => JSON.stringify(value)).join(" | ") +
      ";"
  )
  .join("\n")
const { presets, colors } =
  await import("../packages/keaavatar/dist/catalog.mjs")
const keys = (object) =>
  Object.keys(object)
    .map((key) => JSON.stringify(key))
    .join(" | ")
const catalogTypes = `export interface AvatarOptions {
${values}
}
${Object.keys(options)
  .map(
    (key) =>
      "export type " +
      (key === "avatarStyle"
        ? "AvatarStyleValue"
        : key[0].toUpperCase() + key.slice(1)) +
      ' = Required<AvatarOptions>["' +
      key +
      '"];'
  )
  .join("\n")}
export type AvatarConfig = Partial<Omit<AvatarOptions, "pieceType">>;
export type PieceConfig = AvatarConfig & Pick<AvatarOptions, "pieceType">;
export declare function validateAvatarConfig(input: unknown): { config: Partial<AvatarOptions>; invalidKeys: string[] };
export declare enum AvatarStyle { Circle="Circle", Transparent="Transparent" }
export declare function isAvatarOption<K extends keyof AvatarOptions>(key: K, value: unknown): value is Required<AvatarOptions>[K];
type Portrait = Required<Omit<AvatarOptions, "pieceType">>;
export declare function encodeAvatar(avatar: Omit<AvatarOptions, "pieceType">): string;
export declare function decodeAvatar(code: string): Portrait | null;
export declare const options: { readonly [K in keyof Portrait]: readonly Portrait[K][] };
export declare const pieceTypes: readonly PieceType[];
export declare const colors: { readonly [K in ${keys(colors)}]: Readonly<Record<Portrait[K], string>> };
export declare const presets: Readonly<Record<${keys(presets)}, Readonly<Portrait>>>;
export declare function generateAvatar(seed?: string | number, overrides?: AvatarConfig): Portrait;
`
for (const name of ["catalog.d.cts", "catalog.d.ts"])
  await writeFile(resolve(dist, name), catalogTypes)
await writeFile(
  resolve(dist, "catalog.d.mts"),
  'export * from "./catalog.cjs";\n'
)
const types = `import * as React from "react";
import Option from "./Option";
import OptionContext from "./OptionContext";
export { Option, OptionContext };
export * from "./catalog.cjs";
import type { AvatarOptions } from "./catalog.cjs";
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
export declare const allOptions: Option[];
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

await writeFile(
  resolve(dist, "lazy.d.mts"),
  `export * from "./index.mjs";
export { default } from "./index.mjs";
import type { AvatarConfig } from "./catalog.mjs";
export declare function preloadAvatar(config?: AvatarConfig): Promise<void>;
`
)

const aiTypes = `import type { options, colors, presets, generateAvatar } from "./catalog.cjs";
export declare function getAvatarCatalog(): { version: string; options: typeof options; colors: typeof colors; defaults: typeof presets["classic-v1"]; reference: string };
export declare function getAvatarPrompt(mode?: "short" | "full"): string;
export declare function parseAvatarResponse(input: unknown): { avatar: ReturnType<typeof generateAvatar>; code: string; url: string } | null;
`
for (const name of ["ai.d.ts", "ai.d.cts", "ai.d.mts"])
  await writeFile(resolve(dist, name), aiTypes)
