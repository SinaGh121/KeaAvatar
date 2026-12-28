import { mkdir, readFile, writeFile, readdir, unlink } from "node:fs/promises"
import { initWasm, Resvg } from "@resvg/resvg-wasm"
import {
  getAvatarCatalog,
  getAvatarPrompt,
} from "../packages/keaavatar/dist/ai.mjs"
import { renderAvatar } from "../lib/render.js"

const { version, options, colors, defaults } = getAvatarCatalog()
const dir = "../public/ai"
await mkdir(dir + "/parts", { recursive: true })
const guide =
  "# KeaAvatar photo matching\n\nUse a photo you have permission to share. Attach reference.png for offline matching. Paste the JSON or KeaAvatar link into Create from photo and review the result before applying. Links use the editor defaults. Missing JSON fields use classic-v1.\n\n## Prompt\n\n" +
  getAvatarPrompt() +
  "\n"
await writeFile(dir + "/guide.md", guide)
await writeFile(
  dir + "/catalog.json",
  JSON.stringify(getAvatarCatalog(), null, 2) + "\n"
)
await initWasm(
  await readFile("../node_modules/@resvg/resvg-wasm/index_bg.wasm")
)
const fontBuffers = [
  await readFile(
    "../node_modules/geist/dist/fonts/geist-sans/Geist-Medium.ttf"
  ),
]
function png(svg) {
  const renderer = new Resvg(svg, {
    font: { fontBuffers, defaultFontFamily: "Geist" },
  })
  const image = renderer.render()
  try {
    return Buffer.from(image.asPng())
  } finally {
    image.free()
    renderer.free()
  }
}

const base = {
  ...defaults,
  avatarStyle: "Transparent",
  topType: "NoHair",
  accessoriesType: "Blank",
  clotheType: "ShirtCrewNeck",
  clotheColor: "Blue03",
  eyeType: "Default",
  mouthType: "Serious",
}
const context = {
  hairColor: { topType: "ShortHairShortWaved" },
  hatColor: { topType: "WinterHat2" },
  graphicType: { clotheType: "GraphicShirt" },
  facialHairColor: { facialHairType: "BeardMedium" },
  frameColor: { accessoriesType: "Round" },
}
const crops = {
  eyeType: "64 50 136 144",
  eyebrowType: "64 38 136 144",
  frecklesType: "72 66 120 127",
  mouthType: "80 95 104 110",
  accessoriesType: "56 38 152 161",
  frameColor: "56 38 152 161",
  graphicType: "73 155 118 125",
}
const stale = new Set(await readdir(dir + "/parts"))
const width = 2400
let y = 80
const layers = [
  `<text x="24" y="52" font-size="36">KeaAvatar ${version} / Visual reference</text>`,
]
for (const [part, names] of Object.entries(options)) {
  layers.push(
    `<rect y="${y}" width="${width}" height="48" fill="#ede9fe"/><text x="24" y="${y + 33}" font-size="26">${part}</text>`
  )
  y += 48
  for (const [i, name] of names.entries()) {
    const svg = renderAvatar({ ...base, ...context[part], [part]: name })
      .replace(/width="[^"]+" height="[^"]+"/, 'width="198" height="210"')
      .replace(/viewBox="[^"]+"/, `viewBox="${crops[part] ?? "0 0 264 280"}"`)
    stale.delete(part + "-" + name + ".png")
    const buffer = png(svg)
    await writeFile(dir + "/parts/" + part + "-" + name + ".png", buffer)
    const x = (i % 8) * 300 + 150
    const row = y + Math.floor(i / 8) * 250
    const swatch = name !== "Original" && colors[part]?.[name]
    layers.push(`<image x="${x - 99}" y="${row + 3}" width="198" height="210" xlink:href="data:image/png;base64,${buffer.toString("base64")}"/>
      ${swatch ? `<circle cx="${x + 110}" cy="${row + 36}" r="22" stroke="#aaa" fill="${swatch}"/>` : ""}
      <text x="${x}" y="${row + 237}" text-anchor="middle" font-size="${name.length > 22 ? 19 : 21}">${name}</text>`)
  }
  y += Math.ceil(names.length / 8) * 250
}
layers.push(
  `<text x="24" y="${y + 35}" font-size="20">avatar.keacore.com/ai  /  Avataaars by Pablo Stanley and Fang-Pen Lin  /  KeaAvatar contributors  /  MIT</text>`
)
await writeFile(
  dir + "/reference.png",
  png(
    `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="${width}" height="${y + 56}" fill="#18181b"><rect width="100%" height="100%" fill="white"/>${layers.join("")}</svg>`
  )
)

for (const file of stale) {
  if (/^[A-Za-z]+-[a-zA-Z0-9]+\.png$/.test(file))
    await unlink(dir + "/parts/" + file)
}
