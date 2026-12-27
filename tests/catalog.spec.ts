import { test, expect } from "@playwright/test"
import { generateAvatar, presets } from "../packages/keaavatar/dist/catalog.mjs"

test("standalone seeded and expanded URLs produce identical SVGs", async ({
  page,
}) => {
  const cases = [
    [
      "code=K14RWVZ563E53&preset=winter-v1&seed=Sam&mouthType=HalfSmile",
      { ...presets["classic-v1"], mouthType: "HalfSmile" },
    ],
    ["seed=Sam", generateAvatar("Sam")],
    ["seed=0", generateAvatar(0)],
    [
      "seed=%F0%9F%8C%99&mouthType=Smile",
      generateAvatar("🌙", { mouthType: "Smile" }),
    ],
    [
      "preset=studio-v1&seed=0&hairColor=Blue&hatColor=invalid",
      { ...presets["studio-v1"], hairColor: "Blue" },
    ],
  ] as const
  for (const [query, config] of cases) {
    const render = async (params: string) => {
      await page.goto("/?__render__=1&" + params)
      await page.waitForFunction(() => Reflect.get(window, "prerenderReady"))
      return page.locator("main svg").innerHTML()
    }
    const svg = await render(query)
    expect(await render(new URLSearchParams({ ...config }).toString())).toBe(
      svg
    )
  }
})
