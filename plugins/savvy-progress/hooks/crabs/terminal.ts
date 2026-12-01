// The crab in a terminal: three rows of block
// characters, as Claude Code draws Clawd, under one row of hat; nine columns wide.
import { CLAY, INK } from './pixels'

/** A run of one look: its text, colour (`accent` for the agent's own) and backdrop. */
export type Run = readonly [text: string, color?: string, backdrop?: string]

export const CRAB_COLUMNS = 9
const A = 'accent'

const CAPS = {
  none: [['         ']],
  ball: [[' ▗▟███▙▄▄', A]],
  crown: [[' ▙▄▟█▙▄▟ ', '#EEBF4A']],
  flat: [[' ▄▟████▙▖', A]],
  mortarboard: [['▀▜█████▛▀', A]],
  painter: [[' ▗▟', '#EDECE7'], ['▄', '#DB4F55', '#EDECE7'], ['█', '#EDECE7'], ['▀', '#4499DE', '#EDECE7'], ['▙▖ ', '#EDECE7']],
  headset: [['  ▄▄▄▄▄  ', A]],
  headphones: [['  ▄▄▄▄▄  ', '#7C828F']],
  fork: [[' ●▖   ▗● ', A]],
  band: [[' ▄▄▄▄▄▄▄ ', A]],
  robot: [[' ▗▟█', '#A9B0BB'], ['┴', A, '#A9B0BB'], ['█▙▖ ', '#A9B0BB']],
  work: [[' ▗▟', A], ['▀▀▀', '#EEBF4A', A], ['▙▖ ', A]],
  beanie: [['   ▗', A], ['●', '#EDECE7'], ['▖   ', A]],
  cave: [['▗▟▙█▟█▙▟▖', '#744C32']],
  officer: [[' ▗▟█', '#4767A6'], ['◆', '#EEBF4A', '#4767A6'], ['█▙▖ ', '#4767A6']],
  castle: [[' █▄█▄█▄█ ', '#A9B0BB']],
  medic: [[' ▗▟█', '#EDECE7'], ['+', '#DB4F55', '#EDECE7'], ['█▙▖ ', '#EDECE7']],
  scanner: [[' ▗▄▟', '#4767A6'], ['┴', A], ['▙▄▖ ', '#4767A6']],
  aviator: [[' ▟█', '#95633A'], ['●', '#47BBC6', '#95633A'], ['█', '#95633A'], ['●', '#47BBC6', '#95633A'], ['█▙ ', '#95633A']],
  eyeshade: [['▄▟█████▙▄', '#43AC70']],
  hood: [['▗▟█████▙▖', '#6A77CE']],
  hair: [['▗▟▜▟▛▙▛▙▖', '#C3C9D2']],
  plug: [[' ▗▄', '#9277DA'], ['▌', '#A9B0BB'], ['▄', '#9277DA'], ['▐', '#A9B0BB'], ['▄▖ ', '#9277DA']],
  screen: [[' ▐', '#A9B0BB'], ['>', '#43AC70', '#353941'], ['_   ', A, '#353941'], ['▌ ', '#A9B0BB']],
  scout: [['▂▂▟███▙▂▂', '#BD9C62']],
  scarf: [[' ▟█▚█▞█▙ ', A]],
  bucket: [['▂▟█████▙▂', '#929D57']],
  beret: [[' ▗▟███▙▄ ', '#DB4F55']],
  goggles: [[' ▗▟███▙▖ ', '#EDECE7']],
  bowler: [['▂▂▟███▙▂▂', '#7C828F']],
  knight: [[' ▗▟███▙▖ ', '#A9B0BB']],
  feather: [['▗▄▟███▙▞ ', A]],
  pith: [['▂▗▟███▙▖▂', '#BD9C62']],
  wizard: [['▂▂▂▟█▙▂▂▂', A]],
  captain: [[' ▟██', '#EDECE7'], ['◆', '#EEBF4A', '#4767A6'], ['██▙ ', '#EDECE7']],
  tophat: [['▂▂▐███▌▂▂', '#7C828F']],
  boater: [['▂▂▟███▙▂▂', '#E2BF69']],
  alpine: [['▂▂▟███▙▟▂', A]],
  party: [['   ▗█▖   ', A]],
  wig: [['▟▛▟▛▟▛▟▛▙', '#C3C9D2']],
  paper: [['  ▗▟█▙▖  ', '#E8D9B4']],
  cap: [[' ▗▟███▙▖ ', '#7C828F']],
  cat: [[' ▲▄▄▄▄▄▲ ', A]],
  propeller: [['  ▀▀┴▀▀  ', A]],
  cowboy: [['▀▄▟███▙▄▀', '#95633A']],
  viking: [['▜▟█████▙▛', '#A9B0BB']],
  flower: [[' ✿', '#E47FA6'], ['❀', '#EE9445'], ['✿', '#4499DE'], ['❀', '#E47FA6'], ['✿', '#EEBF4A'], ['❀', '#4499DE'], ['✿ ', '#EE9445']],
  fez: [['  ▐███▌  ', A]],
  // The costumes of the upstream mod.
  fable: [[' ╭─────╮ ', '#A9B0BB']],
  heavy: [['▗▟█▚█▚█▙▖', '#95633A']],
  careful: [['▂▗▟███▙▖▂', '#EEBF4A']],
  medium: [[' ▟█▙█▟█▙ ', '#EDECE7']],
  light: [[' ▗▟█', A], ['█', '#EDECE7'], ['█▙▖ ', A]],
  explore: [['▟▄▟█', '#6B6F78'], ['✕', '#EDECE7', '#6B6F78'], ['█▙▄▙', '#6B6F78']],
} as const satisfies Record<string, readonly Run[]>

export type CapName = keyof typeof CAPS
export const CAP_NAMES = Object.keys(CAPS) as readonly CapName[]

// Where the eyes are covered, or an ear is.
const FACES: Partial<Record<CapName, readonly Run[]>> = {
  scanner: [[' '], ['▐', CLAY], ['▄▄▄▄▄', '#47BBC6', '#353941'], ['▌', CLAY], [' ']],
  knight: [[' '], ['▐', '#A9B0BB'], ['▀▀▀▀▀', '#A9B0BB', INK], ['▌', '#A9B0BB'], [' ']],
  headset: [['◖', A], ['▐', CLAY], ['▛', CLAY, INK], ['███', CLAY], ['▜', CLAY, INK], ['▌', CLAY], ['◗', A]],
  headphones: [['◖', A], ['▐', CLAY], ['▛', CLAY, INK], ['███', CLAY], ['▜', CLAY, INK], ['▌', CLAY], ['◗', A]],
}
const FACE: readonly Run[] = [[' '], ['▐', CLAY], ['▛', CLAY, INK], ['███', CLAY], ['▜', CLAY, INK], ['▌', CLAY], [' ']]

/** The four rows of a crab; `step` (0 or 1) is which legs are down while it walks. */
export const crabRows = (cap: CapName, accent: string, step: 0 | 1): readonly (readonly Run[])[] => {
  const tint = (runs: readonly Run[]): readonly Run[] => runs.map(([text, color, backdrop]) => [text, color === A ? accent : color, backdrop === A ? accent : backdrop] as const)
  return [tint(CAPS[cap]), tint(FACES[cap] ?? FACE), [['▝▜█████▛▘', CLAY]], [[step ? '  ▝▝ ▘▘  ' : '  ▘▘ ▝▝  ', CLAY]]]
}
