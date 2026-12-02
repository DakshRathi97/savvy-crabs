// Headgear. A hat ends on the row above the head (y 9)
// and lays a soft shadow on the forehead; a family shares one.
import { FUR, HAIR, INDIGO, LEATHER, NAVY, OLIVE, RED, SILVER, SLATE, STRAW, TAN, TEAL, VIOLET } from './pixels'
import type { Paint, Ramp } from './pixels'

export type Hat = (c: Paint) => void

const shadow = (c: Paint): void => c.box(7, 10, 16, 1, 'L')

// --- plugin families ------------------------------------------------------

/** claude-security, in command: a peaked cap with a gold badge. */
export const officerCap: Hat = c => {
  shadow(c)
  c.mid(1, [
    '00111111',
    '001111111122',
    '0011111111111122',
    '0011111gGgg1111122',
    '0111111gGgy1111122',
    '2222222gy2222222',
    'TTttttttttttttdd',
    '3333333333333333',
    'kjjjjkkkkkkkkkkkKK',
  ], { ramp: NAVY })
}

/** claude-security, attack surface: a castle keep. */
export const castleHelm: Hat = c => {
  shadow(c)
  c.art(6, 1, [
    'SSs..Sss..Sss..Ssz',
    'SSs..Ssz..Ssz..Ssz',
    'SSsssssssssssssszz',
    'SssszsssssszsssszZ',
    'SsssssKssssKsssszZ',
    'SszsssKsszsKsssszZ',
    'TTttttttttttttttdd',
    'SsssszssggsszssszZ',
    'zzzzzzzggggzzzzzZZ',
  ])
}

/** claude-security, patching: a field medic's cap. */
export const medicCap: Hat = c => {
  shadow(c)
  c.mid(2, [
    'vvvvvvvvvQ',
    'vvwwwwrrwwwwvQ',
    'vwwwwwwrrwwwwwvQ',
    'vwwwwrrrrrrwwwvQ',
    'vwwwwwwrrwwwwwvQ',
    'vwwwwwrrwwwwvQ',
    'TTttttttttttdd',
    '11111111111122',
  ], { ramp: NAVY })
}

/** claude-security, scanning: a turning radar and a visor that sweeps. */
export const scannerCap: Hat = c => {
  c.art(10, 1, ['SSsssssszz', 'zzzzzzzzZZ'], { cls: 'radar' })
  c.art(14, 3, ['sz', 'sz'])
  c.mid(5, [
    '00111122',
    '001111111122',
    '00111gGgy11122',
    'TTttttttttttttdd',
    '3333333333333333',
  ], { ramp: NAVY })
  c.box(5, 11, 20, 4, 'K')
  c.box(5, 11, 20, 1, 'k')
  c.box(6, 12, 18, 2, 'm')
  c.box(7, 12, 16, 2, 'c')
  c.box(8, 12, 4, 2, 'w', 'sweep')
}

/** code-modernization: a leather flying cap, brass goggles and a scarf. */
export const aviatorCap: Hat = c => {
  shadow(c)
  c.mid(2, [
    '00111122',
    '000111111122',
    '00011111111122',
    '0001111111111122',
    '1gGGggy11gGGggy2',
    '33gCCccyyygCCccy33',
    '33gccmmyyygccmmy33',
    '22yyyyyY22yyyyyY22',
  ], { ramp: LEATHER })
  c.art(5, 10, [
    '01',
    '01',
    '11',
    '12',
    '.2',
  ], { ramp: LEATHER })
  c.art(23, 10, [
    '12',
    '12',
    '12',
    '22',
    '2.',
  ], { ramp: LEATHER })
  c.art(7, 17, ['TtttttttttttttdD', '.dtttttttttttdD.'])
  c.art(19, 19, [
    'Ttd.',
    'ttd.',
    '.ttd',
  ], { cls: 'wave' })
}

/** pr-review-toolkit: an editor's green eyeshade, a pencil behind the ear, a bow tie. */
export const eyeshade: Hat = c => {
  c.art(4, 2, [
    'FMW',
    'Ssz',
    'Ggy',
    'Ggy',
    'Ggy',
    'Ppi',
    '.K.',
  ])
  c.art(6, 7, ['.ffffffffffffffff.', 'feeeeeeeeeeeeeeeef'])
  c.art(4, 9, [
    '..EEEeeeeeeeeeeeeeff..',
    '.EEEeeeeeeeeeeeeeeeff.',
    '..ffffffffffffffffff..',
  ])
  c.art(11, 18, [
    'Tt....td',
    'ttTttdtd',
    'td....dD',
  ])
}

