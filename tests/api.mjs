import assert from "node:assert/strict"
const root = process.argv[2] || "http://127.0.0.1:8789"
const params = "?topType=LongHairBob&avatarStyle=Transparent&mouthType=Smile"
for (const format of ["svg", "png"]) {
  const image = root + "/api/" + format
  const [short, full] = await Promise.all(
    ["?code=K14RWVZ563E53", "?preset=classic-v1"].map(async (query) => {
      const response = await fetch(image + query)
      assert.equal(response.status, 200)
      return Buffer.from(await response.arrayBuffer())
    })
  )
  assert.deepEqual(short, full)
  assert.equal((await fetch(image + "?code=K14RWVZ563E54")).status, 400)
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
