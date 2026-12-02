// The shared look of every costume.
//
// The style they all follow: the 30x28 grid and the plain clay body stay as they are;
// light falls from the top left, so each material is a ramp of highlight, base,
// shade and deep; a hat says the family, the hands say the job, and the accent colour
// (the same one the panel row uses) is always somewhere on the costume.

export type Fill = (x: number, y: number, w: number, h: number, c: string, cls?: string) => void
export type Body = (f: Fill, armFront?: number, armCls?: string) => void
export type Ramp = readonly [hi: string, base: string, shade: string, deep: string]
export type ArtOptions = { ramp?: Ramp; cls?: string; map?: Readonly<Record<string, string>> }

export const GRID_W = 30
export const GRID_H = 28
export const CLAY = '#D97757'
export const INK = '#1F1E1D'

const channel = (hex: string, i: number): number => parseInt(hex.slice(1 + i * 2, 3 + i * 2), 16)

/** Mixes `k` (0..1) of colour `b` into colour `a`; both `#rrggbb`. */
export const mix = (a: string, b: string, k: number): string =>
  '#' +
  [0, 1, 2]
    .map(i => Math.round(channel(a, i) * (1 - k) + channel(b, i) * k))
    .map(v => Math.max(0, Math.min(255, v)).toString(16).padStart(2, '0'))
    .join('')

export const rampOf = (c: string): Ramp => [mix(c, '#ffffff', 0.4), c, mix(c, '#000000', 0.24), mix(c, '#000000', 0.45)]

export const NAVY: Ramp = ['#7C9AD4', '#4767A6', '#34508A', '#283F70']
export const LEATHER: Ramp = ['#C08A57', '#95633A', '#714727', '#57351C']
export const INDIGO: Ramp = ['#9AA5EA', '#6A77CE', '#515CA8', '#3D4684']
export const SILVER: Ramp = ['#E6E9EE', '#C3C9D2', '#9AA2AE', '#757D89']
export const VIOLET: Ramp = ['#C4AEF4', '#9277DA', '#7058B4', '#54408E']
export const TAN: Ramp = ['#E0C794', '#BD9C62', '#937544', '#70582F']
export const OLIVE: Ramp = ['#BDC687', '#929D57', '#6F793E', '#555E2E']
export const HAIR: Ramp = ['#94694A', '#744C32', '#583722', '#432818']
export const STEEL: Ramp = ['#D7DCE3', '#A9B0BB', '#7C8490', '#585F6A']
export const SLATE: Ramp = ['#7C828F', '#555A66', '#42464F', '#353941']
export const GOLD: Ramp = ['#FBE39A', '#EEBF4A', '#C48E2B', '#946A1E']
export const RED: Ramp = ['#F29089', '#DB4F55', '#A9363F', '#7F2730']
export const GREEN: Ramp = ['#93DDAA', '#43AC70', '#2E7E53', '#215E3D']
export const BLUE: Ramp = ['#93CAF6', '#4499DE', '#2E6EA9', '#225384']
export const TEAL: Ramp = ['#A9EDEF', '#47BBC6', '#2D8592', '#21646F']
export const WHITE: Ramp = ['#FFFFFF', '#EDECE7', '#C9C7BE', '#9C9A90']
export const STRAW: Ramp = ['#F7E0A0', '#E2BF69', '#BA9342', '#8F6E2D']
export const PINK: Ramp = ['#F7B7CF', '#E47FA6', '#B3557B', '#873D5B']
export const ORANGE: Ramp = ['#FFC888', '#EE9445', '#BA6A26', '#8C4D18']
export const FUR: Ramp = ['#938CA0', '#665F72', '#4E4859', '#3E3948']

// One letter per pixel colour, the same in every drawing. Digits 0-3 are the drawing's
// own ramp, and T t d D the accent's, both from highlight to deep.
const PALETTE: Readonly<Record<string, string>> = {
  I: INK, l: CLAY, L: '#B8664A', H: '#EDA084',
  S: STEEL[0], s: STEEL[1], z: STEEL[2], Z: STEEL[3],
  j: SLATE[0], k: SLATE[1], K: SLATE[2],
  G: GOLD[0], g: GOLD[1], y: GOLD[2], Y: GOLD[3],
  O: '#C9986A', o: '#9D6C42', q: '#774B2B',
  P: '#F4E9CD', p: '#E2CFA2', i: '#B59E6A',
  w: '#F6F5F0', v: '#CFCDC5', Q: '#A3A198',
  R: RED[0], r: RED[1], x: RED[2],
  E: GREEN[0], e: GREEN[1], f: GREEN[2],
  B: BLUE[0], b: BLUE[1], n: BLUE[2], N: BLUE[3],
  V: VIOLET[0], u: VIOLET[1], U: VIOLET[2],
  C: TEAL[0], c: TEAL[1], m: TEAL[2],
  A: ORANGE[0], a: ORANGE[1], X: ORANGE[2],
  F: PINK[0], M: PINK[1], W: PINK[2],
}

