// KeaAvatar contributors, MIT
import * as React from "react"

export default function Rimless({ frame }) {
  return (
    <g
      fill="#D6F1FF"
      fillOpacity=".23"
      stroke={frame ?? "#29343E"}
      strokeOpacity=".44"
      strokeWidth="2.25"
    >
      <rect x="78" y="98" width="47" height="29" rx="12" />
      <rect x="139" y="98" width="47" height="29" rx="12" />
      <path
        fill="none"
        strokeOpacity="1"
        strokeWidth="3.5"
        strokeLinecap="round"
        d="M68 105H80M184 105H196M123 109Q132 102 141 109"
      />
    </g>
  )
}
