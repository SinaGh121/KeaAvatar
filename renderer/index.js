import React from "react"
import { renderToStaticMarkup } from "react-dom/server"
import Avatar from "../packages/keaavatar/dist/index.mjs"

export function renderAvatar(options) {
  return renderToStaticMarkup(
    React.createElement(Avatar, { ...options, idPrefix: "image" })
  )
}
export { default as notice } from "../public/licenses/avataaars.txt"
