import * as React from "react"
import { options, colors } from "../../lib/catalog"

// Shared by the synchronous and lazy ESM entry points.
let id = 0
export const nextId = () => "kea-client-" + ++id
export const AvatarProvider = React.createContext(null)
export const Settings = React.createContext({})
export const Prefix = React.createContext("")

// Register only the options actually mounted, just like the original selector.
export default function Selector({
  option,
  defaultOption,
  children,
  fallbackArtwork,
}) {
  const key = option.key
  const fallback =
    typeof defaultOption === "string"
      ? defaultOption
      : defaultOption.optionValue
  const choices = React.Children.toArray(children)
  const values = choices.map((child) => child.type.optionValue).join(",")
  const value = useSelection(key, fallback, values)
  const find = (name) =>
    choices.find((child) => child.type.optionValue === name)
  // Some catalog colors (e.g. SilverGray facial hair) use the underlying
  // artwork without a color overlay in Avataaars 2.0.0.
  return (
    find(value) ??
    (options[key]?.includes(value) ? fallbackArtwork : find(fallback)) ??
    null
  )
}

function useSelection(key, fallback, values) {
  const { data, store } = React.useContext(Settings)
  const [, refresh] = React.useReducer((n) => n + 1, 0)
  React.useEffect(() => {
    if (!store) return
    if (!values) {
      // The clothing selector already owns registration for the skin mask.
      store.addStateChangeListener(refresh)
      refresh()
      return () => store.removeStateChangeListener(refresh)
    }
    store.optionEnter(key)
    store.setOptions(key, values.split(","))
    store.setDefaultValue(key, fallback)
    store.addStateChangeListener(refresh)
    refresh()
    return () => {
      store.removeStateChangeListener(refresh)
      store.optionExit(key)
    }
  }, [store, key, values, fallback])
  return data[key] || store?.getValue(key) || fallback
}

export function useSwatch(key, fallback) {
  const name = useSelection(key, fallback, options[key].join(","))
  return colors[key][options[key].includes(name) ? name : fallback]
}

// Only mount the selected artwork. Both entry points share this selector.
export function createLayer(key, fallback) {
  const names = options[key]
  const values = names.join(",")
  return function Layer(props) {
    const { layers, data } = React.useContext(Settings)
    const value = useSelection(key, fallback, values)
    const Component = layers[key][names.includes(value) ? value : fallback]
    if (key === "accessoriesType") {
      const color = data.frameColor
      const frame =
        color !== "Original" && options.frameColor.includes(color)
          ? colors.frameColor[color]
          : undefined
      return <Component {...props} frame={frame} />
    }
    return <Component {...props} />
  }
}

// Body-local coordinates, translated by (32, 36) in a portrait. End the
// skin inside the garment so antialiased shoulders paint over the backdrop.
// Keep the original skin contour at open necklines and exposed arms.
const neckHalfWidths = {
  Hoodie: 27,
  CollarSweater: 27,
  BlazerSweater: 27,
  Overall: 38,
  ShirtVNeck: 40,
  ShirtScoopNeck: 50,
}

export function CoveredSkin() {
  const type = useSelection("clotheType", "BlazerShirt")
  const half = Object.prototype.hasOwnProperty.call(neckHalfWidths, type)
    ? neckHalfWidths[type]
    : 34
  // Black cuts the hidden parts out of the body's white luminance mask.
  const outer = type === "Overall" ? 36 : -16
  const side = type === "Overall" ? 41 : -16
  const d = `M${outer} 161 H${100 - half} V167 l-6 10 V220 H${106 + half} V177 l-6 -10 V161 H${200 - outer} V173 L${200 - side} 183 V260 H${side} V183 L${outer} 173 Z`
  return <path fill="black" d={d} />
}
