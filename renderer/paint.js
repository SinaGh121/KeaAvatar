// Avataaars 2.0.0 paints a placeholder and then the same silhouette through
// a mask. At fractional coverage the placeholder leaks through both edges.
// Only skip the placeholder when the mask and paint use the very same path.
const layers =
  /(<mask [^>]+>\s*<use [^>]+\/>\s*<\/mask>)\s*(<use\s+[^>]+\/>)\s*(<(?:Skin|Colors|HairColor|HatColor|g)\s+[^>]+>)/g

export function singlePaint(path, source, onPaint) {
  if (path === "avatar/top/facialHair/Colors.tsx") {
    return source.replace(
      "<Selector option={FacialHairColor}",
      "<Selector fallbackArtwork={this.props.fallbackArtwork} option={FacialHairColor}"
    )
  }
  return source.replace(layers, (original, mask, base, paint) => {
    const id = mask.match(/id=\{(mask\d+)\}/)?.[1]
    const href = mask.match(/xlinkHref=\{'#' \+ path\d+\}/)?.[0]
    if (
      !id ||
      !href ||
      !base.includes(href) ||
      !/fill=['"]#[\da-fA-F]{6}['"]/.test(base)
    )
      return original
    const palette =
      paint.includes("Color/Palette/") && paint.match(/mask\d+/)?.[0] === id
    if (!paint.includes("maskID={" + id + "}") && !palette) return original
    // SilverGray has no beard overlay in the original library. Preserve
    // each beard's own base shade only when no overlay was selected.
    if (path.startsWith("avatar/top/facialHair/"))
      paint = paint.replace("/>", " fallbackArtwork={" + base + "} />")
    onPaint()
    return mask + "\n" + paint
  })
}
