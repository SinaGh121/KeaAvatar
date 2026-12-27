// KeaAvatar contributors, MIT
import * as React from "react"
import { Settings } from "kea-prefix"

export default function FaceDetails({ children }) {
  const {
    data: { noseType, frecklesType },
  } = React.useContext(Settings)
  const nose =
    noseType === "Button"
      ? "M49 48Q56 43 63 48C63 56 49 56 49 48Z"
      : noseType === "Rounded"
        ? "M46 47C49 46 49 42 56 42S63 46 66 47C76 50 60 58 56 57C52 58 36 50 46 47Z"
        : noseType === "Angled"
          ? "M57 35Q58 45 64 51Q60 55 49 53Z"
          : null
  const dense = frecklesType === "Dense"
  return (
    <>
      {nose ? <path fillOpacity=".16" d={nose} /> : children}
      {(dense || frecklesType === "Light") && (
        <g
          stroke="#391A0A"
          strokeOpacity=".36"
          strokeLinecap="round"
          fill="none"
        >
          <path
            strokeWidth="3"
            d="M19 48h.1M27 44h.1M33 50h.1M79 49h.1M87 44h.1M94 49h.1"
          />
          {dense && (
            <path
              strokeWidth="2.4"
              d="M15 43h.1M24 53h.1M36 42h.1M41 47h.1M46 41h.1M66 41h.1M71 47h.1M77 42h.1M87 53h.1M97 43h.1"
            />
          )}
        </g>
      )}
    </>
  )
}
