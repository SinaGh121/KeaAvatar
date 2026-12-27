import { test, expect } from "@playwright/test"
import { readFileSync } from "node:fs"

test("third-party notices cover both npm lockfiles", () => {
  const text = readFileSync("THIRD_PARTY_NOTICES.md", "utf8")
  const index = text.split("\n## Notice 1\n")[0]
  const packages = new Set(
    index
      .split("\n")
      .filter((line) => line.startsWith("| `"))
      .map((line) => line.split("`")[1])
  )
  const expected = new Set<string>()
  for (const path of ["package-lock.json", "renderer/package-lock.json"]) {
    const lock = JSON.parse(readFileSync(path, "utf8"))
    for (const key of Object.keys(lock.packages)) {
      if (key)
        expected.add(
          key.split("node_modules/").pop() + "@" + lock.packages[key].version
        )
    }
  }
  expect([...packages].sort()).toEqual([...expected].sort())
  const sections = new Set(
    [...text.matchAll(/^## Notice (\d+)$/gm)].map((match) => match[1])
  )
  for (const [, id] of index.matchAll(/\(#notice-(\d+)\)/g)) {
    if (!sections.has(id)) throw new Error("Missing notice " + id)
  }
})
