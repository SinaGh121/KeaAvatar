import { test, expect } from "@playwright/test"
import {
  getAvatarPrompt,
  parseAvatarResponse,
} from "../packages/keaavatar/dist/ai.mjs"
import { options } from "../packages/keaavatar/dist/catalog.mjs"
const data = { noseType: "Button", frecklesType: "Dense", frameColor: "Red" }
const reply =
  "My suggestion\n```json\n" +
  JSON.stringify(data, null, 2) +
  "\n```\n[Editor](https://avatar.keacore.com/?noseType=Button)"
const code = parseAvatarResponse(data)!.code
test("photo matching previews, applies and undoes without leaving the editor", async ({
  page,
  context,
}) => {
  await context.grantPermissions(["clipboard-read", "clipboard-write"])
  for (const width of [320, 1280]) {
    await page.setViewportSize({ width, height: width === 320 ? 550 : 800 })
    await page.emulateMedia({ colorScheme: width === 320 ? "dark" : "light" })
    await page.goto("/?code=K3F3MYNNKARAB")
    const button = (name: string) =>
      page.getByRole("button", { name, exact: true })
    const portrait = page.getByAltText("Your avatar")
    await expect(portrait).toBeVisible()
    const original = await portrait.getAttribute("src")
    await button("Create from photo").click()
    const dialog = page.getByRole("dialog")
    await button("Copy AI prompt").click()
    await expect(button("Copied")).toBeVisible()
    expect(
      (await page.evaluate(() => navigator.clipboard.readText())).replaceAll(
        "\r\n",
        "\n"
      )
    ).toBe(getAvatarPrompt("short"))
    const field = page.getByLabel("Paste AI result")
    await field.fill('{"eyeType":"MadeUp"}')
    await button("Preview avatar").click()
    await expect(dialog.getByRole("alert")).toBeVisible()
    await field.fill(reply)
    await button("Preview avatar").click()
    await expect(dialog.getByText(code)).toBeVisible()
    expect(
      await dialog
        .locator(".overflow-y-auto")
        .evaluate((e) => e.scrollWidth - e.clientWidth)
    ).toBeLessThanOrEqual(1)
    await expect(portrait).toHaveAttribute("src", original!)
    const proposed = await dialog
      .getByAltText("Suggested avatar")
      .getAttribute("src")
    await button("Apply avatar").click()
    await expect(portrait).toHaveAttribute("src", proposed!)
    await button("Undo").click()
    await expect(portrait).toHaveAttribute("src", original!)
    await button("Share").click()
    await page.getByLabel("Open another avatar").fill(JSON.stringify(data))
    await button("Open").click()
    await expect(portrait).toHaveAttribute("src", proposed!)
  }
})
test("AI guide and visual reference work without clipboard access", async ({
  page,
}) => {
  await page.addInitScript(() =>
    Object.defineProperty(navigator, "clipboard", { value: undefined })
  )
  await page.setViewportSize({ width: 320, height: 680 })
  await page.goto("/ai")
  await page.getByRole("button", { name: "Copy AI prompt" }).click()
  await expect(page.getByLabel("Copy this prompt manually")).toHaveValue(
    getAvatarPrompt("short")
  )
  await page.getByRole("button", { name: "Copy full prompt" }).click()
  await expect(page.getByLabel("Copy this prompt manually")).toHaveValue(
    getAvatarPrompt()
  )
  await page.getByLabel("Paste AI result").fill(reply)
  await page.getByRole("button", { name: "Preview avatar" }).click()
  await expect(
    page.getByRole("link", { name: "Open in editor" })
  ).toHaveAttribute("href", "/?code=" + code)
  await page.goto("/ai/reference")
  await expect(page.locator("main li img")).toHaveCount(
    Object.values(options).flat().length
  )
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(
    320
  )
  const response = await page.request.get("/ai/reference.png")
  expect(response.headers()["content-type"]).toContain("image/png")
})

test("direct links, Share and photo matching restore identical portraits", async ({
  page,
}) => {
  const button = (name: string) =>
    page.getByRole("button", { name, exact: true })
  const portrait = page.getByAltText("Your avatar")
  for (const query of [
    "topType=LongHairBob",
    "seed=Sam%20Lee",
    "preset=winter-v1&seed=Sam&skinColor=Honey",
    "code=K14RWVZ563E53&preset=winter-v1&seed=Sam&mouthType=Serious",
    "topType=ShortHairBuzzCut&eyeType=Relaxed",
  ]) {
    await page.goto("/?" + query)
    await expect(portrait).toBeVisible()
    const src = await portrait.getAttribute("src")
    const link = page.url()
    const expected = parseAvatarResponse("/?" + query)!
    await button("Reset avatar").click()
    await button("Share").click()
    await page.getByLabel("Open another avatar").fill(link)
    await button("Open").click()
    await expect(portrait).toHaveAttribute("src", src!)
    await button("Reset avatar").click()
    await button("Create from photo").click()
    await page.getByLabel("Paste AI result").fill(link)
    await button("Preview avatar").click()
    await expect(
      page.getByRole("dialog").getByText(expected.code)
    ).toBeVisible()
    await button("Apply avatar").click()
    await expect(portrait).toHaveAttribute("src", src!)
  }
})
