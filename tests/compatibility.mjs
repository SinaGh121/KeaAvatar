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
function checkReferences(svg) {
  const ids = [...svg.matchAll(/ id="([^"]+)"/g)].map((match) => match[1])
  const unique = new Set(ids)
  assert.equal(unique.size, ids.length, "Duplicate SVG identifiers")
  for (const [, ref] of svg.matchAll(/(?:url\(#|href="#)([^")]+)/g))
    assert.ok(unique.has(ref), "Missing SVG target " + ref)
}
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
for (const graphicType of options.graphicType)
  cases.push({ pieceType: "graphics", pieceSize: "100", graphicType })

// Repeat the mixed portraits used in the original compatibility review.
let seed = 71
for (let i = 0; i < 200; i++) {
  const portrait = {}
  for (const [part, values] of Object.entries(options)) {
    seed = (seed * 16807) % 2147483647
    portrait[part] = values[Math.floor((seed / 2147483647) * values.length)]
  }
  cases.push(portrait)
}
try {
  // Use one rasterizer for both images, including when Chrome switches
  // between accelerated and software canvases under load.
  await page.setContent('<canvas width="264" height="280"></canvas>')
  for (const props of cases) {
    const before = original(
      props.pieceType ? legacy.Piece : legacy.default,
      props
    )
    const after = renderToStaticMarkup(
      React.createElement(props.pieceType ? Piece : Avatar, props)
    )
    checkReferences(after)
    const match = await page.evaluate(
      async (pair) => {
        const images = await Promise.all(
          pair.map(async (svg) => {
            const img = new Image()
            img.src =
              "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg)
            await img.decode()
            return img
          })
        )
        const canvas = document.querySelector("canvas")
        const ctx = canvas.getContext("2d", { willReadFrequently: true })
        const pixels = images.map((img) => {
          ctx.clearRect(0, 0, canvas.width, canvas.height)
          ctx.drawImage(img, 0, 0)
          return ctx.getImageData(0, 0, canvas.width, canvas.height).data
        })
        return pixels[0].every((value, i) => value === pixels[1][i])
      },
      [before, after]
    )
    assert.ok(match, JSON.stringify(props))
  }
  const draw = (component, props) =>
    renderToStaticMarkup(React.createElement(component, props))
  for (const component of [Avatar, Piece]) {
    const markup = draw(component, {
      idPrefix: "profile",
      className: "portrait",
      viewBox: "0 0 42 42",
      width: 42,
      height: 42,
      role: "img",
      "aria-label": "Profile",
      pieceType: "top",
    })
    for (const attribute of [
      'class="portrait"',
      'viewBox="0 0 42 42"',
      'width="42"',
      'height="42"',
      'role="img"',
      'aria-label="Profile"',
      'id="kea-id-profile-',
    ])
      assert.ok(markup.includes(attribute), attribute)
    checkReferences(
      markup + draw(component, { idPrefix: "second", pieceType: "top" })
    )
  }
  assert.equal(draw(Avatar, { topType: "typo" }), draw(Avatar, {}))
  assert.equal(draw(Piece, {}), draw(Piece, { pieceType: "top" }))
  assert.equal(draw(Piece, { pieceType: "typo" }), draw(Piece, {}))
  const store = new OptionContext(allOptions)
  store.setData({ mouthType: "Smile" })
  assert.equal(store.getValue("mouthType"), "Smile")
  console.log(cases.length, "React portraits and pieces match upstream pixels")
} finally {
  await browser.close()
}
