import assert from "node:assert/strict"
import { Resvg } from "@resvg/resvg-wasm"
import { renderAvatar } from "../lib/render.js"
import { options } from "../packages/keaavatar/dist/catalog.mjs"

function raster(svg) {
  const renderer = new Resvg(svg, { fitTo: { mode: "width", value: 528 } })
  const image = renderer.render()
  const pixels = image.pixels.slice()
  image.free()
  renderer.free()
  return pixels
}

export async function checkEdges(page, checkPng) {
  for (const clotheType of options.clotheType) {
    // Switching skin tones must not tint a covered shoulder. The overall
    // exposes the arms, so use the centre of each strap as the probe.
    const sources = ["Tanned", "Black"].map((skinColor) =>
      renderAvatar({
        avatarStyle: "Transparent",
        topType: "NoHair",
        skinColor,
        clotheType,
        clotheColor: "Black",
        eyeType: "Hearts",
        facialHairType: "MoustacheFancy",
      })
    )
    const overall = clotheType === "Overall"
    if (checkPng) {
      const [a, b] = sources.map(raster)
      if (clotheType === "Polo") {
        // The V opening exposes the neck down to the button placket.
        const center = (y) => (y * 2 * 528 + 264) * 4
        assert.notEqual(a[center(212)], b[center(212)])
        assert.equal(a[center(222)], b[center(222)])
      }
      for (let y = 396; y < 560; y++)
        for (let x = 0; x < 528; x++) {
          const dx = Math.abs(x - 264)
          if (overall ? dx < 96 || dx > 110 : dx < 110) continue
          const i = (y * 528 + x) * 4
          assert.equal(a[i], b[i], clotheType + " PNG shoulder " + x + "," + y)
        }
    }
    const result = await page.evaluate(
      async ({ sources, overall }) => {
        const images = await Promise.all(
          sources.map(async (svg) => {
            const img = new Image()
            img.src = "data:image/svg+xml," + encodeURIComponent(svg)
            await img.decode()
            return img
          })
        )
        const canvas = document.createElement("canvas")
        const ctx = canvas.getContext("2d", { willReadFrequently: true })
        for (const width of [80, 140, 264, 528]) {
          const scale = width / 264
          canvas.width = width
          canvas.height = Math.ceil(280 * scale)
          for (const bg of [null, "#202020", "#fff"]) {
            const [a, b] = images.map((img) => {
              ctx.clearRect(0, 0, width, canvas.height)
              if (bg) {
                ctx.fillStyle = bg
                ctx.fillRect(0, 0, width, canvas.height)
              }
              ctx.drawImage(img, 0, 0, width, 280 * scale)
              return ctx.getImageData(0, 0, width, canvas.height).data
            })
            for (let y = Math.ceil(198 * scale); y < canvas.height; y++)
              for (let x = 0; x < width; x++) {
                const dx = Math.abs((x + 0.5) / scale - 132)
                if (overall ? dx < 48 || dx > 55 : dx < 55) continue
                const i = (y * width + x) * 4
                if (Math.abs(a[i] * a[i + 3] - b[i] * b[i + 3]) > 4 * 255)
                  return { x, y, width, bg }
              }
            if (overall) {
              const arm =
                (Math.floor(260 * scale) * width + Math.floor(48 * scale)) * 4
              if (a[arm] - b[arm] < 60) return "Missing bare arm"
            }
          }
        }
        return null
      },
      { sources, overall }
    )
    assert.equal(result, null, clotheType + " " + JSON.stringify(result))
  }
}