/** feature-dev: a developer's hood with drawstrings in the accent. */
export const hood: Hat = c => {
  c.mid(2, [
    '00111122',
    '000111111122',
    '0001111111111222',
    '000111111111111222',
    '00111133333333111222',
    '0011133333333333311222',
    '0011333333333333331122',
    '0013333333333333333122',
  ], { ramp: INDIGO })
  c.art(4, 10, [
    '001',
    '001',
    '001',
    '011',
    '011',
    '011',
    '.11',
    '.11',
    '.11',
  ], { ramp: INDIGO })
  c.art(23, 10, [
    '122',
    '122',
    '122',
    '122',
    '122',
    '12.',
    '12.',
    '12.',
    '12.',
  ], { ramp: INDIGO })
  c.art(7, 19, [
    '0011111111111122',
    '0111111111111122',
    '2222222222222233',
  ], { ramp: INDIGO })
  c.art(12, 18, [
    '0',
    '0',
    'T',
  ], { ramp: INDIGO })
  c.art(17, 18, [
    '0',
    '0',
    'T',
  ], { ramp: INDIGO })
  c.art(9, 20, ['tt'])
  c.art(19, 20, ['tt'])
}

/** math-proof: the professor's hair and moustache. */
export const wildHair: Hat = c => {
  c.art(3, 1, [
    '.......0......00........',
    '....0.000..0.0001.0.....',
    '...00000000000011111....',
    '..0000111111111111122...',
    '.0001111111111111111122.',
    '000111111111111111111222',
    '.0011111222222222111222.',
    '000111222222222222211222',
    '001122222222222222221122',
    '00112..............11222',
    '.0112..............1122.',
    '00.2................1.22',
    '.1....................2.',
  ], { ramp: SILVER })
  c.art(9, 16, [
    '..011111112.',
    '.01111111122',
    '011.2..2.112',
  ], { ramp: SILVER })
}

/** plugin-dev: a plug for a hat, its power light on. */
export const plugHat: Hat = c => {
  shadow(c)
  c.art(8, 0, [
    '..Ss......Ss..',
    '..Ss......Ss..',
    '..sz......sz..',
    '..sz......sz..',
    '.000111111122.',
    '00011111111122',
    '00131131131122',
    '00131131131122',
    'TTttttttttttdd',
    '.222222222222.',
  ], { ramp: VIOLET })
  c.box(14, 5, 2, 1, 'E', 'blink')
}

/** agent-sdk-dev: a terminal whose cursor blinks in the accent. */
export const terminalHat: Hat = c => {
  shadow(c)
  c.art(6, 0, [
    '.SSSSSSSSSSSSSSsz.',
    'SSsssssssssssssszZ',
    'SsKKKKKKKKKKKKKKsz',
    'SsKeKKKKKKKKKKKKsz',
    'SsKKeKKwwwwKKKKKsz',
    'SsKeKKKKKKKKKKKKsz',
    'SsKKKKKKKKKKKKKKzZ',
    '.zzzzzzzzzzzzzzzZ.',
    '.......SssZ.......',
    '.....SssssszZ.....',
  ])
  c.box(18, 4, 2, 2, 't', 'blink')
}

/** champion-kit: a scout's campaign hat and neckerchief. */
export const scoutHat: Hat = c => {
  shadow(c)
  c.art(3, 1, [
    '.........00..12.........',
    '........00111122........',
    '.......0011111122.......',
    '.......0011111122.......',
    '.......TtttggttdD.......',
    '.......tttygyttdD.......',
    '..00011111111111111122..',
    '000011111111111111112222',
    '.2222222222222222222233.',
  ], { ramp: TAN })
  c.art(7, 18, [
    'TTtttttttttttttd',
    '.dTttttttttttdD.',
    '....ttGggYdd....',
    '....Ttt..tdD....',
  ])
}

