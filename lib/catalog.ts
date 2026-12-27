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

function makePresets() {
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

  const presets = {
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
  for (const item of Object.values(presets)) Object.freeze(item)
  Object.freeze(presets)
  return presets
}
export const presets = /* @__PURE__ */ makePresets()
for (const group of [options, colors]) {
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
  const result = { ...presets["classic-v1"] }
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
function codeFormats() {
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
  // K2 reserves four bits for facial hair and still fits ten digits.
  const v2 = { ...v1, facialHairType: 16 }
  const v3 = { ...v2, eyebrowType: 14, mouthType: 15 }
  return { formats: [v1, v2, v3], fields: Object.keys(v1) as Part[] }
}
const wire = /* @__PURE__ */ codeFormats()
const alphabet = "0123456789ABCDEFGHJKMNPQRSTVWXYZ"

export function encodeAvatar(avatar: Avatar): string {
  const { formats, fields } = wire
  const indices = fields.map((part) => {
    const index = options[part].indexOf(avatar?.[part])
    if (index < 0) throw new RangeError("Invalid avatar field " + part)
    return index
  })
  // Preserve existing codes by choosing the earliest compatible format.
  const version = formats.findIndex((limits) =>
    fields.every((part, i) => indices[i] < limits[part])
  )
  if (version < 0) throw new RangeError("Unsupported avatar selection")
  const bounds = formats[version]
  let number = fields.reduce((n, part, i) => n * bounds[part] + indices[i], 0)
  let digits = ""
  let check = 0
  for (let i = 0; i < 10; i++) {
    const digit = number % 32
    digits = alphabet[digit] + digits
    check = (check * 3 + digit) % 32
    number = Math.floor(number / 32)
  }
  return "K" + (version + 1) + digits + alphabet[(check + version) % 32]
}

export function decodeAvatar(code: string): Avatar | null {
  if (typeof code !== "string") return null
  const text = code.trim()
  if (!/^K[123][a-z0-9]{11}$/i.test(text)) return null
  const normalized = text.toUpperCase()
  const bounds = wire.formats[Number(normalized[1]) - 1]
  let number = 0
  for (const char of normalized.slice(2, 12)) {
    const digit = alphabet.indexOf(char)
    if (digit < 0) return null
    number = number * 32 + digit
  }
  const avatar = { ...presets["classic-v1"] }
  for (const part of wire.fields.slice().reverse()) {
    const value = options[part][number % bounds[part]]
    if (!value) return null
    avatar[part] = value
    number = Math.floor(number / bounds[part])
  }
  return number === 0 && encodeAvatar(avatar) === normalized ? avatar : null
}
