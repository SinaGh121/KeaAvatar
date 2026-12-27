// KeaAvatar contributors, MIT
import * as React from "react"
import { useSwatch } from "kea-prefix"
export default function StubbleHeavy() {
  const color = useSwatch("facialHairColor", "BrownDark")
  return (
    <g fill={color} opacity=".62">
      <path
        fillRule="evenodd"
        d="M76 110Q82 134 99 141Q132 138 165 141Q182 134 188 110V136A56 56 0 0 1 76 136ZM105 151Q132 141 159 151Q153 169 132 169Q111 169 105 151Z"
      />
    </g>
  )
}
