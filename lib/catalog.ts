import { options as originalPool, colors } from "./options.json"
import additions from "./originals.json"
import pieceTypes from "../packages/keaavatar/pieces.json"
const options = { ...originalPool }
for (const key of Object.keys(additions) as (keyof typeof additions)[])
  options[key] = [...originalPool[key], ...additions[key]]

export type Part = keyof typeof options
export type Avatar = Record<Part, string>

export { options, colors, pieceTypes }
export const AvatarStyle = Object.freeze({
  Circle: "Circle",
  Transparent: "Transparent",
})

const classic: Avatar = {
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

export const presets = {
  "classic-v1": classic,
  "winter-v1": {
    ...classic,
    topType: "WinterHat2",
    hatColor: "Blue01",
    accessoriesType: "Blank",
    clotheColor: "Heather",
  },
  "studio-v1": {
    ...classic,
    topType: "LongHairBob",
    clotheType: "GraphicShirt",
    graphicType: "Diamond",
    clotheColor: "Black",
  },
}
for (const group of [options, colors, presets]) {
  for (const item of Object.values(group)) Object.freeze(item)
  Object.freeze(group)
}
Object.freeze(pieceTypes)

export function isAvatarOption(key: string, value: unknown) {
  if (typeof value !== "string") return false
  if (key === "pieceType") return pieceTypes.includes(value)
  return (
    Object.prototype.hasOwnProperty.call(options, key) &&
    options[key as Part].includes(value)
  )
}

export function validateAvatarConfig(input: unknown) {
  const config: Partial<Avatar & { pieceType: string }> = {}
  const invalidKeys: string[] = []
  if (!input || typeof input !== "object" || Array.isArray(input))
    return { config, invalidKeys: ["$"] }
  for (const [key, value] of Object.entries(input)) {
    if (isAvatarOption(key, value)) config[key as keyof typeof config] = value
    else invalidKeys.push(key)
  }
  return { config, invalidKeys }
}

// Version 1 hashes UTF-16 code units and samples the catalog in source order.
function seededRandom(seed: string | number) {
  const text = String(seed)
  let state = 2166136261
  for (let i = 0; i < text.length; i++)
    state = Math.imul(state ^ text.charCodeAt(i), 16777619)
  return () => {
    state = (state + 0x6d2b79f5) | 0
    let x = Math.imul(state ^ (state >>> 15), state | 1)
    x ^= x + Math.imul(x ^ (x >>> 7), x | 61)
    return ((x ^ (x >>> 14)) >>> 0) / 4294967296
  }
}

export function generateAvatar(
  seed?: string | number,
  overrides: Partial<Avatar> = {}
): Avatar {
  const random = seed === undefined ? Math.random : seededRandom(seed)
  const result = { ...classic }
  for (const key of Object.keys(options) as Part[]) {
    const values = seed === undefined ? options[key] : originalPool[key]
    result[key] = values[Math.floor(random() * values.length)]
  }
  if (random() < 0.65) result.facialHairType = "Blank"
  if (random() < 0.5) result.accessoriesType = "Blank"
  for (const key of Object.keys(options) as Part[]) {
    const value = overrides[key]
    if (value && options[key].includes(value)) result[key] = value
  }
  return result
}

// K1 is an append-only wire format. Keep each option prefix in its original
// order. New choices outside these bounds require a new encoder version.
// 471,389,366,448,000 combinations fit in 49 bits (ten base-32 digits).
const v1 = {
  avatarStyle: 2,
  topType: 44,
  accessoriesType: 11,
  hatColor: 15,
  hairColor: 11,
  facialHairType: 8,
  facialHairColor: 9,
  clotheType: 15,
  clotheColor: 15,
  graphicType: 11,
  eyeType: 13,
  eyebrowType: 13,
  mouthType: 14,
  skinColor: 7,
} satisfies Record<Part, number>
const alphabet = "0123456789ABCDEFGHJKMNPQRSTVWXYZ"

export function encodeAvatar(avatar: Avatar): string {
  let number = 0
  for (const part of Object.keys(v1) as Part[]) {
    const index = options[part].indexOf(avatar?.[part])
    if (index < 0 || index >= v1[part])
      throw new RangeError("Invalid K1 field " + part)
    number = number * v1[part] + index
  }
  let digits = ""
  let check = 0
  for (let i = 0; i < 10; i++) {
    const digit = number % 32
    digits = alphabet[digit] + digits
    check = (check * 3 + digit) % 32
    number = Math.floor(number / 32)
  }
  return "K1" + digits + alphabet[check]
}

export function decodeAvatar(code: string): Avatar | null {
  if (typeof code !== "string") return null
  const text = code.trim()
  if (!/^K1[a-z0-9]{11}$/i.test(text)) return null
  const normalized = text.toUpperCase()
  let number = 0
  for (const char of normalized.slice(2, 12)) {
    const digit = alphabet.indexOf(char)
    if (digit < 0) return null
    number = number * 32 + digit
  }
  const avatar = { ...classic }
  for (const part of (Object.keys(v1) as Part[]).reverse()) {
    avatar[part] = options[part][number % v1[part]]
    number = Math.floor(number / v1[part])
  }
  return number === 0 && encodeAvatar(avatar) === normalized ? avatar : null
}
