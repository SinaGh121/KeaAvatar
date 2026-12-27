// KeaAvatar contributors, MIT
import * as React from "react"
import { Garment } from "./Garment"
export default function VarsityJacket() {
  return (
    <Garment neck="Q132 222 156 191">
      <path
        fill="#F2F1ED"
        d="M72 207Q32 226 32 271V280H74Q82 247 72 207M192 207Q232 226 232 271V280H190Q182 247 192 207"
      />
      <path
        fill="#000"
        opacity=".24"
        d="M98 197L108 190Q132 223 156 190L166 197Q161 217 138 220V280H126V220Q103 217 98 197Z"
      />
      <path
        stroke="#FFF"
        fill="none"
        strokeWidth="3"
        d="M103 194C110 220 154 220 161 194"
      />
      <path
        fill="#FFF"
        d="M158 230H166V240L175 230H185L173 243L185 258H175L166 246V258H158Z"
      />
      {[229, 248, 267].map((y) => (
        <circle key={y} fill="#DDD" cx="132" cy={y} r="3" />
      ))}
    </Garment>
  )
}
