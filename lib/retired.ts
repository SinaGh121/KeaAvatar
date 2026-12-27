// Keep retired artwork out of the public picker and preserve its old wire slot.
export const retired = [
  ["topType", 36, "ShortHairBuzzCut", "ShortHairTheCaesar"],
  ["eyebrowType", 12, "OneRaised", "UpDownNatural"],
  ["mouthType", 14, "ClosedNeutral", "Serious"],
  ["frecklesType", 2, "Dense", "Light"],
  ["eyeType", 12, "Relaxed", "Default"],
] as const

export function migrateParams(params: URLSearchParams) {
  for (const [key, , old, replacement] of retired) {
    if (params.get(key) === old) params.set(key, replacement)
  }
}
