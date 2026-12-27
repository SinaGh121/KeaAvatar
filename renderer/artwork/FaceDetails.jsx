// KeaAvatar contributors, MIT
import * as React from "react"
import { Settings } from "kea-prefix"

export default function FaceDetails({ children }) {
  const {
    data: { frecklesType },
  } = React.useContext(Settings)
  return (
    <>
      {children}
      {frecklesType === "Light" && (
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
        </g>
      )}
    </>
  )
}