/** code-simplifier: a tidy-up headscarf with a front knot. */
export const headscarf: Hat = c => {
  shadow(c)
  c.art(6, 0, [
    '.....00.....11....',
    '....0011...1122...',
    '.....0111.1112....',
    '......0113112.....',
    '....0001111222....',
    '..000P1111P11122..',
    '.0001111111111122.',
    '.001P1111P1111P12.',
    '001111P1111P111122',
    '222222222222222233',
  ], { ramp: TEAL })
}

/** hookify: an angler's bucket hat with a fly in the band. */
export const bucketHat: Hat = c => {
  shadow(c)
  c.mid(2, [
    '0001111122',
    '000111111122',
    '001111111122',
    'TTttttttttdd',
    '00011111111222',
    '000111111111111222',
    '00011111111111111222',
    '22222222222222222233',
  ], { ramp: OLIVE })
  c.art(17, 3, [
    'F.r',
    'Mrw',
    '.w.',
  ])
}

// --- built-in types and roles ---------------------------------------------

/** The cave crew: wild hair, a bone through it and a spotted pelt. */
export const caveHair: Hat = c => {
  c.art(5, 5, [
    '....0..00..0..1.....',
    '..0001111111111122..',
    '.000111111111111122.',
    '00011111111111111122',
    '00111111111111111122',
    '0112............1122',
    '012..............122',
    '.1................2.',
  ], { ramp: HAIR })
  c.art(6, 2, [
    '.PP............pp.',
    'PPPppppppppppppppi',
    'PPPpppppppppppppii',
    '.pp............ii.',
  ])
  c.art(7, 18, [
    'GgggygggggyggggY',
    'ggyggggygggggygY',
    'gggggyggygggyggY',
    'g.ggg.gyg.ggg.gY',
  ], {
    map: { G: '#EBC276', g: '#D6A552', y: '#7A5230', Y: '#B18236' },
  })
}

export const beretIn = (ramp: Ramp): Hat => c => {
  shadow(c)
  c.art(5, 3, [
    '.........23.........',
    '.....00011111.......',
    '...00001111111111...',
    '.0000111111111111122',
    '.0001111111111111222',
    '...2222222222222233.',
    '...3333333333333333.',
  ], { ramp })
}
/** A beret in the agent's own colour. */
export const beret: Hat = c => beretIn(c.accent)(c)

export const headphones: Hat = c => {
  c.mid(7, [
    'jjjjkkkkkk',
    'jjkkkkkkkkkkKK',
    'jkkkKKKKKKKKKkKK',
  ])
  c.art(3, 9, [
    '.jk.',
    'jkTk',
    'jTtk',
    'jTtk',
    'jTdk',
    '.kK.',
  ])
  c.art(23, 9, [
    '.kK.',
    'kTkK',
    'kTtK',
    'kTtK',
    'kTdK',
    '.KK.',
  ])
}

export const ballCap: Hat = c => {
  shadow(c)
  c.art(7, 3, [
    '.......tt.............',
    '....TTttttttdd........',
    '..TTTttttttttddd......',
    '.TTTtttwwwttttddd.....',
    'TTTttttwtwtttttddd....',
    'TTttttttttttttttdddddd',
    'dddddddddddddddDDDDDD.',
  ])
}

export const crown: Hat = c => {
  shadow(c)
  c.art(7, 1, [
    '.......GG.......',
    'GG....GGgg....gg',
    'GG....Gggg....gy',
    'Ggg..GGgggy..ggy',
    'GgggGGggggyygggy',
    'GGggggggggggggyy',
    'GgBngggRxgggEfgy',
    'GgnngggxxgggffgY',
    'yyyyyyyyyyyyyyYY',
  ])
}

export const flatCap: Hat = c => {
  shadow(c)
  c.art(5, 4, [
    '......TTTtttttt.....',
    '...TTTTtttttttttdd..',
    '..TTTtttdtttdtttddd.',
    '.TTTttttttttttttttdd',
    '.ttttdtttdtttdttddd.',
    'ddddddddddddddDDDDDD',
  ])
}

