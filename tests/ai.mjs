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
  generateAvatar,
  presets,
} from "../packages/keaavatar/dist/catalog.mjs"
const catalog = getAvatarCatalog()
assert.equal(getAvatarPrompt("full"), getAvatarPrompt())
assert.ok(
  getAvatarPrompt("short").includes("https://avatar.keacore.com/ai/guide.md")
)
assert.ok(getAvatarPrompt("short").length < 240)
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
// Partial URLs use the legacy editor defaults. JSON retains classic defaults.
const bob = parse("/?topType=LongHairBob")
assert.equal(bob.code, "K11GT8RPVS8CF")
assert.equal(parse({ topType: "LongHairBob" }).code, "K11JJYWPXCDN6")
for (const path of ["/", "/api/svg", "/api/png/"]) {
  const url = "https://avatar.keacore.com" + path + "?"
  assert.deepEqual(parse(url + "topType=LongHairBob"), bob)
  assert.deepEqual(
    parse(url + "seed=Sam%20Lee").avatar,
    generateAvatar("Sam Lee")
  )
  assert.deepEqual(
    parse(url + "seed=Sam&preset=winter-v1").avatar,
    presets["winter-v1"]
  )
  assert.deepEqual(
    parse(url + "code=" + bob.code + "&preset=winter-v1&seed=Sam&eyeType=Wink")
      .avatar,
    { ...bob.avatar, eyeType: "Wink" }
  )
  assert.equal(
    parse(url + "topType=ShortHairBuzzCut").avatar.topType,
    "ShortHairTheCaesar"
  )
  assert.equal(parse(url + "topType=WinterHat1").avatar.hatColor, "Red")
}
for (const raw of [
  "/?seed=a&seed=b",
  "/?preset=unknown",
  "/?seed=foo&pieceType=eyes",
  "/?seed=foo&unknown=bar",
  "/?seed=foo&noseType=unknown",
  "https://user@avatar.keacore.com/?seed=Sam",
  "/docs?seed=Sam",
  "/?seed=Sam#extra",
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
