// KeaAvatar contributors, MIT
import * as React from "react"
import { useSwatch } from "kea-prefix"
export function Garment({ children, neck }) {
  const color = useSwatch("clotheColor", "Gray01")
  return (
    <g fill={color}>
      <path
        d={
          "M32 280V271C32 230 63 201 104 199L108 191" +
          neck +
          "L160 199C201 201 232 230 232 271V280Z"
        }
      />
      {children}
    </g>
  )
}
