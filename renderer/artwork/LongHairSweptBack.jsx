// KeaAvatar contributors, MIT
import * as React from "react"
import { Hair } from "./Hair"
export default function LongHairSweptBack({ children }) {
  return (
    <Hair
      shape={
        <>
          <path d="M75 100C58 82 72 51 90 43Q104 28 118 30Q127 23 140 27C161 26 167 39 176 42Q198 55 193 80Q201 91 188 104L183 100Q184 46 132 46Q80 46 81 102Z" />
          <path d="M76 70Q60 85 65 110C57 124 63 134 54 145Q51 158 61 167Q46 178 61 190Q65 197 55 194Q61 205 72 198Q75 211 87 202Q98 205 105 190L105 179Q80 163 76 136Q64 133 66 109Q68 100 77 98Z" />
          <path d="M189 71Q204 85 199 110C207 124 201 134 210 145Q213 158 203 167Q218 178 203 190Q199 197 209 194Q203 205 192 198Q189 211 177 202Q166 205 159 190L159 179Q184 163 188 136Q200 133 198 109Q196 100 187 98Z" />
          <path
            fill="none"
            stroke="#FFF"
            strokeOpacity=".15"
            strokeWidth="2.5"
            strokeLinecap="round"
            d="M75 87Q75 70 88 60M189 86Q188 68 178 61M64 150Q58 157 66 164M200 150Q206 157 198 164"
          />
        </>
      }
    >
      {children}
    </Hair>
  )
}
