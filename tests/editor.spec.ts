import { test, expect } from "@playwright/test"
import { readFile } from "node:fs/promises"

test("edit, restore, share and export", async ({ page, context }) => {
  await context.grantPermissions(["clipboard-read", "clipboard-write"])
  await page.goto("/?topType=LongHairBob&skinColor=invalid")
  await expect(page).toHaveTitle("KeaAvatar")
  const { version } = JSON.parse(
    await readFile("packages/keaavatar/package.json", "utf8")
  )
  await expect(page.getByRole("contentinfo")).toContainText(`v${version}`)
  const button = (name: string) =>
    page.getByRole("button", { name, exact: true })
  await expect(button("Long Hair Bob")).toHaveAttribute("aria-pressed", "true")
  await button("Turban").click()
  await button("Red").click()
  await button("Undo").click()
  await expect(page).toHaveURL(/hatColor=Blue03/)
  await button("Redo").click()
  await page.getByRole("tab", { name: "Face" }).click()
  await button("Wink").click()
  await page.getByRole("tab", { name: "Outfit" }).click()
  await button("Graphic Shirt").click()
  await button("Pizza").click()
  await button("Transparent").click()
  await button("Share").click()
  await button("Copy full link").click()
  await expect(
    page.getByRole("status").filter({ hasText: "Full link copied" })
  ).toBeVisible()
  expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(
    page.url()
  )
  await page.reload()
  await expect(button("Turban")).toHaveAttribute("aria-pressed", "true")
  for (const format of ["PNG", "SVG"]) {
    const event = page.waitForEvent("download")
    await button("Download " + format).click()
    const file = await readFile(await (await event).path())
    if (format === "SVG") {
      expect(file.toString()).toContain('viewBox="0 0 264 280"')
      expect(file.toString()).toContain("2017 Pablo Stanley, Fang-Pen Lin")
      expect(file.toString()).not.toContain('id="Circle"')
    } else {
      expect([file.readUInt32BE(16), file.readUInt32BE(20)]).toEqual([
        1056, 1120,
      ])
    }
  }
  await button("Randomize").click()
  await button("Reset avatar").click()
  await expect(page).toHaveURL(/topType=ShortHairShortWaved/)
  await expect(page).toHaveURL(/clotheColor=Blue03/)
})

test("mobile layout and theme persistence", async ({ page }) => {
  await page.emulateMedia({ colorScheme: "light" })
  await page.goto("/")
  await page.getByRole("button", { name: "Toggle theme" }).click()
  await page.reload()
  await expect(page.locator("html")).toHaveClass(/dark/)
  for (const width of [320, 375, 768, 1024, 1280]) {
    await page.setViewportSize({ width, height: 800 })
    for (const name of ["Hair", "Face", "Extras", "Outfit"]) {
      await page.getByRole("tab", { name }).click()
      if (name === "Outfit")
        await expect(
          page.getByRole("button", { name: "Blue 03" })
        ).toHaveAttribute("aria-pressed", "true")
      expect(
        await page.evaluate(() => document.documentElement.scrollWidth)
      ).toBeLessThanOrEqual(width)
    }
  }
})
test("long embed snippets keep all tabs and copy controls inside the dialog", async ({
  page,
}) => {
  await page.goto("/?code=K3F3MYNNKARAB&avatarStyle=Transparent")
  const trigger = page.getByRole("button", { name: "Get code" })
  const dialog = page.getByRole("dialog")
  for (const width of [1440, 320]) {
    await page.setViewportSize({ width, height: 800 })
    await trigger.click()
    for (const name of ["HTML", "React", "SVG", "PNG"]) {
      await dialog.getByRole("tab", { name, exact: true }).click()
      await expect(
        dialog.getByRole("button", { name: "Copy " + name, exact: true })
      ).toBeVisible()
      const current = dialog.locator("#embed-" + name)
      await expect(current).toBeVisible()
      for (const element of [dialog, current]) {
        expect(
          await element.evaluate((el) => el.scrollWidth - el.clientWidth)
        ).toBeLessThanOrEqual(1)
      }
    }
    await page.keyboard.press("Escape")
    await expect(trigger).toBeFocused()
  }
})

