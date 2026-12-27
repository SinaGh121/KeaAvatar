// KeaAvatar contributors, MIT
import * as React from "react"
import { Prefix, createLayer, useSwatch } from "kea-prefix"
const FacialHair = createLayer("facialHairType", "Blank")
export default function ShortHairLowFade({ children }) {
  const id = React.useContext(Prefix) + "-low-fade"
  const color = useSwatch("hairColor", "BrownDark")
  return (
    <g>
      <FacialHair />
      <linearGradient
        id={id}
        gradientUnits="userSpaceOnUse"
        x1="0"
        x2="0"
        y1="53"
        y2="99"
      >
        <stop stopColor={color} />
        <stop offset=".58" stopColor={color} stopOpacity=".5" />
        <stop offset="1" stopColor={color} stopOpacity="0" />
      </linearGradient>
      <path
        fill={"url(#" + id + ")"}
        d="M75 100V80Q75 51 98 43H166Q189 51 189 80V100H182Q181 79 174 76Q168 74 168 65L165 49H99L96 65Q96 74 90 76Q83 79 82 100Z"
      />
      <path
        fill={color}
        d="M77 62C80 32 102 23 132 23S184 32 187 62Q179 55 167 56Q132 60 97 56Q85 55 77 62Z"
      />
      {children}
    </g>
  )
}
