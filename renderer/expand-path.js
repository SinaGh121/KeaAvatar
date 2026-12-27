// B, D and F are not SVG commands. They mark 1, 2 or 3 whole digits.
// The leading 1 in the base-36 payload preserves zeros on either side.
export function expandPath(path) {
  return path.replace(/([BDF])([0-9a-z]+)/g, (_, tag, value) => {
    const digits = parseInt(value, 36).toString().slice(1)
    const point = "BDF".indexOf(tag) + 1
    return digits.slice(0, point) + "." + digits.slice(point)
  })
}
