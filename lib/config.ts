import { options } from "./options.json"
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
  if ((Object.keys(options) as Part[]).some((key) => params.has(key))) {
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