export const mortarboard: Hat = c => {
  shadow(c)
  c.mid(1, [
    'TTtt',
    'TTTTttttttdd',
    'TTTTtttttttttttttddd',
    'TTTtttttttttttttttttdd',
    'dddttttttttttttDDD',
    'ddddddddddDDDD',
    'TTtttttttttttd',
    'Ttttttttttttdd',
    'dddddddddddddD',
  ])
  c.box(23, 4, 1, 3, 'g')
  c.art(22, 7, [
    'GgY',
    'gyY',
    'gyY',
  ], { cls: 'swing' })
}

export const painterCap: Hat = c => {
  shadow(c)
  c.art(6, 2, [
    '.....vwwwwwvv.....',
    '...vwwwwwwwwwvv...',
    '..vwwwRrwwwwwwvQ..',
    '.vwwwwrrwwwBbwvvQ.',
    '.vwwgwwwwwwbbwvvQ.',
    '.vwwwwwwgwwwwwvvQ.',
    'TTTtttttttttttttdd',
    'ddddddddddddddddDD',
  ])
}

export const headset: Hat = c => {
  c.mid(7, [
    'TTtttttt',
    'TTttttttttttdd',
    'TtdddddddddddddD',
  ])
  c.art(3, 9, [
    '.jk.',
    'jkkk',
    'jkTk',
    'jktk',
    'jkkK',
    '.kK.',
  ])
  c.art(23, 9, [
    '.kK.',
    'kkkK',
    'kTkK',
    'ktkK',
    'kkKK',
    '.KK.',
  ])
}

export const sweatband: Hat = c => {
  c.art(6, 8, [
    '.TTttttttttttttdd.',
    'wwwwwwwwwwwwwwwwwv',
    'dtttttttttttttttdD',
  ])
}

export const gearHelm: Hat = c => {
  shadow(c)
  c.art(14, 0, ['Rr', 'rx'], { cls: 'blink' })
  c.art(14, 2, ['sz', 'sz'])
  c.art(6, 4, [
    '...SSSssssssszz...',
    '..SSsssssssssszz..',
    '.SsCCcssssCCcsszz.',
    'SSsccmssssccmsszzZ',
    '.TTttttttttttttdd.',
    '.zzzzzzzzzzzzzzZZ.',
  ])
}

export const workCap: Hat = c => {
  shadow(c)
  c.mid(2, [
    'TTtttttd',
    'TTTttttttttd',
    'TTttwwttttttdd',
    'Tttttttttttddd',
    'GGGGgggggggyyy',
    'Ttttttttttttdd',
    'TTtttttttttttttddd',
    'dddddddddddddddDDD',
  ])
}

export const beanie: Hat = c => {
  shadow(c)
  c.art(7, 1, [
    '......vww.......',
    '.....vwwwv......',
    '......vvv.......',
    '....TTttttdd....',
    '..TTtTttttdtdd..',
    '.TTttTttttdttdd.',
    'vwvwvwvwvwvwvwvQ',
    'wvwvwvwvwvwvwvwQ',
    'vvvvvvvvvvvvvvQQ',
  ])
}

export const labGoggles: Hat = c => {
  c.art(7, 5, [
    '.....vwwwwwv....',
    '...vwwwwwwwvv...',
    '.vwwwwwwwwwwvvQ.',
    'TTttttttttttttdd',
    'vvvvvvvvvvvvvvQQ',
  ])
  c.art(4, 11, [
    '.kssssssssssssssssssk.',
    'kkSCCCcccczzSCCCccczkk',
    'kkSCwccccszzSCwcccszkk',
    '.kszzzzzzszzszzzzzzsk.',
  ])
}

export const featherCap: Hat = c => {
  shadow(c)
  c.art(18, 0, [
    '....RR',
    '..RRr.',
    '.Rrr..',
    'Rrx...',
    'rx....',
    'x.....',
  ], { cls: 'flutter' })
  c.art(4, 4, [
    '..........TTt.........',
    '.......TTTtttttd......',
    '.....TTTttttttttdd....',
    '...TTTttttttttttdddd..',
    'TTTTttttttttttttddddd.',
    '.ddddddddddddDDDDDD...',
  ])
}

export const pithHelmet: Hat = c => {
  shadow(c)
  c.mid(1, [
    '00',
    '00011122',
    '00011111111222',
    '0001111111111222',
    '0011111111111122',
    'TTttttttttttttdd',
    '000111111111111222',
    '0000111111111111112222',
    '22222222222222222233',
  ], { ramp: TAN })
}

