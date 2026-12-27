import { checkEdges } from "./edges.mjs"
import assert from "node:assert/strict"
import { createRequire } from "node:module"
import { readFileSync } from "node:fs"
import { chromium, firefox, webkit } from "playwright"
import { initWasm, Resvg } from "@resvg/resvg-wasm"
import React from "react"
import { renderToStaticMarkup } from "react-dom/server"
import Avatar, { Piece } from "../packages/keaavatar/dist/index.mjs"

const require = createRequire(import.meta.url)
await initWasm(readFileSync(require.resolve("@resvg/resvg-wasm/index_bg.wasm")))
function png(Component, props) {
  const renderer = new Resvg(
    renderToStaticMarkup(React.createElement(Component, props))
  )
  const image = renderer.render()
  assert.ok(image.pixels.some(Boolean))
  const bytes = image.asPng().slice()
  image.free()
  renderer.free()
  return bytes
}
for (const [component, props] of [
  [Avatar, { avatarStyle: "Circle" }],
  [Avatar, { avatarStyle: "Transparent" }],
  [Piece, { pieceType: "skin" }],
  [Piece, { pieceType: "graphics" }],
]) {
  const named = png(component, {
    ...props,
    title: "Author & <test>",
    description: "Smile",
  })
  assert.ok(Buffer.from(named).equals(png(component, props)))
}

