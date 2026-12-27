// KeaAvatar contributors, MIT
import * as React from "react"
import { Hair } from "./Hair"
export default function LongHairHighPonytail({ children }) {
  return (
    <Hair
      shape={
        <>
          <path d="M111 37C114 0 170 0 186 28C213 71 198 127 226 137Q215 162 185 157L177 151L185 134Q201 130 198 105L181 89L157 46Z" />
          <path fill="#000" opacity=".18" d="M120 32Q159 2 177 43L160 52Z" />
          <path d="M75 99C66 51 92 25 132 25S198 51 189 99H184Q177 79 175 66Q148 66 132 49Q114 67 89 66Q87 83 80 99Z" />
        </>
      }
    >
      {children}
    </Hair>
  )
}
