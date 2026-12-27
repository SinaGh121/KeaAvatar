// KeaAvatar contributors, MIT
import * as React from "react"
import { useSwatch } from "kea-prefix"
export default function Goatee() {
  const color = useSwatch("facialHairColor", "BrownDark")
  return (
    <path
      fill={color}
      fillRule="evenodd"
      d="M103 149Q108 138 132 140Q156 138 161 149L156 180C150 204 114 204 108 180ZM108 147Q132 141 156 147Q156 175 140 175V172H124V175Q108 175 108 147Z"
    />
  )
}
