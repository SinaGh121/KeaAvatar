// KeaAvatar contributors, MIT
import * as React from "react"
import { useSwatch } from "kea-prefix"

export default function DenimJacket() {
  const color = useSwatch("clotheColor", "Gray01")
  const seam = ["#FFFFFF", "#E6E6E6", "#FFDEB5", "#FFFFB1"].includes(color)
    ? "#34475B"
    : "#FFF"
  return (
    <g fill={color}>
      <path d="M32 280V271Q32 209 95 199L108 191C108 222 156 222 156 191L169 199Q232 209 232 271V280Z" />
      <path fill="#FFF" d="M108 195Q132 233 156 195L141 280H123Z" />
      <path
        fill="#000"
        opacity=".14"
        d="M108 195Q132 233 156 195L154 205Q132 237 110 205Z"
      />
      {[false, true].map((flip) => (
        <g
          key={String(flip)}
          transform={flip ? "translate(264) scale(-1 1)" : undefined}
        >
          <path d="M108 190L93 196L80 224L98 219L116 235L122 222Z" />
          <path
            fill="#000"
            opacity=".18"
            d="M108 190L93 196L80 224L98 219L116 235L122 222Z"
          />
          <path fill="#FFF" opacity=".2" d="M108 190L98 215L80 224L93 196Z" />
          <path fill="#000" opacity=".16" d="M65 241H104V250L85 257L65 250Z" />
          <circle fill={seam} cx="85" cy="249" r="3" />
        </g>
      ))}
    </g>
  )
}
