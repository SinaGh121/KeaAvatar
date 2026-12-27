// Independent oracle on the rendered upstream SVG. Keep everything except
// the solid placeholder immediately beneath its matching color overlay.
export function referenceSvg(svg) {
  return svg.replace(
    /(<mask id="([^"]+)" fill="white"><use xlink:href="#([^"]+)"><\/use><\/mask>)<use [^>]*fill="#[\da-fA-F]{6}"[^>]*xlink:href="#\3"><\/use>(?=<g id="(?:Color\/|Skin\/)[^"]*" mask="url\(#\2\)")/g,
    "$1"
  )
}
