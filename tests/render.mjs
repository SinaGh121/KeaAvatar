import { createHash } from "node:crypto"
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
const legacyOptions = { ...options }
const details = JSON.parse(readFileSync("lib/details.json"))
Object.assign(options, details)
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
    if (part === "frameColor") props.accessoriesType = "Round"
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
        if (props[part] !== name)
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
  frecklesType: "Blank",
  frameColor: "Original",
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

// Freeze the index mapping for the published K1 wire format.
const { encodeAvatar, decodeAvatar } = catalog
assert.equal(
  createHash("sha256")
    .update(
      JSON.stringify({
        ...legacyOptions,
        topType: [
          ...options.topType.slice(0, 36),
          "ShortHairBuzzCut",
          ...options.topType.slice(36),
        ],
        eyeType: [...options.eyeType, "Relaxed"],
        skinColor: options.skinColor.slice(0, 7),
        facialHairType: options.facialHairType.slice(0, 8),
        eyebrowType: [...options.eyebrowType.slice(0, 12), "OneRaised"],
        mouthType: options.mouthType.slice(0, 14),
      })
    )
    .digest("hex"),
  "de908330868f6bbfddd263ee9d488525b3f154eef52b69ad14f589900939a796"
)
const polo = decodeAvatar("K16HJPHF82YEH")
assert.equal(polo.facialHairType, "Stubble")
assert.equal(encodeAvatar(polo), "K16HJPHF82YEH")
for (const [facialHairType, code] of [
  ["StubbleLight", "K2D35BMXCETA6"],
  ["StubbleHeavy", "K2D35BZX6YV0Y"],
]) {
  const portrait = { ...polo, facialHairType }
  assert.equal(encodeAvatar(portrait), code)
  assert.deepEqual(decodeAvatar(code.toLowerCase()), portrait)
  assert.equal(decodeAvatar(code.replace("K2", "K1")), null)
}
const neutral = {
  ...decodeAvatar("K2D35BMXCETA6"),
  eyebrowType: "ThickNatural",
  mouthType: "Serious",
}
assert.equal(encodeAvatar(neutral), "K3F3MYNNKAPSP")
assert.deepEqual(decodeAvatar("K3F3MYNNKARAB"), neutral)
assert.equal(decodeAvatar("K2F3MYNNKARAB"), null)
const classic = presets["classic-v1"]
assert.equal(encodeAvatar(classic), "K14RWVZ563E53")
assert.equal(options.eyeType.length, 12)
assert.ok(!("noseType" in options) && !("faceShape" in options))
for (const [legacy, current] of [
  ["K40GW3N4XY51M17", "K408V1XTZYC0J70"],
  ["K14RWVZ56C4VY", "K14RWVZ55ZPQW"],
  ["K41DB0V7PJD9KJ3", "K40DB0V7PJD9KJ2"],
  ["K41DB0V7PJDKN4S", "K40DB0V7PJD59RY"],
  ["K500P1P944A569NX", "K50091P944A569N8"],
]) {
  assert.equal(encodeAvatar(decodeAvatar(legacy)), current)
  assert.equal(decodeAvatar(legacy.slice(0, -1) + "Z"), null)
}
const enhanced = {
  ...classic,
  skinColor: "WarmBeige",
  eyeType: "Default",
  facialHairType: "StubbleLight",
}
assert.equal(encodeAvatar(enhanced), "K50091P944A569N8")
assert.equal(decodeAvatar("K50091P944A569NZ"), null)
assert.equal(decodeAvatar("K50341P94872BS3F"), null)
assert.equal(decodeAvatar("K5ZZZ1P94872BS3F"), null)
for (const skinColor of options.skinColor) {
  const portrait = {
    ...enhanced,
    skinColor,
    frameColor: "Red",
    frecklesType: "Light",
  }
  assert.deepEqual(decodeAvatar(encodeAvatar(portrait)), portrait)
}
assert.deepEqual(decodeAvatar(" k14rwvz563e53 "), classic)
for (const [part, values] of Object.entries(options)) {
  for (const name of values) {
    const data = { ...classic, [part]: name }
    const code = encodeAvatar(data)
    assert.equal(
      code.length,
      additions.skinColor.includes(name)
        ? 16
        : part in details && name !== classic[part]
          ? 15
          : 13
    )
    assert.deepEqual(decodeAvatar(code), data)
  }
}
for (const index of [0, -1]) {
  const data = Object.fromEntries(
    Object.entries(options).map(([k, v]) => [k, v.at(index)])
  )
  assert.deepEqual(decodeAvatar(encodeAvatar(data)), data)
}
for (const bad of [
  "",
  "K14RWVZ563E54",
  "K24RWVZ563E53",
  "K1ZZZZZZZZZZZ",
  "K1!!!!!!!!!!!",
  null,
  42,
])
  assert.equal(decodeAvatar(bad), null)
assert.throws(() => encodeAvatar({}), RangeError)
assert.throws(() => encodeAvatar({ ...classic, topType: "typo" }), RangeError)

const legacy = Object.fromEntries(
  Object.keys(legacyOptions).map((k) => [k, classic[k]])
)
assert.equal(encodeAvatar(legacy), "K14RWVZ563E53")
assert.equal(renderAvatar(legacy), renderAvatar(classic))
for (const frecklesType of options.frecklesType)
  for (const frameColor of options.frameColor) {
    const data = { ...neutral, frecklesType, frameColor }
    const code = encodeAvatar(data)
    assert.deepEqual(decodeAvatar(code.toLowerCase()), data)
    assert.equal(
      decodeAvatar(code.slice(0, -1) + (code.endsWith("A") ? "B" : "A")),
      null
    )
  }
for (const part of Object.keys(details))
  assert.throws(
    () => encodeAvatar({ ...classic, [part]: "invalid" }),
    RangeError
  )
for (const accessoriesType of options.accessoriesType) {
  const props = { ...classic, accessoriesType }
  for (const frameColor of options.frameColor.slice(1)) {
    const color = colors.frameColor[frameColor]
    const svg = renderAvatar({ ...props, frameColor })
    assert.equal(
      svg.includes(color),
      accessoriesType !== "Blank",
      accessoriesType
    )
    assert.equal(
      renderAvatar({ ...props, frameColor: "invalid" }),
      renderAvatar(props)
    )
  }
}
for (const skinColor of options.skinColor)
  for (const avatarStyle of options.avatarStyle) {
    const portrait = { ...classic, skinColor, avatarStyle }
    const drawings = new Set()
    for (const frecklesType of options.frecklesType) {
      drawings.add(renderAvatar({ ...portrait, frecklesType }))
    }
    assert.equal(drawings.size, 2)
  }
