// KeaAvatar contributors, MIT
import * as React from "react"
import { createLayer, useSwatch } from "kea-prefix"
const FacialHair = createLayer("facialHairType", "Blank")

export function Hair({ children, shape }) {
  const color = useSwatch("hairColor", "BrownDark")
  return (
    <g>
      <FacialHair />
      <g fill={color} color={color}>
        {shape}
      </g>
      {children}
    </g>
  )
}
