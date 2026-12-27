// KeaAvatar contributors, MIT
import * as React from "react"
import { useSwatch } from "kea-prefix"
export default function Stubble() {
  const color = useSwatch("facialHairColor", "BrownDark")
  return (
    <g fill={color} opacity=".42">
      <path
        fillRule="evenodd"
        d="M76 116Q79 141 98 144Q132 132 166 144Q185 141 188 116V136A56 56 0 0 1 76 136ZM101 151Q132 140 163 151Q158 171 132 171Q106 171 101 151Z"
      />
    </g>
  )
}
