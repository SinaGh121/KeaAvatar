// KeaAvatar contributors, MIT
import * as React from "react"
import { Hair } from "./Hair"
export default function ShortHairBuzzCut({ children }) {
  return (
    <Hair
      shape={
        <>
          <path
            opacity=".86"
            d="M76 99V90C76 56 99 32 132 32S188 56 188 90V99H185Q184 73 171 62Q132 55 93 62Q80 73 79 99Z"
          />
        </>
      }
    >
      {children}
    </Hair>
  )
}
