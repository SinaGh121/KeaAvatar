import { options as originalPool, colors as baseColors } from "./options.json"
import { retired } from "./retired"
import additions from "./originals.json"
import pieceTypes from "../packages/keaavatar/pieces.json"
import details from "./details.json"
const options = { ...originalPool, ...details }
const colors = {
  ...baseColors,
  skinColor: {
    ...baseColors.skinColor,
    Porcelain: "#FFE6D5",
    Peach: "#F6C8A7",
    WarmBeige: "#DBA182",
    Honey: "#CB9366",
    Chestnut: "#905435",
    Espresso: "#463028",
  },
  frameColor: {
    Original: "#252C2F",
    Black: "#151619",
    Walnut: "#754635",
    Gold: "#CB9137",
    Silver: "#C2CAD1",
    Red: "#B33141",
    Navy: "#224577",
    Violet: "#764BA2",
  },
}
const defaults = {
  frecklesType: "Blank",
  frameColor: "Original",
}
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
    ...defaults,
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
    if (
      key === "noseType" &&
      typeof value === "string" &&
      ["Default", "Button", "Rounded", "Angled"].includes(value)
    )
      continue
    if (
      key === "faceShape" &&
      typeof value === "string" &&
      ["Default", "Long", "Round", "Square"].includes(value)
    )
      continue
    const alias = retired.find(([part, , old]) => part === key && old === value)
    if (alias) config[alias[0]] = alias[3]
    else if (isAvatarOption(key, value))
      config[key as keyof typeof config] = value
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
  const pool: Partial<typeof options> =
    seed === undefined ? options : originalPool
  for (const key of Object.keys(pool) as Part[]) {
    const values = pool[key]!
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
  } satisfies Record<keyof typeof originalPool, number>
  // K2 reserves four bits for facial hair and still fits ten digits.
  const v2 = { ...v1, facialHairType: 16 }
  const v3 = { ...v2, eyebrowType: 14, mouthType: 15 }
  // K5 moves skin to the extension to keep the body under ten base32 digits.
  // Keep the retired preview eye slot reserved so other K5 codes stay stable.
  const v5 = { ...v3, eyeType: 14, skinColor: 1 }
  const slots = { ...options }
  for (const [key, index, name] of retired) {
    slots[key] = [...options[key]]
    slots[key].splice(index, 0, name)
  }
  return {
    slots,
    formats: [v1, v2, v3, v3, v5],
    fields: Object.keys(v1) as (keyof typeof v1)[],
  }
}
const wire = /* @__PURE__ */ codeFormats()
const alphabet = "0123456789ABCDEFGHJKMNPQRSTVWXYZ"

// K4 keeps the ten K3 digits intact. Two extra digits store the optional
// details separately so the full portrait never exceeds safe integer precision.
const k4 = { frecklesType: 3, frameColor: 8 }
const k5 = { ...k4, skinColor: 13 }
const detailFields = (limits: typeof k4 | typeof k5) =>
  Object.keys(limits) as (keyof typeof k5)[]
type Selection = Omit<Avatar, keyof typeof defaults> & Partial<typeof defaults>
export function encodeAvatar(avatar: Selection): string {
  for (const [key, , old] of retired) {
    if (avatar?.[key] === old)
      throw new RangeError("Invalid avatar field " + key)
  }
  return encodeWire(avatar)
}

// Retired slots are used only to verify the checksum of an old code. New
// shares always encode the visible portrait, without retired selections.
function encodeWire(avatar: Selection, nose = 0, shape = 0): string {
  const extended =
    shape !== 0 || options.skinColor.indexOf(avatar?.skinColor) >= 7
  const limits = extended ? k5 : k4
  let detail = nose
  for (const key of detailFields(limits)) {
    const value = avatar?.[key]
    const index = wire.slots[key].indexOf(
      value === undefined ? (key === "skinColor" ? "" : defaults[key]) : value
    )
    if (index < 0 || index >= k5[key])
      throw new RangeError("Invalid avatar field " + key)
    if (key === "skinColor") detail = detail * 4 + shape
    detail = detail * k5[key] + index
  }
  const { formats, fields } = wire
  const indices = fields.map((part) => {
    if (extended && part === "skinColor") return 0
    const index = wire.slots[part].indexOf(avatar?.[part])
    if (index < 0) throw new RangeError("Invalid avatar field " + part)
    return index
  })
  // Preserve existing codes by choosing the earliest compatible format.
  const version = extended
    ? 4
    : detail
      ? 3
      : formats.findIndex((limits) =>
          fields.every((part, i) => indices[i] < limits[part])
        )
  if (version < 0) throw new RangeError("Unsupported avatar selection")
  const bounds = formats[version]
  let number = fields.reduce((n, part, i) => n * bounds[part] + indices[i], 0)
  let digits = ""
  let check = 0
  for (let i = 0; i < (extended ? 13 : detail ? 12 : 10); i++) {
    if (i === 10) number = detail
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
  if (!/^K(?:[123][a-z0-9]{11}|4[a-z0-9]{13}|5[a-z0-9]{14})$/i.test(text))
    return null
  const normalized = text.toUpperCase()
  const version = Number(normalized[1])
  const bounds = wire.formats[version - 1]
  const avatar = { ...presets["classic-v1"] }
  let number = 0
  for (const char of normalized.slice(-11, -1)) {
    const digit = alphabet.indexOf(char)
    if (digit < 0) return null
    number = number * 32 + digit
  }
  let nose = 0,
    shape = 0
  for (const part of wire.fields.slice().reverse()) {
    const index = number % bounds[part]
    const value = wire.slots[part][index]
    if (!value) return null
    avatar[part] = value
    number = Math.floor(number / bounds[part])
  }
  if (version >= 4) {
    let detail = 0
    for (const char of normalized.slice(2, -11)) {
      const digit = alphabet.indexOf(char)
      if (digit < 0) return null
      detail = detail * 32 + digit
    }
    for (const key of detailFields(version === 5 ? k5 : k4).reverse()) {
      avatar[key] = wire.slots[key][detail % k5[key]]
      detail = Math.floor(detail / k5[key])
      if (key === "skinColor") {
        shape = detail % 4
        detail = Math.floor(detail / 4)
      }
    }
    if (detail >= 4) return null
    nose = detail
  }
  if (number !== 0 || encodeWire(avatar, nose, shape) !== normalized)
    return null
  for (const [key, , old, replacement] of retired) {
    if (avatar[key] === old) avatar[key] = replacement
  }
  return avatar
}
