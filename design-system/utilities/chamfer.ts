/** Closed path in CSS pixels. The diagonal's outer intercept stays at cut. */
export function chamferPath(width: number, height: number, cut: number, stroke: number) {
  const side = Math.min(width, height);
  if (side <= 0) return "";

  const inset = Math.min(side / 2, Math.max(0, stroke / 2));
  // An inset diagonal moves sqrt(2) times as far along each axis.
  const depth = Math.min(side - inset, Math.max(inset, cut + (Math.SQRT2 - 1) * inset));
  const right = width - inset;
  const bottom = height - inset;

  return `M${depth} ${inset} H${right} V${height - depth} L${width - depth} ${bottom} H${inset} V${depth} Z`;
}
