// KeaAvatar contributors, MIT
import * as React from "react"
import { Garment } from "./Garment"
export default function Polo() {
  return (
    <Garment neck="L132 218L156 191">
      <path
        fill="#000"
        opacity=".14"
        d="M124 216L132 218L140 216V249H124Z"
      />
      <path d="M108 187L94 195L88 221L108 212L132 218L156 212L176 221L170 195L156 187L132 218Z" />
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