test("legacy defaults and embed snippets", async ({ page, context }) => {
  await context.grantPermissions(["clipboard-read", "clipboard-write"])
  await page.goto("/?topType=WinterHat2")
  await expect(
    page.getByRole("navigation").getByRole("link", { name: "npm" })
  ).toHaveAttribute("href", "https://www.npmjs.com/package/keaavatar")
  await expect(page.getByRole("button", { name: "Blue 01" })).toHaveAttribute(
    "aria-pressed",
    "true"
  )
  await page.getByRole("button", { name: "Get code" }).click()
  const dialog = page.getByRole("dialog")
  for (const key of ["HTML", "React", "SVG", "PNG"]) {
    await dialog.getByRole("tab", { name: key }).click()
    if (key === "React") {
      await expect(dialog.getByLabel("Install package")).toHaveValue(
        "npm install keaavatar"
      )
      await dialog.getByRole("button", { name: "Copy install command" }).click()
      await expect(dialog.getByRole("status")).toHaveText(
        "Install command copied"
      )
      expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(
        "npm install keaavatar"
      )
    }
    const value = await dialog
      .getByRole("textbox", { name: new RegExp("^" + key + " ") })
      .inputValue()
    expect(value).toContain("WinterHat2")
    expect(value).toContain("BlazerShirt")
    await dialog.getByRole("button", { name: "Copy " + key }).click()
    await expect
      .poll(async () =>
        (await page.evaluate(() => navigator.clipboard.readText())).replaceAll(
          "\r\n",
          "\n"
        )
      )
      .toBe(value)
  }
  await page.keyboard.press("Escape")
  await page.getByRole("button", { name: "Credits & licenses" }).click()
  await expect(page.getByRole("dialog")).toContainText("Pablo Stanley")
  const notices = dialog.getByRole("link", {
    name: "Third-party notices (Markdown)",
  })
  await expect(notices).toHaveAttribute("href", "/THIRD_PARTY_NOTICES.md")
  const response = await page.request.get("/THIRD_PARTY_NOTICES.md")
  expect(response.ok()).toBe(true)
  expect(await response.text()).toBe(
    await readFile("THIRD_PARTY_NOTICES.md", "utf8")
  )
})
test("legacy standalone render mode", async ({ page }) => {
  await page.goto("/?__render__=1&topType=LongHairBob")
  await page.waitForFunction(() => Reflect.get(window, "prerenderReady"))
  await expect(page.locator("main svg")).toHaveAttribute(
    "viewBox",
    "0 0 264 280"
  )
  await expect(page.locator("header")).toBeHidden()
})
test("desktop palettes stay above the scrolling library", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 768 })
  await page.goto(
    "/?topType=WinterHat3&facialHairType=BeardLight&clotheType=GraphicShirt"
  )
  for (const [tab, color] of [
    ["Hair", "Headwear color"],
    ["Face", "Skin tone"],
    ["Extras", "Facial hair color"],
    ["Outfit", "Clothing color"],
  ]) {
    await page.getByRole("tab", { name: tab }).click()
    const panel = page.getByRole("tabpanel", { name: tab, exact: true })
    const palette = panel.getByRole("group", { name: color, exact: true })
    const viewport = panel.locator('[data-slot="scroll-area-viewport"]')
    await expect(palette).toBeVisible()
    const top = (await palette.boundingBox())!.y
    expect(top).toBeLessThan((await viewport.boundingBox())!.y)
    const scroll = await viewport.evaluate((e) => {
      e.scrollTop = e.scrollHeight
      return e.scrollTop
    })
    if (tab === "Face" || tab === "Hair") expect(scroll).toBeGreaterThan(0)
    expect((await palette.boundingBox())!.y).toBe(top)
    expect(
      await page.evaluate(() => document.documentElement.scrollHeight)
    ).toBeLessThanOrEqual(768)
  }
})

test("new artwork survives edits, reload and export", async ({ page }) => {
  await page.goto("/?seed=Sam&topType=NoHair")
  const choices = [
    ["Hair", "Short Hair Low Fade", "topType=ShortHairLowFade"],
    ["Face", "Closed Smile", "mouthType=ClosedSmile"],
    ["Extras", "Thin Rectangle", "accessoriesType=ThinRectangle"],
    ["Outfit", "Denim Jacket", "clotheType=DenimJacket"],
  ]
  for (const [tab, name] of choices) {
    await page.getByRole("tab", { name: tab, exact: true }).click()
    await page.getByRole("button", { name, exact: true }).click()
  }
  for (const [, , query] of choices)
    await expect(page).toHaveURL(new RegExp(query))
  await page.reload()
  for (const [tab, name] of choices) {
    await page.getByRole("tab", { name: tab, exact: true }).click()
    await expect(
      page.getByRole("button", { name, exact: true })
    ).toHaveAttribute("aria-pressed", "true")
  }
  for (const format of ["SVG", "PNG"]) {
    const event = page.waitForEvent("download")
    await page.getByRole("button", { name: "Download " + format }).click()
    const file = await readFile(await (await event).path())
    if (format === "SVG") {
      expect(file.toString()).not.toContain("linearGradient")
      expect(file.toString()).toContain("M75 98V79")
    } else expect(file.readUInt32BE(16)).toBe(1056)
  }
})

