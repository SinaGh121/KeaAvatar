import assert from "node:assert/strict"
import { decodeAvatar } from "../packages/keaavatar/dist/catalog.mjs"
const root = process.argv[2] || "http://127.0.0.1:8789"
const params = "?topType=LongHairBob&avatarStyle=Transparent&mouthType=Smile"
for (const format of ["svg", "png"]) {
  const image = root + "/api/" + format
  async function bytes(query) {
    const response = await fetch(image + "?" + query)
    assert.equal(response.status, 200, query)
    return Buffer.from(await response.arrayBuffer())
  }
  for (const code of [
    "K14RWVZ563E53",
    "K2D35BMXCETA6",
    "K3F3MYNNKARAB",
    "K41DB0V7PJD9KJ3",
    "K40GW3N4XY51M17",
    "K41DB0V7PJDKN4S",
    "K50091P944A569N8",
  ]) {
    const config = decodeAvatar(code)
    assert.ok(config)
    const expanded = new URLSearchParams(config)
    const short = await bytes("code=" + code)
    assert.deepEqual(short, await bytes(expanded))
    if (code.startsWith("K1"))
      assert.deepEqual(short, await bytes("preset=classic-v1"))
    expanded.set("eyeType", "Wink")
    const override = await bytes("code=" + code + "&eyeType=Wink")
    assert.notDeepEqual(override, short)
    assert.deepEqual(override, await bytes(expanded))
    const invalid = code.slice(0, -1) + "Z"
    assert.equal((await fetch(image + "?code=" + invalid)).status, 400)
  }
  const url = root + "/api/" + format + params
  const response = await fetch(url)
  assert.equal(response.status, 200)
  assert.match(
    response.headers.get("content-type"),
    new RegExp("image/" + format)
  )
  assert.equal(response.headers.get("access-control-allow-origin"), "*")
  if (format === "svg") {
    const body = await response.text()
    assert.match(body, /id="kea-id-image-avatar_top_LongHairBob_tsx-path1"/)
    assert.doesNotMatch(body, /id="Circle"/)
  } else {
    const data = Buffer.from(await response.arrayBuffer())
    assert.deepEqual([data.readUInt32BE(16), data.readUInt32BE(20)], [528, 560])
  }
  assert.equal((await fetch(url, { method: "HEAD" })).status, 200)
  assert.equal((await fetch(url, { method: "POST" })).status, 405)
}
assert.equal((await fetch(root + "/api/missing")).status, 404)
console.log("Image API passed", root)
