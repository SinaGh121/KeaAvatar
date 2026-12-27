// KeaAvatar contributors, MIT
import * as React from "react"
import { Hair } from "./Hair"
export default function LongHairBoxBraids({ children }) {
  return (
    <Hair
      shape={
        <>
          {[0, 1].map((i) => (
            <g key={i} transform={i ? "translate(264) scale(-1 1)" : undefined}>
              {[0, 1, 2].map((j) => (
                <g
                  key={j}
                  transform={
                    "translate(" + (48 + j * 12) + " " + (85 - j * 8) + ")"
                  }
                >
                  <path
                    stroke="currentColor"
                    fill="none"
                    strokeWidth="12"
                    strokeLinecap="round"
                    strokeDasharray="3 9"
                    d={"M0 0v" + (115 + j * 19)}
                  />
                  <rect x="-5" width="10" y="0" height={115 + j * 19} rx="5" />
                  <rect
                    fill="#EDBB63"
                    x="-6"
                    width="12"
                    y={90 + j * 19}
                    height="8"
                    rx="2"
                  />
                </g>
              ))}
            </g>
          ))}
          <path d="M42 96Q43 30 104 26Q124 16 132 23Q152 15 163 26Q219 32 222 96L188 108L180 70Q155 68 132 46Q110 67 85 70L76 108Z" />
        </>
      }
    >
      {children}
    </Hair>
  )
}
