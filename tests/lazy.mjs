import additions from "../lib/originals.json" with { type: "json" }
import assert from "node:assert/strict"
import { basename } from "node:path"
import { gzipSync } from "node:zlib"

export async function checkLazy({
  browser,
  buildSync,
  cwd,
  legacy,
  react,
  lib,
  server,
}) {
  const bundle = buildSync({
    stdin: {
      resolveDir: cwd,
      loader: "jsx",
      contents: `
      import React from "react"
      import { ${legacy ? "render" : "createRoot"} } from "react-dom${legacy ? "" : "/client"}"
      import Avatar, {Piece, preloadAvatar} from "keaavatar/lazy"
      window.preload = preloadAvatar
      const el = document.querySelector("main")
      ${legacy ? "" : "const root=createRoot(el)"}
      window.show = (props) => {
        const Image = props.pieceType ? Piece : Avatar
        const view = <React.Suspense fallback="Loading"><Image {...props} /></React.Suspense>
        ${legacy ? "render(view,el)" : "root.render(view)"}
      }
    `,
    },
    format: "esm",
    bundle: true,
    minify: true,
    splitting: true,
    write: false,
    outdir: "output",
    chunkNames: "[name]-[hash]",
    define: { "process.env.NODE_ENV": '"production"' },
  })
  const scripts = new Map(
    bundle.outputFiles.map((f) => [basename(f.path), f.contents])
  )
  const page = await browser.newPage()
  const requested = []
  let studio = []
  const failures = []
  page.on("pageerror", (error) => failures.push(error.message))
  await page.route("https://fixture.test/**", (route) => {
    const name = basename(new URL(route.request().url()).pathname)
    if (!name)
      return route.fulfill({
        contentType: "text/html",
        body: '<main></main><script type="module" src="/stdin.js"></script>',
      })
    requested.push(name)
    return route.fulfill({
      contentType: "application/javascript",
      body: Buffer.from(scripts.get(name)),
    })
  })
  try {
    await page.goto("https://fixture.test/")
    const selected = () =>
      requested.filter(
        (name) => name.startsWith("art-") && name.split("-").length >= 4
      )
    assert.deepEqual(selected(), [])
    for (const props of [
      { pieceType: "eyes", eyeType: "Happy" },
      { pieceType: "eyes", eyeType: "Wink" },
      {
        ...lib.presets["studio-v1"],
        noseType: "Angled",
        frecklesType: "Light",
        frameColor: "Gold",
      },
      { ...lib.presets["winter-v1"] },
      ...Array.from(
        { length: Math.max(...Object.values(additions).map((v) => v.length)) },
        (_, i) =>
          Object.fromEntries(
            Object.entries(additions).map(([key, values]) => [
              key,
              values[i % values.length],
            ])
          )
      ),
    ]) {
      if (props.graphicType === "Diamond") {
        await page.reload()
        requested.length = 0
        await page.evaluate((props) => window.preload(props), props)
        const paths = selected()
          .map((file) => file.slice(0, file.lastIndexOf("-")))
          .sort()
        const expected = Object.entries(props)
          .filter(
            ([key]) =>
              key.endsWith("Type") &&
              key !== "noseType" &&
              key !== "frecklesType"
          )
          .map(([key, value]) => "art-" + key + "-" + value)
          .sort()
        assert.deepEqual(paths, expected)
        await page.evaluate((props) => window.preload(props), props)
        assert.equal(selected().length, paths.length)
      }
      props.idPrefix = "sample"
      const expected = server.renderToStaticMarkup(
        react.createElement(props.pieceType ? lib.Piece : lib.default, props)
      )
      await page.evaluate((props) => window.show(props), props)
      await page.waitForFunction(
        (html) => {
          const template = document.createElement("template")
          template.innerHTML = html
          // Suspense can leave an empty style attribute after revealing the SVG.
          return (
            template.content.firstChild.outerHTML ===
            document
              .querySelector("main svg")
              ?.outerHTML.replace(' style=""', "")
          )
        },
        expected,
        { timeout: 5000 }
      )
      if (props.eyeType === "Happy" && props.pieceType)
        assert.equal(selected().length, 1)
      if (props.graphicType === "Diamond")
        studio = selected().map((file) => file.slice(0, file.lastIndexOf("-")))
    }
    assert.ok(
      selected().some((name) => name.startsWith("art-graphicType-Diamond-"))
    )
    assert.ok(!selected().some((name) => name.includes("LongHairFrida")))
    for (const [topType, hidden] of [
      ["Hijab", "facialHairType"],
      ["Eyepatch", "accessoriesType"],
    ]) {
      await page.reload()
      requested.length = 0
      await page.evaluate(
        (topType) => window.preload({ topType, eyeType: "__proto__" }),
        topType
      )
      assert.equal(selected().length, 6)
      assert.ok(
        selected().some((file) => file.startsWith("art-eyeType-Default-"))
      )
      assert.ok(
        !selected().some(
          (file) =>
            file.startsWith("art-" + hidden + "-") ||
            file.startsWith("art-graphicType-")
        )
      )
    }
    assert.deepEqual(failures, [])
    console.log(
      "Preloaded studio portrait",
      studio.length,
      "models, React",
      react.version
    )
  } finally {
    await page.close()
  }

  if (!react.version.startsWith("19.")) return
  const result = buildSync({
    stdin: {
      resolveDir: cwd,
      contents: 'import Avatar from "keaavatar/lazy"; window.output=Avatar',
    },
    format: "esm",
    minify: true,
    external: ["react"],
    bundle: true,
    splitting: true,
    write: false,
    metafile: true,
    outdir: "output",
    chunkNames: "[name]-[hash]",
  })
  const initial = new Set()
  function visit(path) {
    if (initial.has(path)) return
    initial.add(path)
    for (const dep of result.metafile.outputs[path].imports)
      if (!dep.external && dep.kind !== "dynamic-import") visit(dep.path)
  }
  visit("output/stdin.js")
  const size = () =>
    result.outputFiles
      .filter((file) => initial.has("output/" + basename(file.path)))
      .reduce((sum, file) => sum + gzipSync(file.contents).length, 0)
  const bytes = size()
  assert.ok(bytes < 9800)
  console.log("Lazy entry including static dependencies", bytes, "gzip bytes")
  for (const name of studio) {
    const chunk = Object.keys(result.metafile.outputs).find((file) =>
      basename(file).startsWith(name + "-")
    )
    assert.ok(chunk, name)
    visit(chunk)
  }
  assert.ok(studio.length === 8 && size() < 21000)
  console.log(
    "studio-v1 with lazy entry",
    size(),
    "gzip bytes",
    studio.join(", ")
  )
}
