import * as React from "react"
import Drawing from "avataaars/src/avatar"
import Detail from "avataaars/src/avatar/piece"
import { Settings, Prefix } from "./selector"
import { options } from "../../lib/options.json"
export { Option, OptionContext, allOptions } from "avataaars/src/options"
export { AvatarStyle } from "avataaars/src/avatar"

const pieces = [
  "top",
  "clothe",
  "graphics",
  "accessories",
  "accesories",
  "facialHair",
  "eyes",
  "eyebrows",
  "mouth",
  "nose",
  "skin",
]

export function isAvatarOption(key, value) {
  if (key === "pieceType") return pieces.includes(value)
  return (
    Object.prototype.hasOwnProperty.call(options, key) &&
    options[key].includes(value)
  )
}

// React 17 cannot identify a position in the server tree. Use the same
// artwork key on first paint, then isolate even identical mounted siblings.
let id = 0
function useLegacyPrefix(data, store) {
  const [prefix, assign] = React.useReducer((_, next) => next, null)
  React.useEffect(() => {
    if (!data.idPrefix) assign("kea-client-" + ++id)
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
export const AvatarProvider = React.createContext(null)

function Portrait({ data, piece = false, legacy }) {
  const context = React.useContext(AvatarProvider)
  const store = data.optionContext || context || legacy
  const generated = usePrefix(data, store)
  const prefix = data.idPrefix
    ? "kea-id-" +
      data.idPrefix.replace(
        /[^a-zA-Z0-9-]/g,
        (c) => "_" + c.charCodeAt(0).toString(16) + "_"
      )
    : generated
  const Component = piece ? Detail : Drawing
  const svgProps = {}
  for (const key of [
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
  return (
    <Prefix.Provider value={prefix}>
      <Settings.Provider value={{ data, store }}>
        <Component
          {...data}
          svgProps={svgProps}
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
