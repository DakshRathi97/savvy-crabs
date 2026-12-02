// The body every crab shares, as johnnyvizz's savvy-progress draws it (pixel Clawd from
// DockCrab, 24x18 on a 30x28 grid), and the facts of savvy-flow's five tiers. Their
// costumes are the band in crew.ts.
import { CLAY, INK } from './pixels'
import type { Body } from './pixels'

export const TIER_COLOR: Record<string, string> = {
  fable: '#7F77DD',
  heavy: '#D85A30',
  careful: '#BA7517',
  medium: '#378ADD',
  light: '#1D9E75',
  other: '#888780',
}

/** A tier's colour; grey for anything else. */
export const colorOf = (tier: string): string => TIER_COLOR[tier] ?? '#888780'

/** Which tier a type is: `savvy-careful`, or `savvy-flow:savvy-careful` from the plugin; else `other`. */
export const tierOf = (type: string): string => {
  const bare = type.replace(/^[^:]*:/, '')
  const t = bare.replace(/^savvy-/, '').toLowerCase()
  return Object.hasOwn(TIER_COLOR, t) && bare.startsWith('savvy-') ? t : 'other'
}

/** The crab itself. `armCls` lets a raised claw travel with the prop it holds. */
export const crabBody: Body = (f, armFront = 0, armCls) => {
  f(7, 10, 16, 12, CLAY)
  f(3, 14, 4, 4, CLAY)
  f(23, 14 + armFront, 4, 4, CLAY, armCls)
  f(9, 12, 2, 2, INK)
  f(19, 12, 2, 2, INK)
  f(7, 22, 2, 4, CLAY, 'la')
  f(17, 22, 2, 4, CLAY, 'la')
  f(11, 22, 2, 4, CLAY, 'lb')
  f(21, 22, 2, 4, CLAY, 'lb')
}
