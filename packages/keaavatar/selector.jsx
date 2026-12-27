import * as React from "react"

export const Settings = React.createContext({})
export const Prefix = React.createContext("")

// Register only the options actually mounted, just like the original selector.
export default function Selector({ option, defaultOption, children }) {
  const { data, store } = React.useContext(Settings)
  const key = option.key
  const fallback =
    typeof defaultOption === "string"
      ? defaultOption
      : defaultOption.optionValue
  const choices = React.Children.toArray(children)
  const values = choices.map((child) => child.type.optionValue).join(",")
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
  const value = data[key] || store?.getValue(key) || fallback
  return choices.find((child) => child.type.optionValue === value) ?? null
}
