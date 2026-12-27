import { migrateParams } from "./retired"
import {
  options,
  presets,
  generateAvatar,
  decodeAvatar,
  type Part,
  type Avatar,
} from "./catalog"
export type { Avatar, Part } from "./catalog"
export const initial: Avatar = { ...presets["classic-v1"] }

export function readAvatar(query: string) {
  const params = new URLSearchParams(query)
  migrateParams(params)
  const code = params.get("code")
  const decoded = code === null ? null : decodeAvatar(code)
  if (code !== null && !decoded) return null
  const preset = params.get("preset") ?? ""
  const seed = params.get("seed")
  const selected = Object.prototype.hasOwnProperty.call(presets, preset)
    ? presets[preset as keyof typeof presets]
    : undefined
  const result =
    decoded ??
    (selected
      ? { ...selected }
      : seed !== null
        ? generateAvatar(seed)
        : { ...initial })
  if (
    !decoded &&
    !selected &&
    seed === null &&
    (params.has("noseType") ||
      (Object.keys(options) as Part[]).some((key) => params.has(key)))
  ) {
    // Match the generator's selector defaults when an old URL omits inactive fields.
    Object.assign(result, {
      topType: "LongHairStraight",
      accessoriesType: "Blank",
      clotheType: "BlazerShirt",
      clotheColor: "Gray01",
      graphicType: "Skull",
      eyeType: "Default",
      eyebrowType: "Default",
      mouthType: "Default",
    })
    const top = params.get("topType") || ""
    if (top.startsWith("WinterHat"))
      result.hatColor = top === "WinterHat2" ? "Blue01" : "Red"
  }
  for (const key of Object.keys(options) as Part[]) {
    const value = params.get(key)
    if (value && options[key].includes(value)) result[key] = value
  }
  return result
}
