// KeaAvatar contributors, MIT
import * as React from "react"
import { createLayer, useSwatch } from "kea-prefix"
const FacialHair = createLayer("facialHairType", "Blank")
export default function ShortHairLowFade({ children }) {
  const color = useSwatch("hairColor", "BrownDark")
  return (
    <g>
      <FacialHair />
      <path
        fill={color}
        opacity=".5"
        d="M75 98V79Q75 58 86 48H98V60Q98 73 86 78L81 98ZM189 98V79Q189 58 178 48H166V60Q166 73 178 78L183 98Z"
      />
      <path
        fill={color}
        d="M76 69C76 36 100 23 132 23S188 36 188 69Q184 56 166 56H98Q80 56 76 69Z"
      />
      {children}
    </g>
  )
}
