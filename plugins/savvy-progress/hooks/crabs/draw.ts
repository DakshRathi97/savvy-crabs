// A crab as SVG markup, from an agent's type: which costume, how big, walking or not.
import { pack } from './pixels'
import { drawRole, roleCss, roleOf } from './roles'
import { TIER_COLOR, crabBody } from './tiers'
import type { Box, Fill } from './pixels'
import type { CapName } from './terminal'

/** The drawing grid is 30 units wide, props included. */
export const CRAB_BOX = 30
// A pixel of the drawing is three of a 2x display's, so the art stays crisp.
export const CRAB_SCALE = 1.5
export const SMALL_SCALE = 1.1

// Every type has a look of its own (roles.ts), savvy-flow's tiers included.
export const costumeOf = (type: string): string => roleOf(type).key
export const accentOf = (type: string): string => roleOf(type).color
export const glyphOf = (type: string): string => roleOf(type).glyph
export const capOf = (type: string): CapName => roleOf(type).cap
/** The costume of a tier, for a task that is planned and has no agent yet. */
export const tierCostume = (tier: string): string => (tier in TIER_COLOR && tier !== 'other' ? costumeOf(`savvy-${tier}`) : 'plain')

// Pure CSS, run by the compositor: no redraws. Periods divide one second, so the
// once-a-second redraw of a running row restarts them in phase. Every crab walks;
// each costume adds its prop's own motion on top.
const WALK_CSS = `.run .la{animation:st .5s steps(1) infinite}.run .lb{animation:st .5s steps(1) infinite -.25s}
.run .bd{animation:bob .5s steps(1) infinite -.125s}
.run g{transform-box:fill-box}
@keyframes st{50%{transform:translateY(-1px)}}@keyframes bob{50%{transform:translateY(1px)}}@keyframes blink{50%{opacity:.15}}
`

/** The motion a drawing needs, and none of the rest: a row at work is drawn every second. */
export const motion = (body: string): string =>
  body.includes(' run">')
    ? `<style>${WALK_CSS}${roleCss(body)}@media (prefers-reduced-motion: reduce){.run,.run g{animation:none!important}}</style>`
    : ''

// Body and props nest inside `bd` so a prop rides the bob and adds its own motion;
// legs stay outside it and step on their own. `mirror` flips the crab inside its
// own box (x .. x + CRAB_BOX * scale) so it faces left.
export const crab = (x: number, y: number, costume: string, dim = false, isWalking = false, scale = CRAB_SCALE, mirror = false, accent?: string): string => {
  const groups = new Map<string, Box[]>([['bd', []]])
  const f: Fill = (cx, cy, w, h, c, cls = 'bd') => {
    if (!groups.has(cls)) groups.set(cls, [])
    groups.get(cls)?.push({ x: cx, y: cy, w, h, c })
  }
  if (!drawRole(costume, f, accent ?? '#888780', crabBody)) crabBody(f)
  const group = (cls: string) => `<g class="${cls}">${pack(groups.get(cls) ?? [])}</g>`
  const props = [...groups.keys()].filter(k => k !== 'bd' && k !== 'la' && k !== 'lb')
  const body = `<g class="bd">${pack(groups.get('bd') ?? [])}${props.map(group).join('')}</g>`
  const place = mirror ? `translate(${x + CRAB_BOX * scale},${y}) scale(${-scale},${scale})` : `translate(${x},${y}) scale(${scale})`
  return `<g transform="${place}" opacity="${dim ? 0.45 : 1}" shape-rendering="crispEdges"><g class="c-role${isWalking ? ' run' : ''}">${body}${group('la')}${group('lb')}</g></g>`
}
