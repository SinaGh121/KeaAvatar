// KeaAvatar contributors, MIT
import * as React from "react"
import { Hair } from "./Hair"
export default function ShortHairCornrows({ children }) {
  return (
    <Hair
      shape={
        <>
          <path
            opacity=".5"
            d="M76 99C68 12 196 12 188 99H183Q179 72 170 65Q132 54 94 65Q85 72 81 99Z"
          />
          <g
            fill="none"
            stroke="currentColor"
            strokeLinecap="round"
            strokeWidth="10"
          >
            <path d="M132 34V54M121 35Q115 40 114 55M108 38Q96 44 96 59M143 35Q149 40 150 55M156 38Q168 44 168 59M96 45Q77 58 79 80M168 45Q187 58 185 80" />
          </g>
        </>
      }
    >
      {children}
    </Hair>
  )
}
