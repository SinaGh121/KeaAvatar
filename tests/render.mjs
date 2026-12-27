import { createRequire } from "node:module"
import { readFileSync } from "node:fs"
import assert from "node:assert/strict"
import { renderAvatar } from "../lib/render.js"
import { referenceSvg } from "./reference-svg.mjs"

process.env.NODE_ENV = "production"
const requireRenderer = createRequire(
  new URL("../renderer/package.json", import.meta.url)
)
const React = requireRenderer("react")
const { renderToStaticMarkup } = requireRenderer("react-dom/server")
const Avatar = requireRenderer("avataaars").default
const { options } = JSON.parse(
  readFileSync(new URL("../lib/options.json", import.meta.url))
)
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
    const original = renderToStaticMarkup(React.createElement(Avatar, props))
    const expected = referenceSvg(original)
    assert.notEqual(expected, original)
    assert.ok(renderAvatar(props) === expected, part + " " + value)
    count++
  }
}
console.log(count, "SVGs matched upstream with only paint duplicates removed")