export const knightHelm: Hat = c => {
  c.art(12, 0, [
    '..TTtt..',
    '.TTttttd',
    'TTttttdd',
    '.ttttdd.',
    '...dd...',
  ], { cls: 'flutter' })
  c.art(6, 4, [
    '....SSSsssszzz....',
    '..SSSsssssssszzz..',
    '.SSSssssssssssszz.',
    'SSSssssssssssssszZ',
    'SSssssssssssssszzZ',
    'SSssssssssssssszzZ',
    'SsssssssssssssszzZ',
    'SsKKKKKKKKKKKKKKzZ',
    'Ss..............zZ',
    'Ss..............zZ',
    'SssKssKssssKssKszZ',
    'zzzzzzzzzzzzzzzzZZ',
  ])
}

export const wizardHat: Hat = c => {
  shadow(c)
  c.art(4, 0, [
    '.............TTt......',
    '...........TTttd......',
    '..........TTtttd......',
    '.........TTtGttd......',
    '........TTttttttd.....',
    '.......TTGttttGtdd....',
    '......TTttttgtttddd...',
    '.....GGggggggggyyyy...',
    '.TTTTtttttttttttttddd.',
    'ddddddddddddddDDDDDDDD',
  ])
}

export const captainCap: Hat = c => {
  shadow(c)
  c.mid(2, [
    'vwwwwwwwwwwv',
    'vwwwwwwwwwwwwwvQ',
    'vwwwwwwwwwwwwwwwvQ',
    'vvwwwwwwggwwwwwwvQ',
    '111111gGgg111122',
    '1111111gy1111122',
    'TTttttttttttttdd',
    'kjjjjkkkkkkkkkkkKK',
  ], { ramp: NAVY })
}

export const bowler: Hat = c => {
  shadow(c)
  c.mid(2, [
    '00011112',
    '000111111122',
    '000111111122',
    '001111111122',
    'TTttttttttdd',
    'ttttttttttdd',
    '000111111111111222',
    '2222222222222233',
  ], { ramp: SLATE })
}

export const topHatIn = (ramp: Ramp): Hat => c => {
  shadow(c)
  c.mid(1, [
    '000111111122',
    '000111111122',
    '001111111122',
    '001111111122',
    '001111111122',
    'TTttttttttdd',
    'ttttttttddDD',
    '00001111111111112222',
    '222222222222222233',
  ], { ramp })
}
export const topHat: Hat = topHatIn(SLATE)

export const boater: Hat = c => {
  shadow(c)
  c.mid(4, [
    '000111111122',
    '001111111122',
    'TTwwttwwttdd',
    'ttvvttvvdddd',
    '0000111111111111112222',
    '22222222222222222233',
  ], { ramp: STRAW })
}

export const alpineHat: Hat = c => {
  shadow(c)
  c.art(19, 0, [
    '..wv',
    '.wwv',
    '.wv.',
    'wv..',
    'v...',
  ], { cls: 'flutter' })
  c.art(4, 2, [
    '........TT..td........',
    '.......TTTtttdd.......',
    '......TTTtttttdd......',
    '......TTttttttdd......',
    '......GGggggggyy......',
    '...TTTttttttttttddd...',
    '.TTTTtttttttttttdddd..',
    '...dddddddddddDDDD....',
  ])
}

export const judgeWig: Hat = c => {
  c.mid(3, [
    '01111112',
    '011101110112',
    '0110111011101122',
    '011111111111111122',
    '01101110111011101122',
    '0111111111111111111122',
    '0112000000000000002112',
  ], { ramp: SILVER })
  c.art(4, 10, [
    '0112',
    '1012',
    '0112',
    '1022',
    '0112',
    '.12.',
  ], { ramp: SILVER })
  c.art(22, 10, [
    '0112',
    '1012',
    '0112',
    '1022',
    '0112',
    '.12.',
  ], { ramp: SILVER })
}

export const mechanicCap: Hat = c => {
  shadow(c)
  c.art(3, 3, [
    '..........tt............',
    '.......TTTttttttd.......',
    '.....TTTttttttttddd.....',
    '....TTtttttttttttddd....',
    '....TTttttdttdttttdd....',
    'TTTTtttttttttttttttd....',
    '.ddddddddddddddddDDD....',
  ])
}

