import React from "react"
import { renderToStaticMarkup } from "react-dom/server"
import Avatar from "avataaars/src/index"

export function renderAvatar(options) {
  return renderToStaticMarkup(React.createElement(Avatar, options))
}
export { default as notice } from "../public/licenses/avataaars.txt"
