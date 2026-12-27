import { readFile } from "node:fs/promises"
import { resolve } from "node:path"

// Selector folders in the pinned Avataaars source. Graphics is a single
// upstream file containing one named component for each shirt design.
const folders = {
  topType: "top",
  accessoriesType: "top/accessories",
  facialHairType: "top/facialHair",
  clotheType: "clothes",
  eyeType: "face/eyes",
  eyebrowType: "face/eyebrow",
  mouthType: "face/mouth",
  graphicType: "clothes/Graphics.tsx",
}

export async function artwork(src, options, additions) {
  const selectors = new Map()
  const modules = new Map()
  const entries = {}
  const defaults = {}
  for (const [key, folder] of Object.entries(folders)) {
    const graphics = key === "graphicType"
    const file = "avatar/" + folder + (graphics ? "" : "/index.tsx")
    const source = await readFile(resolve(src, file), "utf8")
    const fallback = source.match(/defaultOption=\{(\w+)\}/)?.[1]
    if (!options[key].includes(fallback))
      throw Error("Unexpected default in " + file)
    defaults[key] = fallback
    selectors.set(
      file,
      `import { createLayer } from "kea-prefix"
      export default createLayer("${key}", "${fallback}")`
    )
    for (const name of options[key]) {
      if (additions[key]?.includes(name)) {
        entries["art-" + key + "-" + name] = resolve("artwork", name + ".jsx")
        continue
      }
      const path = graphics ? file : "avatar/" + folder + "/" + name + ".tsx"
      entries["art-" + key + "-" + name] = graphics
        ? "kea-graphic:" + name
        : resolve(src, path)
      const text = graphics
        ? source
        : await readFile(resolve(src, path), "utf8")
      if (!text.includes("optionValue = '" + name + "'"))
        throw Error("Unexpected artwork " + path)
      if (graphics) {
        const body = text
          .split("export class " + name + " extends ")[1]
          ?.split("export ")[0]
        if (!body) throw Error("Missing graphic " + name)
        modules.set(
          name,
          text.slice(0, text.indexOf("export class")) +
            "export default class " +
            name +
            " extends " +
            body
        )
      }
    }
  }

  function registry(lazy, split) {
    const imports = ['import * as React from "react"']
    const groups = []
    for (const key of Object.keys(folders)) {
      const members = options[key].map((name) => {
        const path = JSON.stringify(
          split
            ? "./art-" + key + "-" + name + ".mjs"
            : entries["art-" + key + "-" + name]
        )
        if (lazy) return "()=>import(" + path + ")"
        const local = key + "_" + name
        imports.push("import " + local + " from " + path)
        return name + ": " + local
      })
      groups.push(
        key + (lazy ? ":[" : ":{") + members.join(",") + (lazy ? "]" : "}")
      )
    }
    if (lazy) {
      return `
        import * as React from "react"
        import {options} from "../../lib/catalog"
        const loaders = {${groups.join(",")}}
        const defaults = ${JSON.stringify(defaults)}
        const layers = {}
        for (const [key, choices] of Object.entries(loaders)) {
          layers[key] = {}
          choices.forEach((load,index) => {
            layers[key][options[key][index]] = React.lazy(load)
          })
        }
        export default layers
        export async function preloadAvatar(config = {}) {
          const pending = []
          for (const [key, choices] of Object.entries(loaders)) {
            if (key === "graphicType" && config.clotheType !== "GraphicShirt") continue
            if (key === "facialHairType" && config.topType === "Hijab") continue
            if (key === "accessoriesType" && config.topType === "Eyepatch") continue
            const index = options[key].indexOf(config[key])
            pending.push(choices[index < 0 ? options[key].indexOf(defaults[key]) : index]())
          }
          await Promise.all(pending)
        }
      `
    }
    return imports.join("\n") + "\nexport default {" + groups.join(",") + "}"
  }
  return { selectors, modules, registry, entries }
}
