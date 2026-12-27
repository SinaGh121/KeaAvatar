import assert from "node:assert/strict"
import { readFileSync, readdirSync } from "node:fs"
import {
  getAvatarCatalog,
  getAvatarPrompt,
  parseAvatarResponse as parse,
} from "../packages/keaavatar/dist/ai.mjs"
import {
  options,
  colors,
  encodeAvatar,
  presets,
} from "../packages/keaavatar/dist/catalog.mjs"
const catalog = getAvatarCatalog()
assert.doesNotMatch(getAvatarPrompt(), /noseType|faceShape|Relaxed/)
assert.ok(getAvatarPrompt().includes("frecklesType=Light"))
assert.doesNotMatch(getAvatarPrompt(), /hairHighlights|StubbleExtraLight|Oval/)
assert.doesNotMatch(
  getAvatarPrompt(),
  /ShortHairBuzzCut|OneRaised|ClosedNeutral|Dense/
)
assert.equal(parse({ frecklesType: "Dense" }).avatar.frecklesType, "Light")
assert.equal(parse({ eyeType: "Natural" }), null)
assert.deepEqual(
  parse({ eyeType: "Relaxed", noseType: "Rounded", faceShape: "Square" }),
  parse({ eyeType: "Default" })
)
assert.deepEqual(catalog.options, options)
assert.deepEqual(catalog.colors, colors)
assert.deepEqual(catalog.defaults, presets["classic-v1"])
assert.equal(
  catalog.version,
  JSON.parse(readFileSync("packages/keaavatar/package.json")).version
)
assert.deepEqual(JSON.parse(readFileSync("public/ai/catalog.json")), catalog)
assert.ok(getAvatarPrompt().includes(JSON.stringify(catalog)))
assert.ok(
  readFileSync("public/ai/guide.md", "utf8").includes(getAvatarPrompt())
)
const links = readFileSync("public/llms.txt", "utf8")
for (const path of ["guide.md", "catalog.json", "reference.png", "reference"])
  assert.ok(links.includes("/ai/" + path))
const files = new Set(readdirSync("public/ai/parts"))
for (const [part, names] of Object.entries(options)) {
  const images = new Set()
  for (const name of names) {
    const file = part + "-" + name + ".png"
    assert.ok(files.delete(file), file)
    const image = readFileSync("public/ai/parts/" + file)
    assert.equal(image.readUInt32BE(0), 0x89504e47)
    assert.ok(
      !images.has(image.toString("base64")),
      file + " duplicates another choice"
    )
    images.add(image.toString("base64"))
    const avatar = { ...catalog.defaults, [part]: name }
    const code = encodeAvatar(avatar)
    for (const input of [
      { [part]: name },
      JSON.stringify(avatar),
      code,
      "/?" + new URLSearchParams(avatar),
    ]) {
      const result = parse(input)
      assert.deepEqual(result?.avatar, avatar)
      assert.equal(result.code, code)
      assert.deepEqual(parse(result.url), result)
    }
  }
}
assert.equal(files.size, 0)
assert.equal(
  readFileSync("public/ai/reference.png").readUInt32BE(0),
  0x89504e47
)
for (const raw of [
  "",
  "{}",
  null,
  [],
  { pieceType: "nose" },
  42,
  { eyeType: null },
  { unknown: "x" },
  { eyeType: "Wink", other: "oops" },
  '{"__proto__":"x"}',
  "{",
  "K14RWVZ563E54",
  "https://example.com/?eyeType=Wink",
  "/?eyeType=Close&eyeType=Wink",
  "/?code=bad&eyeType=Wink",
  "x".repeat(16385),
])
  assert.equal(parse(raw), null)
console.log("AI catalog, reference images, prompt and response parser passed")
