// KeaAvatar contributors, MIT
import * as React from "react"
import { Hair } from "./Hair"
export default function ShortHairTaperCurls({ children }) {
  return (
    <Hair
      shape={
        <>
          <path d="M76 99V71Q65 67 71 55Q64 41 79 37Q78 23 95 25Q102 12 115 19Q126 7 138 17Q152 9 161 22Q178 17 182 34Q198 37 192 53Q201 66 188 72V99H183L177 73Q168 75 165 64Q152 72 146 62Q131 71 123 61Q113 71 101 63Q97 73 87 73L81 99Z" />
        </>
      }
    >
      {children}
    </Hair>
  )
}
