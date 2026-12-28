import { parseAvatarResponse } from "./ai"
import { generateAvatar } from "./catalog"
import { renderAvatar, notice } from "./render"

export { initial, readAvatar, type Part, type Avatar } from "./config"
import type { Avatar } from "./config"

// Accept links copied from this editor on local and preview deployments.
export function parseEditorInput(input: string) {
  const value = input.trim()
  const origin = location.origin
  return parseAvatarResponse(
    value.startsWith(origin + "/") ? value.slice(origin.length) : value
  )
}

export function randomAvatar(style: string) {
  return generateAvatar(undefined, { avatarStyle: style })
}

export function source(avatar: Avatar) {
  return (
    "data:image/svg+xml;charset=utf-8," +
    encodeURIComponent(renderAvatar(avatar))
  )
}

export async function download(src: string, format: "svg" | "png") {
  const a = document.createElement("a")
  a.download = "keaavatar." + format
  a.href = src + encodeURIComponent("<!--" + notice + "-->")
  if (format === "png") {
    const image = new Image()
    image.src = src
    await image.decode()
    const canvas = document.createElement("canvas")
    canvas.width = 1056
    canvas.height = 1120
    const ctx = canvas.getContext("2d")
    if (!ctx) throw new Error("Canvas unavailable")
    ctx.drawImage(image, 0, 0, canvas.width, canvas.height)
    a.href = canvas.toDataURL()
  }
  a.click()
}
