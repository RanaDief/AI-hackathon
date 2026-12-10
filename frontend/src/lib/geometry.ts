/** SVG path for slice `index` of a circle cut into `count` equal slices, starting at 12 o'clock. */
export function slicePath(cx: number, cy: number, r: number, index: number, count: number): string {
  if (count === 1) {
    return `M ${cx - r} ${cy} a ${r} ${r} 0 1 0 ${2 * r} 0 a ${r} ${r} 0 1 0 ${-2 * r} 0`
  }
  const angle = (i: number) => (i / count) * 2 * Math.PI - Math.PI / 2
  const point = (i: number) => `${cx + r * Math.cos(angle(i))} ${cy + r * Math.sin(angle(i))}`
  // Every slice spans at most half the circle, so the small-arc flag is always right.
  return `M ${cx} ${cy} L ${point(index)} A ${r} ${r} 0 0 1 ${point(index + 1)} Z`
}