export type Box = { x: number; y: number; w: number; h: number; c: string }

// One layer of opaque boxes as one path to a colour, its pixels gathered into the fewest
// rectangles a top-to-bottom sweep finds.
const layer = (boxes: readonly Box[]): string => {
  const at = new Map<number, string>()
  for (const b of boxes) for (let y = b.y; y < b.y + b.h; y++) for (let x = b.x; x < b.x + b.w; x++) at.set(y * 64 + x, b.c)
  const paths = new Map<string, string>()
  for (const [pixel, c] of [...at].sort(([p], [q]) => p - q)) {
    if (at.get(pixel) !== c) continue
    let w = 1
    while (at.get(pixel + w) === c && (pixel + w) % 64) w++
    const isRow = (y: number): boolean => Array.from({ length: w }, (_, i) => at.get(pixel + y * 64 + i)).every(v => v === c)
    let h = 1
    while (isRow(h)) h++
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) at.delete(pixel + y * 64 + x)
    paths.set(c, `${paths.get(c) ?? ''}M${pixel % 64} ${Math.floor(pixel / 64)}h${w}v${h}h-${w}z`)
  }
  return [...paths].map(([c, d]) => `<path fill="${c}" d="${d}"/>`).join('')
}

/** Boxes as drawn one over another, in markup; a see-through one keeps its place. */
export const pack = (boxes: readonly Box[]): string => {
  let out = ''
  let opaque: Box[] = []
  for (const b of boxes) {
    if (b.c.startsWith('#')) {
      opaque.push(b)
      continue
    }
    out += `${layer(opaque)}<rect x="${b.x}" y="${b.y}" width="${b.w}" height="${b.h}" fill="${b.c}"/>`
    opaque = []
  }
  return out + layer(opaque)
}

/** Tests set `rowLengths` so a drawing with ragged rows fails there, never on screen. */
export const strict = { rowLengths: false }

export type Paint = {
  /** Draws the crab itself; the right claw is raised by a negative `armFront`. */
  body: (armFront?: number, armCls?: string) => void
  /** Draws rows of palette letters at x, y; `.` and unknown letters are empty. */
  art: (x: number, y: number, rows: readonly string[], options?: ArtOptions) => void
  /** Draws rows centred on the body's middle, each row by itself; for hats. */
  mid: (y: number, rows: readonly string[], options?: ArtOptions) => void
  /** Draws one box in a palette letter's colour or a literal one. */
  box: (x: number, y: number, w: number, h: number, c: string, cls?: string) => void
  accent: Ramp
}

export const painter = (f: Fill, accent: string, body: Body): Paint => {
  const ramp = rampOf(accent)
  const own: Readonly<Record<string, string>> = { T: ramp[0], t: ramp[1], d: ramp[2], D: ramp[3] }
  const color = (ch: string, o?: ArtOptions): string | undefined =>
    o?.map?.[ch] ?? (ch >= '0' && ch <= '3' ? (o?.ramp ?? ramp)[Number(ch)] : own[ch] ?? PALETTE[ch])
  const art: Paint['art'] = (x, y, rows, o) => {
    if (strict.rowLengths && rows.some(r => r.length !== rows[0]?.length)) {
      throw new Error(`ragged rows at ${x},${y}: ${rows.map(r => r.length).join(' ')} in ${rows.join('|')}`)
    }
    rows.forEach((row, dy) => {
      // Runs of one letter become one rectangle: a smaller drawing, the same picture.
      for (let i = 0; i < row.length; ) {
        const ch = row.charAt(i)
        let n = 1
        while (i + n < row.length && row.charAt(i + n) === ch) n++
        const c = ch === '.' ? undefined : color(ch, o)
        if (c) f(x + i, y + dy, n, 1, c, o?.cls)
        i += n
      }
    })
  }
  return {
    accent: ramp,
    body: (armFront, armCls) => body(f, armFront, armCls),
    box: (x, y, w, h, c, cls) => f(x, y, w, h, c.length === 1 ? color(c) ?? c : c, cls),
    art,
    mid: (y, rows, o) =>
      rows.forEach((row, dy) => {
        if (strict.rowLengths && row.length % 2) throw new Error(`odd row ${row.length} at y ${y + dy}: ${row}`)
        art(15 - Math.floor(row.length / 2), y + dy, [row], o)
      }),
  }
}
