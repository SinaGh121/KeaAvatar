// KeaAvatar contributors, MIT
import * as React from "react"
import { Garment } from "./Garment"
export default function OpenOvershirt() {
  return (
    <Garment neck="Q132 222 156 191">
      <path fill="#F6F5EE" d="M108 192Q132 220 156 192L162 280H102Z" />
      <path
        fill="#000"
        opacity=".16"
        d="M108 188L85 203L96 217L84 223L104 280L116 215ZM156 188L179 203L168 217L180 223L160 280L148 215Z"
      />
      <path stroke="#000" opacity=".22" strokeWidth="4" d="M169 238H199" />
      <circle cx="92" cy="248" r="3" fill="#FFF" />
    </Garment>
  )
}
