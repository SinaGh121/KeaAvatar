// KeaAvatar contributors, MIT
import * as React from "react"
import { Hair } from "./Hair"
export default function LongHairDoubleBuns({ children }) {
  return (
    <Hair
      shape={
        <>
          <circle cx="78" cy="44" r="31" />
          <circle cx="186" cy="44" r="31" />
          <path
            opacity=".14"
            fill="#000"
            d="M63 71Q69 33 107 34L91 66L73 75ZM201 71Q195 33 157 34L173 66L191 75Z"
          />
          <path d="M75 99C66 51 92 25 132 25S198 51 189 99H184Q177 79 175 66Q148 66 132 49Q114 67 89 66Q87 83 80 99Z" />
        </>
      }
    >
      {children}
    </Hair>
  )
}