export const robotDome: Hat = c => {
  c.art(14, 0, ['Tt', 'td'], { cls: 'blink' })
  c.art(14, 2, ['sz', 'sz'])
  c.art(6, 4, [
    '.....SSSssszzz....',
    '...SSSsssssszzz...',
    '..SSSssssssssszz..',
    '.SSSssssssssssszz.',
    'SSSsssssssssssszzZ',
    'TTttttttttttttttdd',
    'zKKKKKKKKKKKKKKKKZ',
    'zKKKKKKKKKKKKKKKKZ',
    'zKKCcKKKKKKKKCcKKZ',
    'zKKccKKKKKKKKccKKZ',
    'zzzzzzzzzzzzzzzzZZ',
  ])
}

export const catHeadset: Hat = c => {
  c.art(6, 4, [
    '.TT............tt.',
    'TTMt..........tMtd',
    'TtMMt........tMMtd',
    'TttttTttttttttttdd',
    '.TttttttttttttttD.',
    '.dddddddddddddddD.',
  ])
  c.art(3, 9, [
    '.Tt.',
    'TtMt',
    'TMFt',
    'TMMt',
    'ttMd',
    '.dd.',
  ])
  c.art(23, 9, [
    '.td.',
    'tMtd',
    'tFMd',
    'tMMd',
    'tMdd',
    '.dd.',
  ])
}

export const propellerCap: Hat = c => {
  shadow(c)
  c.art(8, 1, ['rrrRRr..BBbbbb', 'xxxxxx..nnnnnn'], { cls: 'radar' })
  c.art(14, 1, [
    'Gg',
    'gy',
    'gy',
  ])
  c.mid(4, [
    'RrrggbbE',
    'RrrrgggbbbEe',
    'RrrrrggggbbbEe',
    'RrrrrgggggbbbEee',
    'xxxxxyyyyynnnfff',
    'TTttttttttttttdd',
  ])
}

export const paperHat: Hat = c => {
  shadow(c)
  c.mid(2, [
    'PP',
    'PPPppp',
    'PPPzpppp',
    'PPPPPpzpppii',
    'PPPzzzPppzzzppii',
    'PPPPPPPPpppppppppi',
    'PPzzzzPPzzzppzzzppii',
    'iiiiiiiiiiiiiiiiiiii',
  ])
}

export const directorCap: Hat = c => {
  shadow(c)
  c.mid(3, [
    'jjkkkkKK',
    'jjjkkkkkkKKK',
    'jjkkTTttdkkkKK',
    'jjkkTtttdkkkKK',
    'jjkkkkkkkkkkKK',
    'kkkkkkkkkkkKKK',
    'jjjjkkkkkkkkkkkKKK',
  ])
}

export const partyCone: Hat = c => {
  shadow(c)
  c.mid(0, [
    'GG',
    'GGgg',
    'Tt',
    'TTtd',
    'TTtd',
    'TTwttd',
    'TTwtttwd',
    'TTtttwttdd',
    'TTwttttwttdd',
    'GgGgGgGgGgGy',
  ])
}

export const cowboyHat: Hat = c => {
  shadow(c)
  c.box(2, 6, 2, 2, '#C08A57')
  c.box(26, 6, 2, 2, '#714727')
  c.mid(2, [
    '0001..1122',
    '000111111122',
    '001111111122',
    'TTttttttttdd',
    'dddddddddddD',
    '000111111111111111111222',
    '0001111111111111112222',
    '222222222222222233',
  ], { ramp: LEATHER })
}

export const vikingHelm: Hat = c => {
  shadow(c)
  c.art(2, 1, [
    '.P....',
    'PP....',
    'Pp....',
    'Ppp...',
    '.Pppp.',
    '..pppi',
    '....ii',
  ])
  c.art(22, 1, [
    '....p.',
    '....pp',
    '....pi',
    '...ppi',
    '.pppi.',
    'ppii..',
    'ii....',
  ])
  c.mid(3, [
    'SSsssszz',
    'SSSsssssszzz',
    'SSSsssGgssszzz',
    'SSsssssGgssssszz',
    'SSsssssGgssssszz',
    'TTttttttttttttdd',
    'zzzzzzzzzzzzzzZZ',
  ])
}

