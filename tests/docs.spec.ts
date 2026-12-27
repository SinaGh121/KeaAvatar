import { test, expect } from "@playwright/test"

test("usage guide opens docs with working examples", async ({
  page,
  context,
}) => {
  await context.grantPermissions(["clipboard-read", "clipboard-write"])
  await page.goto("/")
  await page.getByRole("button", { name: "How to use" }).click()
  await page.getByRole("link", { name: "View documentation" }).click()
  await expect(page).toHaveURL(/\/docs$/)
  const start = page.locator("#getting-started")
  const preview = start.getByRole("img")
  const before = await preview.getAttribute("src")
  await page.getByLabel("Preset", { exact: true }).selectOption("winter-v1")
  await expect(preview).not.toHaveAttribute("src", before!)
  for (const name of ["React", "HTML", "SVG", "PNG"]) {
    await start.getByRole("tab", { name, exact: true }).click()
    const block = start.getByRole("tabpanel", { name })
    await expect(block.locator("code")).toContainText("winter-v1")
    await block.getByRole("button", { name: /^Copy/ }).click()
    expect(
      (await page.evaluate(() => navigator.clipboard.readText())).replaceAll(
        "\r\n",
        "\n"
      )
    ).toBe(await block.locator("code").textContent())
  }
  await page.getByRole("button", { name: "Copy Preload a profile" }).click()
  expect(await page.evaluate(() => navigator.clipboard.readText())).toContain(
    'preloadAvatar(presets["winter-v1"])'
  )
  await page.getByLabel("Seed", { exact: true }).fill('Team "A"')
  await expect(page.getByLabel("Seeded avatar", { exact: true })).toContainText(
    JSON.stringify('Team "A"')
  )
  await page.getByLabel("Property", { exact: true }).selectOption("mouthType")
  await page.getByLabel("Value", { exact: true }).selectOption("HalfSmile")
  await expect(page.getByLabel("Custom avatar", { exact: true })).toContainText(
    'mouthType="HalfSmile"'
  )
  await page.getByLabel("Try an avatar code").fill("K14RWVZ563E53")
  await expect(page.getByLabel("Short SVG URL", { exact: true })).toContainText(
    "api/svg?code=K14RWVZ563E53"
  )
  await page.setViewportSize({ width: 320, height: 780 })
  await page.getByLabel("Jump to section").selectOption("migration")
  await expect(page).toHaveURL(/#migration$/)
  expect(
    await page.evaluate(() => document.documentElement.scrollWidth)
  ).toBeLessThanOrEqual(320)
  await start.getByRole("link", { name: "Open in editor" }).click()
  await expect(page).toHaveURL(/topType=WinterHat2/)
  await expect(
    page.getByRole("button", { name: "Winter Hat 2", exact: true })
  ).toHaveAttribute("aria-pressed", "true")
})

test("avatar codes round trip with undo, overrides and copy", async ({
  page,
  context,
}) => {
  await context.grantPermissions(["clipboard-read", "clipboard-write"])
  await page.goto("/?preset=classic-v1")
  const button = (name: string) =>
    page.getByRole("button", { name, exact: true })
  const image = page.getByAltText("Your avatar")
  await expect(image).toBeVisible()
  const original = await image.getAttribute("src")
  await button("Share").click()
  const dialog = page.getByRole("dialog")
  await expect(
    dialog.getByRole("textbox", { name: "Avatar code", exact: true })
  ).toHaveValue("K14RWVZ563E53")
  await button("Copy short link").click()
  const url = await page.evaluate(() => navigator.clipboard.readText())
  expect(url).toBe(new URL("/?code=K14RWVZ563E53", page.url()).href)
  const field = dialog.getByLabel("Open another avatar")
  await field.fill("K14RWVZ563E54")
  await button("Open").click()
  await expect(dialog.getByRole("alert")).toBeVisible()
  await field.fill("K16KBNQDB2W5B")
  await button("Open").click()
  await expect(page).toHaveURL(/topType=LongHairSweptBack/)
  await button("Undo").click()
  await expect(image).toHaveAttribute("src", original!)
  await button("Share").click()
  await field.fill(url + "&mouthType=HalfSmile")
  await button("Open").click()
  await expect(page).toHaveURL(/mouthType=HalfSmile/)
  await page.goto(url)
  await expect(image).toHaveAttribute("src", original!)
  await page.goto("/?code=K2D35BMXCETA6")
  await page.getByRole("tab", { name: "Extras" }).click()
  await expect(button("Stubble Light")).toHaveAttribute("aria-pressed", "true")
  await button("Stubble Heavy").click()
  await button("Share").click()
  await expect(
    dialog.getByRole("textbox", { name: "Avatar code", exact: true })
  ).toHaveValue("K2D35BZX6YV0Y")
  await page.keyboard.press("Escape")
  await page.goto("/?code=K3F3MYNNKARAB")
  await page.getByRole("tab", { name: "Face" }).click()
  for (const name of ["Thick Natural", "Closed Neutral"])
    await expect(button(name)).toHaveAttribute("aria-pressed", "true")
  await page.goto("/?code=wrong")
  await expect(
    page.getByRole("status").filter({ hasText: "Invalid avatar code" })
  ).toBeVisible()
})

test("documentation returns to the edited portrait without replacing example links", async ({
  page,
}) => {
  await page.goto("/?code=K3F3MYNNKARAB")
  await page.getByRole("button", { name: "Transparent", exact: true }).click()
  const portrait = page.getByAltText("Your avatar")
  const before = await portrait.getAttribute("src")
  await page.getByRole("button", { name: "How to use" }).click()
  await page.getByRole("link", { name: "View documentation" }).click()
  await expect(page).toHaveURL(/docs\?avatar=K/)
  await expect(
    page.getByRole("link", { name: "Editor", exact: true }).first()
  ).toHaveAttribute("href", /^\/\?code=K/)
  await page
    .getByRole("navigation")
    .getByRole("link", { name: "Editor", exact: true })
    .click()
  await expect(portrait).toHaveAttribute("src", before!)
})

test("all shared formats restore the same avatar and reject unrelated input", async ({
  page,
}) => {
  await page.goto("/?code=K3F3MYNNKARAB")
  const button = (name: string) =>
    page.getByRole("button", { name, exact: true })
  const portrait = page.getByAltText("Your avatar")
  await expect(portrait).toBeVisible()
  const before = await portrait.getAttribute("src")
  await button("Share").click()
  const field = page.getByLabel("Open another avatar")
  const values = await page
    .getByRole("dialog")
    .locator("input[readonly]")
    .evaluateAll((inputs) => inputs.map((el) => (el as HTMLInputElement).value))
  expect(values).toHaveLength(5)
  for (const invalid of [
    "https://example.org/?seed=Sam",
    "/?foo=bar",
    "/?topType=unknown",
    "/?preset=missing",
    "/?code=broken&seed=Sam",
  ]) {
    await field.fill(invalid)
    await button("Open").click()
    await expect(page.getByRole("alert")).toBeVisible()
  }
  await page.keyboard.press("Escape")
  await expect(button("Undo")).toBeDisabled()
  for (const value of values) {
    await button("Reset avatar").click()
    await button("Share").click()
    await field.fill(value)
    await button("Open").click()
    await expect(portrait).toHaveAttribute("src", before!)
    await button("Undo").click()
    await expect(portrait).not.toHaveAttribute("src", before!)
  }
})
