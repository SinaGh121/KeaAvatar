// KeaAvatar contributors, MIT
import * as React from "react"
export default function ThinRectangle({ frame }) {
  return (
    <g stroke={frame ?? "#30343B"} strokeWidth="3" fill="none" strokeLinecap="round">
      <path d="M69 104H79M125 108Q132 104 139 108M185 104H195" />
      <g fill="#D6EAF2" fillOpacity=".15">
        <rect x="79" y="98" width="46" height="27" rx="7" />
        <rect x="139" y="98" width="46" height="27" rx="7" />
      </g>
    </g>
  )
}