test("usage guide keeps the editor state and focus", async ({ page }) => {
  await page.goto("/?topType=ShortHairCornrows&accessoriesType=Aviator")
  const guide = page.getByRole("button", { name: "How to use" })
  await guide.click()
  await expect(page.getByRole("dialog")).toContainText("HTML")
  await page.keyboard.press("Escape")
  await expect(guide).toBeFocused()
  await page.getByRole("tab", { name: "Face" }).click()
  const eyes = page.getByRole("group", { name: "Eyes", exact: true })
  const src = await eyes
    .getByRole("button", { name: "Default", exact: true })
    .locator("img")
    .getAttribute("src")
  expect(decodeURIComponent(src!)).not.toContain("#283746")
  await expect(page).toHaveURL(/accessoriesType=Aviator/)
})

test("mobile filters, sticky portrait and tab navigation", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto("/?code=K3F3MYNNKARAB")
  const button = (name: string) =>
    page.getByRole("button", { name, exact: true })
  await button("Short").click()
  await expect(button("Long Hair Swept Back")).toHaveCount(0)
  await button("Long").click()
  await expect(button("Long Hair Swept Back")).toBeVisible()
  await button("Headwear").click()
  await expect(button("Turban")).toBeVisible()
  await button("All").click()
  await page.getByRole("tab", { name: "Face" }).click()
  await button("Closed Smile").click()
  await expect(page.getByAltText("Current avatar")).toBeInViewport({
    ratio: 0.99,
  })
  expect(await page.getByAltText("Current avatar").getAttribute("src")).toEqual(
    await page.getByAltText("Your avatar").getAttribute("src")
  )
  await page.getByRole("tab", { name: "Extras" }).click()
  await expect(
    page.getByRole("group", { name: "Glasses", exact: true })
  ).toBeInViewport()
  await button("Preview").click()
  await expect(page.getByAltText("Your avatar")).toBeInViewport()
})

test("short landscape dialogs keep close and clipboard feedback accessible", async ({
  page,
  context,
}) => {
  await context.grantPermissions(["clipboard-read", "clipboard-write"])
  await page.setViewportSize({ width: 568, height: 320 })
  await page.goto("/")
  const button = (name: string) =>
    page.getByRole("button", { name, exact: true })
  for (const name of [
    "How to use",
    "Share",
    "Get code",
    "Credits & licenses",
  ]) {
    await button(name).click()
    const dialog = page.getByRole("dialog")
    if (name === "Get code")
      await dialog.getByRole("tab", { name: "React" }).click()
    if (name === "Share" || name === "Get code") {
      const copy = button(name === "Share" ? "Copy png link" : "Copy React")
      await copy.click()
      await expect(copy).toContainText("Copied")
      await expect(copy).toBeInViewport()
    }
    await dialog
      .locator(".overflow-y-auto")
      .evaluate((el) => (el.scrollTop = el.scrollHeight))
    await expect(button("Close")).toBeInViewport({ ratio: 0.99 })
    await page.keyboard.press("Escape")
    await expect(button(name)).toBeFocused()
  }
})

test("invalid links and denied clipboard access show feedback inside short dialogs", async ({
  page,
}) => {
  await page.setViewportSize({ width: 568, height: 320 })
  await page.addInitScript(() =>
    Object.defineProperty(navigator, "clipboard", { value: undefined })
  )
  await page.goto("/")
  await page.getByRole("button", { name: "Share", exact: true }).click()
  const dialog = page.getByRole("dialog")
  await dialog.getByRole("button", { name: "Copy png link" }).click()
  // Scroll offsets round to whole pixels. Allow half a pixel on a 20px line.
  const feedback = dialog.getByRole("status")
  await expect(feedback).toContainText("copy it manually")
  await expect(feedback).toBeInViewport({ ratio: 0.975 })
  await dialog.getByLabel("Open another avatar").fill("broken")
  await dialog.getByRole("button", { name: "Open", exact: true }).click()
  await expect(dialog.getByRole("alert")).toBeInViewport({ ratio: 0.975 })
})

