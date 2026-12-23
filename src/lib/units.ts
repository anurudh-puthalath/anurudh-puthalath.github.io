/** A width measured in the browser, in px at a font size in px, as font units. */
export function pxToUnits(widthPx: number, fontSizePx: number, upm: number): number {
  return Math.round((widthPx / fontSizePx) * upm);
}
