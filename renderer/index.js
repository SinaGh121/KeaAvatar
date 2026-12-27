import React from "react"
import { renderToStaticMarkup } from "react-dom/server"
import Avatar from "avataaars"

export function renderAvatar(options) {
  return renderToStaticMarkup(React.createElement(Avatar.default, options))
}
export { default as notice } from "../public/licenses/avataaars.txt"