export const flowerCrown: Hat = c => {
  shadow(c)
  c.art(6, 4, [
    '..F....G....B.....',
    '.FMF..GaG..BbB..F.',
    '.MGM..aRa..bGb.FMF',
    '.FMFe.GaG.eBbB.MGM',
    'eeefeeeefeeeefeFMF',
    '.fefeefefeefefeef.',
  ])
}

export const fez: Hat = c => {
  shadow(c)
  c.mid(2, [
    'TTTttttttd',
    'TTtttttttd',
    'TTttttttdd',
    'TTTtttttttdd',
    'TTttttttttdd',
    'TTTttttttttddd',
    'TTttttttttttdd',
    'dddddddddddDDD',
  ])
  c.art(20, 2, [
    'gy',
    '.y',
    '.y',
    '.y',
    'Gg',
    'gy',
    'gy',
  ], { cls: 'swing' })
}

export const sunHat: Hat = c => {
  shadow(c)
  c.mid(3, [
    '0001111222',
    '000111111122',
    '001111111122',
    'TTttttttttdd',
    '00001111111111112222',
    '000111111111111111112222',
    '2222222222222222222233',
  ], { ramp: STRAW })
}

export const bandana: Hat = c => {
  shadow(c)
  c.art(6, 5, [
    '....TTTttttttt......',
    '..TTTtwtttwttttd....',
    '.TTtttttttttttttd...',
    'TTtwtttwtttwttttddtt',
    'ddddddddddddddddDdtd',
  ])
  c.art(24, 10, [
    'tt.',
    '.td',
    '.dd',
  ], { cls: 'wave' })
}

/** fork: antennae that branch as the git icon does. */
export const forkAntennae: Hat = c => {
  c.art(7, 0, [
    '.TTd........TTd.',
    'TTttd......TTttd',
    'Tttdd......Tttdd',
    '.tdd........tdd.',
    '..Ss........sz..',
    '..SSs......ssz..',
    '...SSssssssszz..',
    '....SSssssszz...',
    '......SsszZ.....',
    '......SsszZ.....',
  ])
}

/** The conductor of a circus of agents. */
export const ringmasterHat: Hat = topHatIn(RED)

/** Explore: a captain's tricorne with its skull and gold braid. */
export const tricorne: Hat = c => {
  shadow(c)
  c.mid(1, [
    'jjkkkkkK',
    'jjjkkkkkkkKK',
    'jjkkkwwwwkkkKK',
    'jj..jjkkwIwwIwkkKK..KK',
    'jjjjjjkkkwwwwkkkkKKKKK',
    'jjjjkkkkkwwwwkkkkkKKKK',
    'GGjjkkkkkkkkkkkkkkKKyy',
    'GGGggggggggggggggyyy',
    'KKKKKKKKKKKKKKKKKK',
  ])
}

// --- savvy-flow: the marching band ---------------------------------------

/** The band's shako, its plume in the tier's colour. */
export const shako: Hat = c => {
  shadow(c)
  c.art(14, 0, [
    '..Tt',
    '.TTt',
    'TTtd',
    '.tdd',
  ])
  c.mid(4, [
    'GGGgggggggyy',
    '001111111122',
    '0011GGgy1122',
    '0011gyyY1122',
    '001111111122',
    'jjjkkkkkkkkkkKKK',
  ], { ramp: NAVY })
  c.box(8, 10, 1, 4, 'g')
  c.box(21, 10, 1, 4, 'y')
}

/** fable: the drum major's bearskin, taller than the band's, a plume at its side. */
export const bearskin: Hat = c => {
  shadow(c)
  c.mid(0, [
    '00111122',
    '0011111122',
    '001101111122',
    '01111011101122',
    '01101111101122',
    '01111110111122',
    '01011111011122',
    '01111101111222',
    'gGgggggggggyyg',
    '01111111111222',
  ], { ramp: FUR })
  c.art(6, 2, [
    '.T',
    'TT',
    'Tt',
    'Tt',
    'td',
    '.d',
  ])
  c.box(8, 10, 1, 5, 'g')
  c.box(21, 10, 1, 5, 'y')
}
