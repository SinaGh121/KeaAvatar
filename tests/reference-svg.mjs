// Correct the rendered upstream SVG independently of the TSX transforms.
export function referenceSvg(svg) {
  let lastFilter
  svg = svg.replace(
    /<filter [^>]*id="([^"]+)"[^>]*>|filter="url\(#react-path-[^)]+\)"/g,
    (match, id) => {
      if (id) {
        lastFilter = id
        return match
      }
      return 'filter="url(#' + lastFilter + ')"'
    }
  )
  return svg.replace(
    /(<mask id="([^"]+)" fill="white"><use xlink:href="#([^"]+)"><\/use><\/mask>)<use [^>]*fill="#[\da-fA-F]{6}"[^>]*xlink:href="#\3"><\/use>(?=<g id="(?:Color\/|Skin\/)[^"]*" mask="url\(#\2\)")/g,
    "$1"
  )
}
