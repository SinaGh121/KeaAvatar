// KeaAvatar contributors, MIT
import * as React from "react"

export default function CatEye({ frame }) {
  return (
    <g fill={frame ?? "#382737"} fillRule="evenodd">
      <path d="M66 94Q87 93 125 102H139Q177 93 198 94L194 104L188 106Q182 134 159 131Q142 130 137 111Q132 108 127 111Q122 130 105 131Q82 134 76 106L70 104ZM83 101Q101 101 120 107Q119 127 102 125Q87 124 83 101ZM181 101Q163 101 144 107Q145 127 162 125Q177 124 181 101Z" />
    </g>
  )
}