const { buildSync } = createRequire(
  new URL("../renderer/package.json", import.meta.url)
)("esbuild")
const client = buildSync({
  stdin: {
    resolveDir: process.cwd(),
    loader: "jsx",
    contents: `
    import React from "react"
    import {createRoot} from "react-dom/client"
    import {flushSync} from "react-dom"
    import Avatar, {Piece, AvatarProvider, allOptions, OptionContext} from "./packages/keaavatar/dist/index.mjs"
    const root = createRoot(document.querySelector("main"))
    const a = new OptionContext(allOptions), b = new OptionContext(allOptions)
    let notifications = 0, commits = 0, event
    a.addStateChangeListener(()=>notifications++)
    a.addValueChangeListener((key,value)=>event={key,value})
    a.setData({topType:"LongHairBob"})
    b.setData({topType:"WinterHat2"})
    window.probe = {
      a,b, root, stats:()=>({notifications,commits,event}),
      update:()=>flushSync(()=>a.setData({topType:"WinterHat2",mouthType:"Smile",clotheType:"Overall"}))
    }
    root.render(<React.StrictMode>
      <React.Profiler id="grid" onRender={()=>commits++}>
        <AvatarProvider.Provider value={a}>
          <Avatar title="A & B" description="Profile" data-test="author" size="2em" width={80} avatarStyle="Circle" onClick={()=>{}} bad="ignored"/>
          <Avatar optionContext={b} aria-label="Second" title="Ignored name" />
          <Piece optionContext={b} pieceType="top" topType="LongHairBob" decorative title="Hidden" aria-label="Conflict" pieceSize="3em"/>
        </AvatarProvider.Provider>
        <Piece pieceType="graphics" title="Graphic" />
        <Piece pieceType="skin" decorative />
        {Array.from({length:20},(_,i)=><Avatar key={i} decorative eyeType="typo" />)}
      </React.Profiler>
    </React.StrictMode>)
  `,
  },
  bundle: true,
  write: false,
  define: { "process.env.NODE_ENV": '"development"' },
})
for (const engine of process.argv.includes("--all")
  ? [chromium, firefox, webkit]
  : [chromium]) {
  const browser = await engine.launch(
    engine === chromium ? { channel: "chrome" } : {}
  )
  try {
    const page = await browser.newPage()
    await checkEdges(page, engine === chromium)
    const issues = [],
      warnings = []
    page.on("pageerror", (error) => issues.push(error.message))
    page.on("console", (msg) => {
      if (msg.type() === "error") issues.push(msg.text())
      if (msg.text().includes("[KeaAvatar]")) warnings.push(msg.text())
    })
    await page.setContent("<main></main>")
    await page.addScriptTag({ content: client.outputFiles[0].text })
    await page.waitForFunction(
      () => window.probe?.a.state.hairColor.available === 1
    )
    assert.equal(await page.getByRole("img").count(), 3)
    for (const name of ["A & B", "Second", "Graphic"])
      assert.equal(
        await page.getByRole("img", { name, exact: true }).count(),
        1
      )
    const author = page.locator('[data-test="author"]')
    assert.equal(await author.getAttribute("width"), "80")
    assert.equal(await author.getAttribute("height"), "2em")
    assert.equal(await author.getAttribute("bad"), null)
    assert.equal(
      await page.locator("main > svg").nth(2).getAttribute("height"),
      "3em"
    )
    assert.equal(await page.locator("svg[aria-hidden] title").count(), 0)
    const references = async () =>
      assert.deepEqual(
        await page.evaluate(() => {
          const ids = [...document.querySelectorAll("[id]")].map((e) => e.id)
          const refs = [...document.querySelectorAll("svg,svg *")].flatMap(
            (e) =>
              [...e.attributes].flatMap(({ name, value }) => {
                if (["aria-labelledby", "aria-describedby"].includes(name))
                  return value.split(" ")
                if (name.endsWith("href") && value.startsWith("#"))
                  return [value.slice(1)]
                return [...value.matchAll(/url\(#([^)]+)\)/g)].map((m) => m[1])
              })
          )
          return [
            ids.length - new Set(ids).size,
            refs.length > 0,
            refs.filter((id) => !document.getElementById(id)),
          ]
        }),
        [0, true, []]
      )
    await references()
    assert.equal(
      await page.evaluate(async () => {
        async function raster(svg) {
          const image = new Image()
          image.src =
            "data:image/svg+xml;charset=utf-8," +
            encodeURIComponent(new XMLSerializer().serializeToString(svg))
          await image.decode()
          const canvas = document.createElement("canvas")
          const ctx = canvas.getContext("2d")
          ctx.drawImage(image, 0, 0, 132, 140)
          if (!ctx.getImageData(0, 0, 132, 140).data.some(Boolean))
            throw Error("Empty artwork")
          return canvas.toDataURL()
        }
        for (const svg of [...document.querySelectorAll("main > svg")].slice(
          0,
          5
        )) {
          const plain = svg.cloneNode(true)
          plain.querySelectorAll("title,desc").forEach((node) => node.remove())
          if ((await raster(svg)) !== (await raster(plain))) return false
        }
        return true
      }),
      true
    )
    const before = await page.evaluate(() => {
      const { a, b, stats } = window.probe
      a.setValue("topType", "WinterHat2")
      return [
        a.getValue("topType"),
        b.state.hatColor.available,
        b.state.hairColor.available,
        stats(),
      ]
    })
    assert.deepEqual(before.slice(0, 3), ["LongHairBob", 1, 1])
    assert.deepEqual(before[3].event, { key: "topType", value: "WinterHat2" })
    const cut = author.locator('mask path[fill="black"]')
    const oldCut = await cut.getAttribute("d")
    const original = await author.innerHTML()
    const second = page.locator("main > svg").nth(1)
    const other = await second.innerHTML()
    await page.evaluate(() => window.probe.update())
    await page.waitForFunction(
      () => window.probe.a.state.hatColor.available === 1
    )
    assert.notEqual(await cut.getAttribute("d"), oldCut)
    assert.notEqual(await author.innerHTML(), original)
    assert.equal(await second.innerHTML(), other)
    await references()
    const after = await page.evaluate(() => {
      const { root, a, b, stats } = window.probe
      const result = stats()
      root.unmount()
      return [
        result,
        ...[a, b].map((store) => [
          store.stateChangeListeners.size,
          Object.values(store.state).every((s) => s.available === 0),
        ]),
      ]
    })
    assert.deepEqual(after.slice(1), [
      [1, true],
      [0, true],
    ])
    assert.deepEqual(issues, [])
    assert.equal(warnings.length, 1)
    console.log(
      engine.name(),
      "25 SVGs, mount and cumulative update",
      before[3],
      after[0]
    )
  } finally {
    await browser.close()
  }
}
