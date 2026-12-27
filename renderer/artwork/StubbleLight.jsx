// KeaAvatar contributors, MIT
import * as React from "react"
import { useSwatch } from "kea-prefix"
export default function StubbleLight() {
  const color = useSwatch("facialHairColor", "BrownDark")
  return (
    <g fill={color} opacity=".22">
      <path
        fillRule="evenodd"
        d="M76 124Q80 146 97 155C103 158 100 141 132 141C164 141 161 158 167 155Q184 146 188 124V136A56 56 0 0 1 76 136ZM105 158C104 149 113 147 132 147C151 147 160 149 159 158Q154 177 132 177Q110 177 105 158Z"
      />
    </g>
  )
}
