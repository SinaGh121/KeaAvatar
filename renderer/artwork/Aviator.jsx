// KeaAvatar contributors, MIT
import * as React from "react"

export default function Aviator({ frame }) {
  return (
    <g stroke={frame ?? "#453D35"} strokeWidth="3" strokeLinejoin="round" fill="none">
      <path d="M66 103H79M185 103H198M111 96H153M126 107Q132 102 138 107" />
      <path
        fill="#283746"
        fillOpacity=".87"
        d="M97 96H113Q134 96 122 115C102 142 76 134 76 112Q76 96 97 96ZM167 96H151Q130 96 142 115C162 142 188 134 188 112Q188 96 167 96Z"
      />
      <path
        stroke="#FFF"
        opacity=".3"
        strokeLinecap="round"
        d="M84 109Q85 102 95 102M147 105Q148 102 159 102"
      />
    </g>
  )
}
