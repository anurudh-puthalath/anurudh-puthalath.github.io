import * as fontkit from "fontkit";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const FONT = require.resolve("@fontsource/hedvig-letters-serif/files/hedvig-letters-serif-latin-400-normal.woff2");

export interface Metrics {
  upm: number;
  lineAscent: number;
  lineDescent: number;
  ascender: number;
  capHeight: number;
  xHeight: number;
  descender: number;
}

let font: fontkit.Font | undefined;
function load(): fontkit.Font {
  // fontkit ships openSync only in its node build; its default type entry is the browser one.
  font ??= (fontkit as unknown as { openSync(path: string): fontkit.Font }).openSync(FONT);
  return font;
}

/** The display face's vertical metrics, read from the shipped woff2 so the guides can never drift from the font. */
export function readMetrics(): Metrics {
  const f = load();
  const os2 = f["OS/2"];
  const glyph = (c: string) => f.glyphForCodePoint(c.codePointAt(0)!).bbox;
  return {
    upm: f.unitsPerEm,
    lineAscent: f.hhea.ascent,
    lineDescent: Math.abs(f.hhea.descent),
    ascender: glyph("h").maxY,
    capHeight: os2.capHeight,
    xHeight: os2.xHeight,
    descender: glyph("p").minY,
  };
}

/** Guide positions in em, measured from the top of a line box with line-height: 1. */
export function guideOffsets(m: Metrics) {
  const baseline = (1 - (m.lineAscent + m.lineDescent) / m.upm) / 2 + m.lineAscent / m.upm;
  return {
    ascender: baseline - m.ascender / m.upm,
    capHeight: baseline - m.capHeight / m.upm,
    xHeight: baseline - m.xHeight / m.upm,
    baseline,
    descender: baseline - m.descender / m.upm,
  };
}

export { pxToUnits } from "./units";

/** Width of a line of text in em, letter-spacing included. */
export function advanceEm(text: string, trackingEm: number): number {
  const f = load();
  return f.layout(text).advanceWidth / f.unitsPerEm + [...text].length * trackingEm;
}
