import * as React from "react"
import Drawing from "avataaars/src/avatar"
import Detail from "avataaars/src/avatar/piece"
import { Settings, Prefix } from "./selector"
export { Option, OptionContext, allOptions } from "avataaars/src/options"
export { AvatarStyle } from "avataaars/src/avatar"

let id = 0
function useLegacyId() {
  const [value] = React.useState(() => "kea" + ++id)
  return value
}
const usePrefix = React.useId || useLegacyId
export const AvatarProvider = React.createContext(null)

function Portrait({ data, piece = false, legacy }) {
  const prefix = usePrefix()
  const context = React.useContext(AvatarProvider)
  const store = data.optionContext || context || legacy
  const Component = piece ? Detail : Drawing
  return (
    <Prefix.Provider value={prefix}>
      <Settings.Provider value={{ data, store }}>
        <Component {...data} pieceSize={data.pieceSize ?? "100"} />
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
