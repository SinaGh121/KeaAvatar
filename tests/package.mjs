import { gzipSync } from "node:zlib"
import { checkLazy } from "./lazy.mjs"
import assert from "node:assert/strict"
import { execFileSync } from "node:child_process"
import {
  readFileSync,
  mkdtempSync,
  mkdirSync,
  rmSync,
  writeFileSync,
} from "node:fs"
import { createRequire } from "node:module"
import { tmpdir } from "node:os"
import { join, resolve } from "node:path"
import { chromium } from "playwright"

const renderer = createRequire(resolve("renderer/package.json"))
const { buildSync } = renderer("esbuild")
const root = mkdtempSync(join(tmpdir(), "keaavatar-pack-"))
const npm = (...args) =>
  execFileSync(process.execPath, [process.env.npm_execpath, ...args], {
    encoding: "utf8",
  })
const browser = await chromium.launch({ channel: "chrome" })
try {
  const [pack] = JSON.parse(
    npm("pack", "./packages/keaavatar", "--json", "--pack-destination", root)
  )
  const archive = "../" + pack.filename
  console.log(pack.integrity)
  for (const path of [
    "LICENSE",
    "AVATAAARS-LICENSE.txt",
    "THIRD_PARTY_NOTICES.md",
    ...["mjs", "cjs", "d.mts", "d.cts", "d.ts"].map(
      (ext) => "dist/catalog." + ext
    ),
    "dist/ai.cjs",
    "dist/ai.mjs",
    "dist/ai.d.mts",
    "dist/ai.d.cts",
    "dist/ai.d.ts",
    "dist/components.mjs",
    "dist/lazy.mjs",
    "dist/lazy.d.mts",
    "dist/index.mjs",
    "dist/index.cjs",
    "dist/index.d.ts",
    "dist/index.d.mts",
    "dist/index.d.cts",
    "dist/Option.d.ts",
    "dist/OptionContext.d.ts",
  ]) {
    assert.ok(
      pack.files.some((file) => file.path === path && file.size > 0),
      path
    )
  }
  for (const [version, types] of [
    ["17.0.2", "17.0.95"],
    ["18.3.1", "18.3.33"],
    ["19.3.1", "19.3.4"],
  ]) {
    const cwd = join(root, version)
    mkdirSync(cwd)
    writeFileSync(
      join(cwd, "package.json"),
      JSON.stringify({
        private: true,
        type: "module",
        dependencies: {
          react: version,
          "react-dom": version,
          "@types/react": types,
          keaavatar: "file:" + archive,
          avataaars: "file:" + archive,
        },
      })
    )
    execFileSync(
      process.execPath,
      [
        process.env.npm_execpath,
        "install",
        "--ignore-scripts",
        "--no-audit",
        "--no-fund",
        "--prefer-offline",
      ],
      { cwd, stdio: "inherit" }
    )

    const req = createRequire(join(cwd, "package.json"))
    const react = req("react")
    const lib = req("keaavatar")
    const catalog = req("keaavatar/catalog")
    const readme = readFileSync(
      join(cwd, "node_modules/keaavatar/README.md"),
      "utf8"
    )
    assert.equal(readme.match(/# KeaAvatar/g)?.length, 1)
    assert.equal(readme.match(/npm install keaavatar/g)?.length, 1)
    assert.ok(readme.includes("marker `$`"))
    const ai = req("keaavatar/ai")
    assert.equal(
      ai.parseAvatarResponse("/?topType=LongHairBob").code,
      "K11GT8RPVS8CF"
    )
    assert.deepEqual(
      ai.parseAvatarResponse("/?seed=Sam").avatar,
      catalog.generateAvatar("Sam")
    )
    assert.deepEqual(ai.getAvatarCatalog().options, catalog.options)
    assert.equal(
      ai.parseAvatarResponse(ai.getAvatarCatalog().defaults).code,
      "K14RWVZ563E53"
    )
    assert.ok(
      ai.getAvatarPrompt().includes(JSON.stringify(ai.getAvatarCatalog()))
    )
    assert.deepEqual(
      catalog.generateAvatar("stable"),
      lib.generateAvatar("stable")
    )
    if (version.startsWith("19.")) {
      for (const [path, name] of [
        ["keaavatar", "default"],
        ["keaavatar", "Piece"],
        ["keaavatar", "AvatarStyle"],
        ["keaavatar/catalog", "AvatarStyle"],
        ["keaavatar/catalog", "*"],
        ["keaavatar/ai", "*"],
      ]) {
        const spec = name === "*" ? "* as value" : "{" + name + " as value}"
        const result = buildSync({
          stdin: {
            resolveDir: cwd,
            contents:
              "import " + spec + ' from "' + path + '"; window.output=value',
          },
          minify: true,
          bundle: true,
          write: false,
          external: ["react"],
          metafile: true,
        })
        const bytes = gzipSync(result.outputFiles[0].contents).length
        console.log(path, name, bytes, "gzip bytes")
        // Keep both the uncompressed JS and the transfer size below 1.5.0.
        if (name === "default" || name === "Piece") {
          console.log(name, result.outputFiles[0].contents.length, "raw bytes")
          assert.ok(result.outputFiles[0].contents.length < 305000)
          assert.ok(bytes < 119000)
        }
        if (name === "AvatarStyle") assert.ok(bytes < 5000)
        if (path === "keaavatar/ai") {
          assert.deepEqual(
            Object.values(result.metafile.outputs)[0].imports,
            []
          )
          assert.ok(
            Object.keys(result.metafile.inputs).every(
              (file) => file === "<stdin>" || /\/(ai|catalog)\.mjs$/.test(file)
            )
          )
        }
        if (path === "keaavatar/catalog") {
          assert.ok(bytes < 5000)
          assert.deepEqual(
            Object.values(result.metafile.outputs)[0].imports,
            []
          )
          assert.ok(
            Object.keys(result.metafile.inputs).every(
              (file) => file === "<stdin>" || file.endsWith("/catalog.mjs")
            )
          )
        }
      }
    }
    assert.deepEqual(
      lib.decodeAvatar(catalog.encodeAvatar(lib.presets["classic-v1"])),
      catalog.presets["classic-v1"]
    )
    assert.equal(react.version, version)
    assert.equal(req("avataaars").AvatarStyle.Circle, "Circle")
    assert.equal(lib.isAvatarOption("pieceType", "accesories"), true)
    assert.equal(lib.isAvatarOption("eyeType", "typo"), false)
    const input = Object.freeze(
      JSON.parse(
        '{"pieceType":"accesories","eyeType":"typo","__proto__":{},"size":12,"mouthType":"Smile"}'
      )
    )
    assert.deepEqual(lib.validateAvatarConfig(input), {
      config: { pieceType: "accesories", mouthType: "Smile" },
      invalidKeys: ["eyeType", "__proto__", "size"],
    })
    for (const bad of [null, [], false, "Smile"])
      assert.deepEqual(lib.validateAvatarConfig(bad), {
        config: {},
        invalidKeys: ["$"],
      })
    for (const [module, mode] of [
      ["nodenext", "nodenext"],
      ["esnext", "bundler"],
    ]) {
      writeFileSync(
        join(cwd, "test.tsx"),
        `
        import Avatar, { AvatarStyle, Piece, isAvatarOption, type AvatarOptions, type AvatarConfig, type PieceConfig, type TopType, validateAvatarConfig } from "keaavatar"
        import { getAvatarPrompt, parseAvatarResponse, getAvatarCatalog } from "keaavatar/ai"
        const prompt: string = getAvatarPrompt("short")
        const result = parseAvatarResponse(getAvatarCatalog().defaults)
        if(result) encodeAvatar(result.avatar)
        import Legacy from "avataaars"
        import Lazy, { Piece as LazyPiece, preloadAvatar } from "keaavatar/lazy"
        const warm: Promise<void> = preloadAvatar({eyeType:"Wink"})
        // @ts-expect-error Only valid catalog options can be preloaded.
        preloadAvatar({eyeType:"unknown"})
        const lazy = <><Lazy topType="LongHairBob"/><LazyPiece pieceType="eyes"/></>
        import { encodeAvatar, decodeAvatar, generateAvatar, presets, colors, options, type SkinColor } from "keaavatar/catalog"
        const restored = decodeAvatar(encodeAvatar(generateAvatar(0)))
        const fromCode = restored && <Avatar {...restored} />
        const details: AvatarConfig = {frecklesType:"Light", frameColor:"Gold"}
        const {frecklesType, frameColor, ...old} = generateAvatar(0)
        encodeAvatar(old)
        encodeAvatar({...old,...details})
        // @ts-expect-error Unknown frame colors are not in the catalog.
        const badFrame: AvatarConfig = {frameColor:"unknown"}
        // @ts-expect-error All 14 original fields are required for an exact code.
        encodeAvatar({topType: "NoHair"})
        const tone: SkinColor = options.skinColor[0]
        const swatch: string = colors.skinColor[tone]
        const generated: AvatarConfig = generateAvatar(0, { skinColor: tone })
        const custom = <Avatar {...presets["classic-v1"]} />
        // @ts-expect-error Invalid preset name
        const badPreset = presets["fake"]
        // @ts-expect-error Invalid override
        generateAvatar("a", {eyeType:"typo"})
        const top: TopType = "LongHairBob"
        const profile: AvatarConfig = { topType: top }
        const piece: PieceConfig = { pieceType: "accesories" }
        const checked: Partial<AvatarOptions> = validateAvatarConfig(profile).config
        // @ts-expect-error A strict piece requires its selector.
        const missing: PieceConfig = {}
        // @ts-expect-error Invalid literal in a strict config.
        const typo: AvatarConfig = { topType: "LongHairBobb" }
        // @ts-expect-error Events are not forwarded.
        const event = <Avatar onClick={() => {}} />
        const sized = <Piece {...piece} size="2em" title="Eyes" description="Sample" decorative data-test="art" />
        const key: string = "LongHairBob"
        const strict: Partial<AvatarOptions> = { mouthType: "Smile" }
        // @ts-expect-error Unknown options must fail strict validation.
        const bad: Partial<AvatarOptions> = { mouthType: "typo" }
        export const view = <><Avatar topType={key} avatarStyle={AvatarStyle.Circle} {...strict} />
          <Piece pieceSize={80} pieceType="accesories" aria-label="Glasses" />
          <Legacy idPrefix="profile" /></>
        if (isAvatarOption("topType",key)) { const valid: AvatarOptions["topType"] = key }
      `
      )
      const files = ["test.tsx"]
      if (mode === "nodenext") {
        writeFileSync(
          join(cwd, "test.cts"),
          'import lib = require("keaavatar"); import c = require("keaavatar/catalog"); lib.default(c.generateAvatar(0)); lib.Piece({pieceType:"eyes"})'
        )
        files.push("test.cts")
      }
      execFileSync(
        process.execPath,
        [
          resolve("node_modules/typescript/bin/tsc"),
          "--strict",
          "--noEmit",
          "--jsx",
          "react-jsx",
          "--target",
          "es2022",
          "--module",
          module,
          "--moduleResolution",
          mode,
          ...files,
        ],
        { cwd, stdio: "inherit" }
      )
    }
    const props = [
      { topType: "LongHairBob", title: "Author", description: "Bob", size: 96 },
      { idPrefix: "second", topType: "LongHairBob" },
    ]
    const render = () =>
      req("react-dom/server").renderToString(
        react.createElement(
          "section",
          null,
          ...props.map((p) => react.createElement(lib.default, p))
        )
      )
    const html = render()
    assert.equal(render(), html)
    const legacy = version.startsWith("17.")
    const client = buildSync({
      stdin: {
        resolveDir: cwd,
        contents: `
      import React from "react"
      import Avatar from "keaavatar"
      import { ${legacy ? "hydrate" : "hydrateRoot"} } from "react-dom${legacy ? "" : "/client"}"
      const root=document.querySelector("main")
      function App(){
        const [mouth,setMouth]=React.useState(undefined)
        React.useEffect(()=>{window.change=()=>setMouth("Smile")},[])
        return React.createElement("section",null,...${JSON.stringify(props)}.map(p=>React.createElement(Avatar,{...p,mouthType:mouth})))
      }
      const app=React.createElement(App)
      ${legacy ? "hydrate(app,root)" : "hydrateRoot(root,app)"}
    `,
      },
      bundle: true,
      write: false,
      define: { "process.env.NODE_ENV": '"development"' },
    })
    const page = await browser.newPage()
    const errors = []
    page.on("pageerror", (error) => errors.push(error.message))
    page.on("console", (msg) => {
      if (msg.type() === "error") errors.push(msg.text())
    })
    await page.setContent("<main>" + html + "</main>")
    await page.addScriptTag({ content: client.outputFiles[0].text })
    await page.waitForFunction(() => window.change !== undefined)
    const start = await page.locator("section").innerHTML()
    await page.evaluate(() => window.change())
    await page.waitForFunction(
      (old) => document.querySelector("section").innerHTML !== old,
      start
    )
    assert.deepEqual(errors, [])
    assert.equal(
      await page.evaluate(() => {
        const ids = Array.from(
          document.querySelectorAll("svg [id]"),
          (el) => el.id
        )
        return ids.length === new Set(ids).size
      }),
      true
    )
    await page.close()
    await checkLazy({
      browser,
      buildSync,
      cwd,
      legacy,
      react,
      lib,
      server: req("react-dom/server"),
    })
    console.log(
      pack.filename,
      version,
      "passed types, alias, SSR, hydration and update checks"
    )
  }
} finally {
  await browser.close()
  rmSync(root, { recursive: true, force: true })
}
