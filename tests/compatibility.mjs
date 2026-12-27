import { chromium } from "playwright"
import { referenceSvg } from "./reference-svg.mjs"
import { renderAvatar } from "../lib/render.js"
import { createRequire } from "node:module"
import { readFileSync } from "node:fs"
import assert from "node:assert/strict"
import React from "react"
import { renderToStaticMarkup } from "react-dom/server"
import Avatar, {
  Piece,
  generateAvatar,
  presets,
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
const cases = [
  {},
  base,
  ...Object.values(presets),
  generateAvatar(0),
  generateAvatar("Kea"),
]
function checkReferences(svg) {
  const ids = [...svg.matchAll(/ id="([^"]+)"/g)].map((match) => match[1])
  const unique = new Set(ids)
  assert.equal(unique.size, ids.length, "Duplicate SVG identifiers")
  const targets = new Map(
    [...svg.matchAll(/<(\w+)[^>]*? id="([^"]+)"/g)].map(([, tag, id]) => [
      id,
      tag,
    ])
  )
  for (const [, attribute, id] of svg.matchAll(
    /(filter|mask|fill)="url\(#([^)]+)\)"/g
  )) {
    const target = { filter: "filter", mask: "mask", fill: "linearGradient" }[
      attribute
    ]
    assert.equal(
      targets.get(id),
      target,
      attribute + " points to wrong SVG element: " + id
    )
  }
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
for (const facialHairType of options.facialHairType)
  cases.push({ ...base, facialHairType, facialHairColor: "SilverGray" })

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
  // Use one rasterizer for all images, including when Chrome switches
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
        const [reference, actual, web, untrimmed] = pixels
        if (!web) return reference.every((value, i) => value === actual[i])
        // Preserve the complete legacy comparison with only the new skin cut disabled.
        // The shipping output may differ solely along the outer shoulder arc and hem.
        return reference.every((value, i) => {
          if (value !== untrimmed[i] || actual[i] !== web[i]) return false
          if (value === actual[i]) return true
          const x = Math.abs((Math.floor(i / 4) % 264) + 0.5 - 132)
          const y = Math.floor(i / 4 / 264) + 0.5
          const radius = Math.hypot(Math.max(0, x - 28), Math.max(0, 271 - y))
          return (y >= 197 && Math.abs(radius - 72) < 3) || y >= 279
        })
      },
      props.pieceType
        ? [referenceSvg(before), after]
        : [
            referenceSvg(before),
            after,
            renderAvatar(props),
            after.replace(/<path fill="black" d="[^"]+"><\/path>/, ""),
          ]
    )
    assert.ok(match, JSON.stringify(props))
  }
  const draw = (component, props) =>
    renderToStaticMarkup(React.createElement(component, props))
  for (const topType of ["LongHairMiaWallace", "LongHairBob"]) {
    const props = {
      topType,
      avatarStyle: "Transparent",
      hairColor: "BrownDark",
    }
    const counts = await page.evaluate(
      async (sources) => {
        const canvas = document.createElement("canvas")
        const ctx = canvas.getContext("2d", { willReadFrequently: true })
        const result = []
        for (const svg of sources) {
          const img = new Image()
          img.src = "data:image/svg+xml," + encodeURIComponent(svg)
          await img.decode()
          let halos = 0
          for (const width of [80, 264, 634]) {
            canvas.width = width
            // Above the forehead, only the brown hair and background are present.
            canvas.height = Math.floor((width * 40) / 264)
            let transparent
            for (const bg of [null, 23, 255]) {
              ctx.clearRect(0, 0, width, canvas.height)
              if (bg !== null) {
                ctx.fillStyle = "rgb(" + [bg, bg, bg].join(",") + ")"
                ctx.fillRect(0, 0, width, canvas.height)
              }
              ctx.drawImage(img, 0, 0, width, (width * 280) / 264)
              const data = ctx.getImageData(0, 0, width, canvas.height).data
              if (bg === null) transparent = data
              // A single paint of #4A312C composites linearly with the backdrop.
              for (let i = 0; i < data.length; i += 4) {
                const alpha = transparent[i + 3] / 255
                const red = bg === null ? data[i] * alpha : data[i]
                if (Math.abs(red - (74 * alpha + (bg ?? 0) * (1 - alpha))) > 4)
                  halos++
              }
            }
          }
          result.push(halos)
        }
        return result
      },
      [
        original(legacy.default, props),
        renderAvatar(props),
        draw(Avatar, props),
        draw(Piece, { ...props, pieceType: "top" }),
      ]
    )
    assert.ok(counts[0] > 0, topType + " upstream halo should be detected")
    assert.deepEqual(counts.slice(1), [0, 0, 0], topType)
  }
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
  console.log(
    cases.length,
    "portrait and piece comparisons passed with scoped shoulder corrections"
  )
} finally {
  await browser.close()
}
