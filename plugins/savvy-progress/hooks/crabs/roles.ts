// From an agent's type to its look. A type Claude Code or
// an official plugin ships has a costume of its own (crew.ts); another is dressed by the
// role its name tells, and one that tells none from its name alone, the same every time.
import { ACCENTS, ANY_HATS, ANY_LEFT, ANY_RIGHT, CREW, MARKS, NEUTRAL_WORDS, ROLES, WEAK_WORDS, wear } from './crew'
import { painter } from './pixels'
import type { Member, Role } from './crew'
import type { Body, Fill } from './pixels'
import type { CapName } from './terminal'

export type Look = { key: string; color: string; glyph: string; cap: CapName }

const BY_TYPE: ReadonlyMap<string, Member> = new Map(CREW.map(m => [m.type, m]))
const BY_ROLE: ReadonlyMap<string, Role> = new Map(ROLES.map(r => [r.name, r]))

// FNV-1a, its high bits mixed down: the same name always gives the same crab.
const hash = (s: string): number => {
  let h = 0x811c9dc5
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 0x01000193) >>> 0
  h = Math.imul(h ^ (h >>> 15), 0x85ebca6b) >>> 0
  return (h ^ (h >>> 13)) >>> 0
}

const says = (word: string, stem: string): boolean => word === stem || (stem.length > 3 && word.startsWith(stem))

// The last telling word decides (`api-doc-writer` writes), weak words only when alone.
const roleFor = (type: string): Role | undefined => {
  const bare = type.replace(/^.*:/, '').replace(/([a-z])([A-Z])/g, '$1 $2')
  const words = bare.toLowerCase().split(/[^a-z0-9]+/).filter(w => w && !NEUTRAL_WORDS.includes(w)).reverse()
  for (const isWeakTurn of [false, true]) {
    for (const word of words) {
      if (!isWeakTurn && WEAK_WORDS.includes(word)) continue
      const role = ROLES.find(r => r.words.some(stem => says(word, stem)))
      if (role) return role
    }
  }
  return undefined
}

/** How an agent of this type looks. */
export const roleOf = (type: string): Look => {
  // The cave crew and savvy-flow's workers may come from a plugin: `savvy-flow:savvy-light`.
  const own = BY_TYPE.get(type) ?? (/:(cavecrew|savvy)-/.test(type) ? BY_TYPE.get(type.replace(/^.*:/, '')) : undefined)
  if (own) return { key: `own-${own.type}`, color: own.color, glyph: own.glyph, cap: own.cap }

  const h = hash(type)
  const color = ACCENTS[h % ACCENTS.length] ?? '#888780'
  const rest = Math.floor(h / ACCENTS.length)
  const role = roleFor(type)
  if (role?.name === type.toLowerCase()) return { key: `role-${role.name}-0`, color: role.color, glyph: role.glyph, cap: role.cap }
  if (role) return { key: `role-${role.name}-${rest % MARKS.length}`, color, glyph: role.glyph, cap: role.cap }

  const at = (n: number, list: readonly unknown[]) => Math.floor(rest / n) % list.length
  const iHat = at(1, ANY_HATS)
  const iRight = at(12, ANY_RIGHT)
  const iLeft = at(120, ANY_LEFT)
  const any = ANY_HATS[iHat]
  return { key: `any-${iHat}-${iRight}-${iLeft}`, color, glyph: any?.glyph ?? '●', cap: any?.cap ?? 'none' }
}

/** Draws the costume under a key; false when the key is not one of these. */
export const drawRole = (key: string, f: Fill, accent: string, body: Body): boolean => {
  const c = painter(f, accent, body)
  const own = key.startsWith('own-') ? BY_TYPE.get(key.slice(4)) : undefined
  if (own) {
    wear(own.outfit)(c)
    return true
  }
  const [, name = '', mark = ''] = /^role-([a-z]+)-(\d+)$/.exec(key) ?? []
  const role = BY_ROLE.get(name)
  if (role) {
    // A mark goes where nothing is worn in front already.
    const front = role.outfit.front ?? MARKS[Number(mark)] ?? undefined
    wear({ ...role.outfit, front })(c)
    return true
  }
  const any = /^any-(\d+)-(\d+)-(\d+)$/.exec(key)
  if (!any) return false
  wear({ hat: ANY_HATS[Number(any[1])]?.hat, right: ANY_RIGHT[Number(any[2])], left: ANY_LEFT[Number(any[3])] })(c)
  return true
}

// Motion of the pieces, by class; the upstream costumes keep their own, named per costume.
// Every period divides one second, as a running row is drawn again each second.
const MOTION: Readonly<Record<string, readonly [rule: string, frames: string]>> = {
  it: ['transform-origin:50% 100%;animation:r-sway .5s ease-in-out infinite', 'r-sway{50%{transform:rotate(12deg)}}'],
  flutter: ['transform-origin:20% 100%;animation:r-flutter .5s ease-in-out infinite', 'r-flutter{50%{transform:rotate(12deg)}}'],
  blink: ['animation:blink 1s steps(1) infinite', ''],
  glow: ['animation:r-glow 1s ease-in-out infinite', 'r-glow{50%{opacity:.55}}'],
  hop: ['animation:r-hop .5s ease-in-out infinite', 'r-hop{50%{transform:translateY(-2px)}}'],
  drip: ['animation:r-drip .5s ease-in infinite', 'r-drip{0%{transform:translateY(-1px)}100%{transform:translateY(2px);opacity:0}}'],
  sweep: ['animation:r-sweep 1s ease-in-out infinite', 'r-sweep{50%{transform:translateX(10px)}}'],
  radar: ['transform-origin:50% 50%;animation:r-radar 1s linear infinite', 'r-radar{50%{transform:scaleX(.3)}}'],
  spin: ['transform-origin:50% 50%;animation:r-spin 1s steps(8) infinite', 'r-spin{100%{transform:rotate(360deg)}}'],
  flick: ['transform-origin:50% 100%;animation:r-flick .25s steps(1) infinite', 'r-flick{50%{transform:scaleY(.8) translateX(.5px)}}'],
  swing: ['transform-origin:50% 0;animation:r-swing 1s ease-in-out infinite', 'r-swing{25%{transform:rotate(14deg)}75%{transform:rotate(-14deg)}}'],
  wave: ['transform-origin:0 50%;animation:r-wave .5s steps(2) infinite', 'r-wave{50%{transform:skewY(-10deg) scaleX(.85)}}'],
  steam: ['animation:r-steam 1s ease-out infinite', 'r-steam{0%{opacity:0}40%{opacity:1}100%{transform:translateY(-2px);opacity:0}}'],
  tapa: ['animation:r-tapa .25s steps(1) infinite', 'r-tapa{50%{transform:translateY(-1px)}}'],
  tapb: ['animation:r-tapb .25s steps(1) infinite -.125s', 'r-tapb{50%{transform:translateY(-1px)}}'],
}

/** The motion of the pieces a drawing has. */
export const roleCss = (body: string): string =>
  Object.entries(MOTION)
    .filter(([cls]) => body.includes(`<g class="${cls}">`))
    .map(([cls, [rule, frames]]) => `.c-role.run .${cls}{${rule}}${frames && `@keyframes ${frames}`}`)
    .join('')
