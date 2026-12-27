import * as React from "react"
import layers from "kea-art"
import Drawing from "avataaars/src/avatar"
import Detail from "avataaars/src/avatar/piece"
import { AvatarProvider, Settings, Prefix, nextId } from "./selector"
import {
  options,
  pieceTypes as pieces,
  isAvatarOption,
} from "../../lib/catalog"
export { Option, OptionContext, allOptions } from "avataaars/src/options"
export * from "../../lib/catalog"

// Bundlers can inline NODE_ENV even in browsers without a process global.
let development = false
try {
  development = process.env.NODE_ENV === "development"
} catch {
  // Native browser modules have no Node environment.
}
const warned = new Set()
function checkOptions(data, piece) {
  for (const key of Object.keys(data)) {
    if (
      key === "pieceType"
        ? !piece
        : !Object.prototype.hasOwnProperty.call(options, key)
    )
      continue
    if (data[key] == null || isAvatarOption(key, data[key]) || warned.has(key))
      continue
    warned.add(key)
    console.warn("[KeaAvatar] Invalid " + key + ". Using the default artwork.")
  }
}

// React 17 cannot identify a position in the server tree. Use the same
// artwork key on first paint, then isolate even identical mounted siblings.
function useLegacyPrefix(data, store) {
  const [prefix, assign] = React.useReducer((_, next) => next, null)
  React.useEffect(() => {
    if (!data.idPrefix) assign(nextId())
  }, [data.idPrefix])
  if (prefix) return prefix
  return (
    "kea-ssr-" +
    Object.entries(options)
      .map(
        ([key, values]) => values.indexOf(data[key] || store?.getValue(key)) + 1
      )
      .join("-")
  )
}
const usePrefix = React.useId || useLegacyPrefix
export { AvatarProvider }

function Portrait({ data, piece = false, legacy }) {
  const context = React.useContext(AvatarProvider)
  const store = data.optionContext || context || legacy
  const generated = usePrefix(data, store)
  const prefix = data.idPrefix
    ? "kea-id-" +
      String(data.idPrefix).replace(
        /[^a-zA-Z0-9-]/g,
        (c) => "_" + c.charCodeAt(0).toString(16) + "_"
      )
    : generated
  const Component = piece ? Detail : Drawing
  if (development) checkOptions(data, piece)
  const { title, description, decorative } = data
  const hidden =
    decorative || data["aria-hidden"] === true || data["aria-hidden"] === "true"
  const svgProps = {}
  const size = data.size ?? (piece ? data.pieceSize : undefined)
  if (size != null) {
    const length =
      data.size == null && /^\d+(?:\.\d+)?$/.test(size) ? size + "px" : size
    svgProps.width = svgProps.height = length
  }
  for (const key of Object.keys(data)) {
    if (/^data-[a-zA-Z0-9_.-]+$/.test(key)) svgProps[key] = data[key]
  }
  for (const key of [
    "id",
    "preserveAspectRatio",
    "opacity",
    "width",
    "height",
    "className",
    "viewBox",
    "role",
    "aria-label",
    "aria-labelledby",
    "aria-describedby",
    "aria-hidden",
    "focusable",
  ]) {
    if (data[key] != null) svgProps[key] = data[key]
  }
  if (decorative) {
    svgProps["aria-hidden"] = true
    svgProps.focusable = false
    for (const key of [
      "role",
      "aria-label",
      "aria-labelledby",
      "aria-describedby",
    ])
      delete svgProps[key]
  } else if (!hidden) {
    svgProps.role ??= "img"
    if (!svgProps["aria-labelledby"] && !svgProps["aria-label"]) {
      if (title) svgProps["aria-labelledby"] = prefix + "-title"
      else svgProps["aria-label"] = piece ? "Avatar detail" : "Avatar"
    }
    if (description) svgProps["aria-describedby"] ??= prefix + "-desc"
  }
  const metadata = !hidden && (
    <>
      {title && <title id={prefix + "-title"}>{String(title)}</title>}
      {description && <desc id={prefix + "-desc"}>{String(description)}</desc>}
    </>
  )
  return (
    <Prefix.Provider value={prefix}>
      <Settings.Provider value={{ data, store, layers }}>
        <Component
          {...data}
          svgProps={svgProps}
          svgMetadata={metadata}
          pieceSize={data.pieceSize ?? "100"}
          pieceType={pieces.includes(data.pieceType) ? data.pieceType : "top"}
        />
      </Settings.Provider>
    </Prefix.Provider>
  )
}

export default function AvatarComponent(props) {
  return <Portrait data={props} />
}
export function Piece(props) {
  return <Portrait data={props} piece />
}

// Preserve the low-level context API on React versions that still support it.
export class Avatar extends React.Component {
  render() {
    return <Portrait data={this.props} legacy={this.context?.optionContext} />
  }
}
if (parseInt(React.version) < 19)
  Avatar.contextTypes = { optionContext: () => null }
