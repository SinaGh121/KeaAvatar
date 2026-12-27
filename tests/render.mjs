import React from "react"
import { renderToStaticMarkup } from "react-dom/server"
import Avatar from "../packages/keaavatar/dist/index.mjs"
import { readFileSync } from "node:fs"
import assert from "node:assert/strict"
import { renderAvatar } from "../lib/render.js"
const { options } = JSON.parse(
  readFileSync(new URL("../lib/options.json", import.meta.url))
)
const additions = JSON.parse(readFileSync("lib/originals.json"))
for (const [key, values] of Object.entries(additions))
  options[key].push(...values)
const base = Object.fromEntries(
  Object.entries(options).map(([k, v]) => [k, v[0]])
)
Object.assign(base, {
  topType: "LongHairBob",
  clotheType: "GraphicShirt",
  facialHairType: "BeardLight",
})
let count = 0
for (const [part, values] of Object.entries(options)) {
  for (const value of values) {
    const props = { ...base, [part]: value }
    if (part === "hatColor") props.topType = "Turban"
    const expected = renderToStaticMarkup(
      React.createElement(Avatar, { ...props, idPrefix: "image" })
    )
    assert.ok(renderAvatar(props) === expected, part + " " + value)
    count++
  }
}
console.log(count, "web SVGs matched React package markup exactly")

const catalog = await import("../packages/keaavatar/dist/catalog.mjs")
const { colors, generateAvatar, validateAvatarConfig, presets } = catalog
assert.deepEqual(options, catalog.options)
for (const [part, swatches] of Object.entries(colors)) {
  assert.deepEqual(Object.keys(swatches).sort(), [...options[part]].sort())
  for (const hex of Object.values(swatches))
    assert.match(hex, /^#[a-f0-9]{6}$/i)
}
for (const [part, models] of Object.entries(additions)) {
  for (const name of models) {
    for (const skinColor of options.skinColor) {
      for (const avatarStyle of options.avatarStyle) {
        const props = { ...base, skinColor, avatarStyle }
        const selected = { ...props, [part]: name }
        const svg = renderAvatar(selected)
        assert.equal(
          svg,
          renderToStaticMarkup(
            React.createElement(Avatar, { ...selected, idPrefix: "image" })
          )
        )
        assert.notEqual(svg, renderAvatar(props), name)
        assert.doesNotMatch(svg, /undefined|NaN/)
      }
    }
  }
}
assert.deepEqual(generateAvatar("0"), generateAvatar(0))
assert.deepEqual(generateAvatar(0), {
  avatarStyle: "Circle",
  topType: "ShortHairShortRound",
  hairColor: "Blue",
  hatColor: "Red",
  accessoriesType: "Blank",
  facialHairType: "BeardMajestic",
  facialHairColor: "BrownDark",
  clotheType: "BlazerSweater",
  clotheColor: "Blue03",
  graphicType: "Deer",
  eyeType: "EyeRoll",
  eyebrowType: "UnibrowNatural",
  mouthType: "Vomit",
  skinColor: "DarkBrown",
})
assert.deepEqual(generateAvatar("Sam", { topType: "typo", eyeType: "Happy" }), {
  ...generateAvatar("Sam"),
  eyeType: "Happy",
})
assert.notDeepEqual(generateAvatar("Sam"), generateAvatar("sam"))
for (const data of [
  ...Object.values(presets),
  ...Array.from({ length: 100 }, (_, i) => generateAvatar(i)),
]) {
  assert.deepEqual(validateAvatarConfig(data), {
    config: data,
    invalidKeys: [],
  })
  assert.equal(Object.keys(data).length, Object.keys(options).length)
}
assert.throws(() => {
  presets["classic-v1"].eyeType = "Close"
}, TypeError)
