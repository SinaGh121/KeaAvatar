import * as React from "react"
import { options } from "../../lib/catalog"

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

// Only mount the selected artwork. Both entry points share this selector.
export function createLayer(key, fallback) {
  const names = options[key]
  const values = names.join(",")
  return function Layer(props) {
    const { layers } = React.useContext(Settings)
    const value = useSelection(key, fallback, values)
    const Component = layers[key][names.includes(value) ? value : fallback]
    return <Component {...props} />
  }
}
