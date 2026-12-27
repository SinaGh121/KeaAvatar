// KeaAvatar contributors, MIT
import * as React from "react"
import { Garment } from "./Garment"
export default function Polo() {
  return (
    <Garment neck="Q132 222 156 191">
      <path
        fill="#000"
        opacity=".14"
        d="M108 191Q132 221 156 191L140 214V249H124V214Z"
      />
      <path d="M108 187L94 195L88 221L108 212L132 219L156 212L176 221L170 195L156 187Q132 222 108 187Z" />
      <path
        fill="#000"
        opacity=".2"
        d="M108 187L94 195L88 221L108 212L132 219L156 212L176 221L170 195L156 187L132 218Z"
      />
      <circle fill="#FFF" cx="132" cy="228" r="3" />
      <circle fill="#FFF" cx="132" cy="240" r="3" />
    </Garment>
  )
}
