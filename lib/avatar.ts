import { options } from "./options.json"
import { renderAvatar, notice } from "./render"

export type Part = keyof typeof options
export type Avatar = Record<Part, string>
export const initial: Avatar = {
  avatarStyle: "Circle",
  topType: "ShortHairShortWaved",
  hairColor: "BrownDark",
  hatColor: "Blue03",
  accessoriesType: "Round",
  facialHairType: "Blank",
  facialHairColor: "BrownDark",
  clotheType: "Hoodie",
  clotheColor: "PastelRed",
  graphicType: "Bear",
  eyeType: "Happy",
  eyebrowType: "DefaultNatural",
  mouthType: "Smile",
  skinColor: "Light",
}

export function readAvatar(query: string) {
  const params = new URLSearchParams(query)
  const result = { ...initial }
  for (const key of Object.keys(options) as Part[]) {
    const value = params.get(key)
    if (value && options[key].includes(value)) result[key] = value
  }
  return result
}

export function randomAvatar(style: string) {
  const result = { ...initial }
  for (const key of Object.keys(options) as Part[]) {
    const values = options[key]
    result[key] = values[Math.floor(Math.random() * values.length)]
  }
  result.avatarStyle = style
  if (Math.random() < 0.65) result.facialHairType = "Blank"
  if (Math.random() < 0.5) result.accessoriesType = "Blank"
  return result
}

export function source(avatar: Avatar) {
  return (
    "data:image/svg+xml;charset=utf-8," +
    encodeURIComponent(renderAvatar(avatar))
  )
}

export async function download(src: string, format: "svg" | "png") {
  const a = document.createElement("a")
  a.download = "keaavatar." + format
  a.href = src + encodeURIComponent("<!--" + notice + "-->")
  if (format === "png") {
    const image = new Image()
    image.src = src
    await image.decode()
    const canvas = document.createElement("canvas")
    canvas.width = 1056
    canvas.height = 1120
    const ctx = canvas.getContext("2d")
    if (!ctx) throw new Error("Canvas unavailable")
    ctx.drawImage(image, 0, 0, canvas.width, canvas.height)
    a.href = canvas.toDataURL()
  }
  a.click()
}
