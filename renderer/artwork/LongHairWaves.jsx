// KeaAvatar contributors, MIT
import * as React from "react"
import { Hair } from "./Hair"
export default function LongHairWaves({ children }) {
  return (
    <Hair
      shape={
        <>
          <path d="M78 104C69 56 111 79 150 45Q181 66 185 101L195 103Q202 129 187 137Q184 164 160 180C171 194 147 207 171 225Q196 240 208 219Q190 228 191 211Q226 221 221 188C216 163 240 158 218 123C203 101 227 91 199 58Q184 14 146 23C110 5 61 39 61 68C32 103 65 109 43 139C25 165 55 177 43 196Q35 221 67 214Q64 228 48 222C78 253 106 209 98 197Q93 190 104 181Q80 162 77 136Q61 128 68 104Z" />
        </>
      }
    >
      {children}
    </Hair>
  )
}
