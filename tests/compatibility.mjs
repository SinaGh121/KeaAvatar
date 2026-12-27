import { chromium } from "playwright"
import { createRequire } from "node:module"
import { readFileSync } from "node:fs"
import assert from "node:assert/strict"
import React from "react"
import { renderToStaticMarkup } from "react-dom/server"
import Avatar, {
  Piece,
  AvatarStyle,
  allOptions,
  OptionContext,
} from "../packages/keaavatar/dist/index.mjs"
process.env.NODE_ENV = "production"
const upstream = createRequire(
  new URL("../renderer/package.json", import.meta.url)
)
const legacy = upstream("avataaars")
const original = (component, props) =>
  upstream("react-dom/server").renderToStaticMarkup(
    upstream("react").createElement(component, props)
  )
const { options } = JSON.parse(readFileSync("lib/options.json"))
const browser = await chromium.launch({ channel: "chrome" })
const page = await browser.newPage()
const base = {
  avatarStyle: AvatarStyle.Circle,
  topType: "LongHairBob",
  clotheType: "GraphicShirt",
  facialHairType: "BeardLight",
}
const cases = [{}, base]
for (const [part, values] of Object.entries(options)) {
  for (const value of values)
    cases.push({
      ...base,
      topType: part === "hatColor" ? "Turban" : base.topType,
      [part]: value,
    })
}
for (const pieceType of [
  "top",
  "clothe",
  "graphics",
  "accesories",
  "accessories",
  "facialHair",
  "eyes",
  "eyebrows",
  "mouth",
  "nose",
  "skin",
])
  cases.push({ ...base, accessoriesType: "Round", pieceType, pieceSize: "100" })
try {
  for (const props of cases) {
    const before = original(
      props.pieceType ? legacy.Piece : legacy.default,
      props
    )
    const after = renderToStaticMarkup(
      React.createElement(props.pieceType ? Piece : Avatar, props)
    )
    const match = await page.evaluate(
      async (pair) => {
        const urls = await Promise.all(
          pair.map(async (svg) => {
            const img = new Image()
            img.src =
              "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg)
            await img.decode()
            const canvas = document.createElement("canvas")
            canvas.width = 264
            canvas.height = 280
            canvas.getContext("2d").drawImage(img, 0, 0)
            return canvas.toDataURL()
          })
        )
        return urls[0] === urls[1]
      },
      [before, after]
    )
    assert.ok(match, JSON.stringify(props))
  }
  const store = new OptionContext(allOptions)
  store.setData({ mouthType: "Smile" })
  assert.equal(store.getValue("mouthType"), "Smile")
  console.log(cases.length, "React portraits and pieces match upstream pixels")
} finally {
  await browser.close()
}