test("mobile thumbnails draw near the viewport and refresh after scrolling", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto("/?code=K3F3MYNNKARAB")
  const group = page.getByRole("group", {
    name: "Hair & headwear",
    exact: true,
  })
  const choices = group.getByRole("button")
  await expect(choices.first().locator("img")).toBeVisible()
  expect(await group.locator("img").count()).toBeLessThan(await choices.count())
  const last = choices.last()
  await last.scrollIntoViewIfNeeded()
  const image = last.locator("img")
  await expect(image).toBeVisible()
  const old = await image.getAttribute("src")
  await page.getByRole("button", { name: "Blonde", exact: true }).click()
  await last.scrollIntoViewIfNeeded()
  await expect(image).toBeVisible()
  await expect(image).not.toHaveAttribute("src", old!)
})

test("optional details survive sharing on mobile and desktop", async ({
  page,
}) => {
  for (const width of [320, 1280]) {
    await page.setViewportSize({ width, height: 760 })
    await page.goto("/?code=K14RWVZ563E53")
    const tab = (name: string) => page.getByRole("tab", { name }).click()
    const pick = (group: string, name: string) =>
      page
        .getByRole("group", { name: group, exact: true })
        .getByRole("button", { name, exact: true })
        .click()
    await tab("Face")
    await expect(page.getByRole("group", { name: "Nose" })).toHaveCount(0)
    await expect(
      page.getByRole("button", { name: "Dense", exact: true })
    ).toHaveCount(0)
    await pick("Freckles", "Light")
    await pick("Freckles", "None")
    await page.goto("/?code=K14RWVZ563E53&noseType=Button&frecklesType=Dense")
    await tab("Face")
    await expect(page.getByRole("group", { name: "Nose" })).toHaveCount(0)
    await expect(
      page
        .getByRole("group", { name: "Freckles" })
        .getByRole("button", { name: "Light", exact: true })
    ).toHaveAttribute("aria-pressed", "true")
    await tab("Extras")
    await pick("Frame color", "Red")
    const portrait = page.getByAltText("Your avatar")
    const src = await portrait.getAttribute("src")
    expect(decodeURIComponent(src!)).toContain("#B33141")
    await page.getByRole("button", { name: "Share", exact: true }).click()
    await expect(page.locator("#share-1")).toHaveValue("K40DB0V7PJD9KJ2")
    await page.goto("/?code=K41DB0V7PJD9KJ3")
    await expect(portrait).toHaveAttribute("src", src!)
    await tab("Extras")
    await pick("Frame color", "Original")
    await pick("Glasses", "None")
    await expect(page.getByRole("group", { name: "Frame color" })).toHaveCount(
      0
    )
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth)
    ).toBeLessThanOrEqual(width)
  }
})

test("portrait refinements survive sharing at both widths", async ({
  page,
}) => {
  for (const width of [320, 1280]) {
    await page.setViewportSize({ width, height: 760 })
    await page.goto("/?code=K14RWVZ563E53")
    const pick = (group: string, name: string) =>
      page
        .getByRole("group", { name: group, exact: true })
        .getByRole("button", { name, exact: true })
        .click()
    await expect(
      page.getByRole("group", { name: "Hair highlights" })
    ).toHaveCount(0)
    await page.getByRole("tab", { name: "Face" }).click()
    await pick("Skin tone", "Warm Beige")
    await expect(page.getByRole("group", { name: "Face shape" })).toHaveCount(0)
    await expect(
      page.getByRole("button", { name: "Relaxed", exact: true })
    ).toHaveCount(0)
    await pick("Eyes", "Default")
    await page.getByRole("tab", { name: "Extras" }).click()
    await pick("Facial hair", "Stubble Light")
    const portrait = page.getByAltText("Your avatar")
    const src = await portrait.getAttribute("src")
    await page.getByRole("button", { name: "Share", exact: true }).click()
    await expect(page.locator("#share-1")).toHaveValue("K50091P944A569N8")
    await page.goto("/?code=K50091P944A569N8")
    await expect(portrait).toHaveAttribute("src", src!)
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth)
    ).toBeLessThanOrEqual(width)
  }
})
