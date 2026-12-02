// What a crab holds. A raised prop sits above the right
// claw (x 22-29, y 0-9) and swings with it; a low one stands beside the body; a left one
// is in or under the left claw (x 0-8).
import { BLUE, GOLD, NAVY, RED, SILVER, STEEL, TAN } from './pixels'
import type { Paint, Ramp } from './pixels'

export type Prop = (c: Paint) => void

// Raised in the right claw: the prop and the claw are one group, `it`.
const raised = (x: number, y: number, rows: readonly string[], ramp?: Ramp): Prop => c => c.art(x, y, rows, { cls: 'it', ramp })
const left = (x: number, y: number, rows: readonly string[], o: { ramp?: Ramp; cls?: string } = {}): Prop => c => c.art(x, y, rows, o)
/** Several props as one. */
export const both = (...props: readonly Prop[]): Prop => c => props.forEach(p => p(c))

// --- raised, right claw ---------------------------------------------------

export const magnifier = (rim: Ramp): Prop =>
  raised(23, 0, [
    '..111..',
    '.1CCc1.',
    '1Cwccc2',
    '1Ccccc2',
    '1ccccm2',
    '.1ccm2.',
    '..222..',
    '...Oo..',
    '...oq..',
    '...oq..',
  ], rim)
export const pencil = raised(25, 1, [
  '.K.',
  '.p.',
  'Ppi',
  'Ggy',
  'Ggy',
  'Ggy',
  'Ggy',
  'Ssz',
  'FMW',
])
export const redPen = raised(25, 1, [
  '.Z.',
  '.s.',
  'Rrx',
  'Rrx',
  'Rrx',
  'Rrx',
  'Rrx',
  'Ggy',
  'Rrx',
])
export const paintbrush = raised(24, 0, [
  '.Bb.',
  'BBbn',
  'Bbbn',
  'bbnn',
  '.Ss.',
  '.sz.',
  '.Oo.',
  '.oq.',
  '.oq.',
  '.oq.',
])
export const wand: Prop = both(
  raised(23, 0, [
    '...G...',
    '..GGg..',
    'GGGgggg',
    '.GGggy.',
    '.Gg.gy.',
    '...K...',
    '...k...',
    '...k...',
    '...k...',
    '...k...',
  ]),
  c => [[22, 5], [29, 5], [28, 0]].forEach(([x = 0, y = 0]) => c.box(x, y, 1, 1, 'G', 'blink')),
)
export const gavel = raised(22, 1, [
  '.GOOOoy.',
  'OGOoooyq',
  'OGoooqyq',
  '.Goooqy.',
  '...Oo...',
  '...oq...',
  '...oq...',
  '...oq...',
  '...oq...',
])
export const wrench = raised(23, 0, [
  'SS...sz',
  'Ss...sz',
  'SSs.ssz',
  '.SSssz.',
  '..Ssz..',
  '..Ssz..',
  '..Ssz..',
  '..Ssz..',
  '..Ssz..',
  '..szZ..',
])
export const flask: Prop = both(
  raised(22, 0, [
    '..SSsz..',
    '...ws...',
    '...ws...',
    '..w..s..',
    '.w....s.',
    '.wEEees.',
    'wEEeeefs',
    'wEeeeffs',
    'wsssszzz',
    '........',
  ]),
  c => [[25, 4], [26, 3]].forEach(([x = 0, y = 0]) => c.box(x, y, 1, 1, 'E', 'blink')),
)
export const megaphone = raised(22, 1, [
  '......Tt',
  '....TTtt',
  'jjTTtttt',
  'jkTttttd',
  'jkTttttd',
  'KkTtttdd',
  '..k.ttdd',
  '..k...dd',
  '.kK.....',
])
export const marker = raised(24, 0, [
  '..K..',
  '.KkK.',
  '.SsZ.',
  'Ttttd',
  'Ttwtd',
  'Ttwtd',
  'Ttttd',
  'Ttttd',
  'jkkkK',
  'jkkkK',
])
export const flag: Prop = both(raised(25, 0, [
  'G',
  'O',
  'o',
  'o',
  'o',
  'o',
  'o',
  'o',
  'o',
  'q',
]), c => c.art(26, 1, [
  'TTtt',
  'Tttd',
  'tttd',
  'ttd.',
  'td..',
], { cls: 'wave' }))
export const sword = raised(23, 0, [
  '...S..',
  '..Ss..',
  '..Ss..',
  '..Ss..',
  '..Ss..',
  '..Sz..',
  'GGggyy',
  '..Oq..',
  '..Oq..',
  '..gy..',
])
export const needle = raised(22, 0, [
  '......Ss',
  '.Tt..Sz.',
  'T..t.Ssz',
  'T...tSz.',
  '.t.tSs..',
  '..tTSz..',
  '...Ss...',
  '...Sz...',
  '..Ss....',
  '..sz....',
])
export const stamp = raised(23, 2, [
  '..OOo..',
  '..Ooq..',
  '...o...',
  '..Ooq..',
  '.OOooq.',
  'jjkkkKK',
  'jkkkkkK',
  'TTtttdd',
])
export const cubeUp = raised(22, 1, [
  '...00...',
  '.000000.',
  '10000002',
  '11100222',
  '11112222',
  '11112222',
  '.111222.',
  '...12...',
], BLUE)
export const scroll = raised(23, 1, [
  'qOooooq',
  '.PPppi.',
  '.PzzZi.',
  '.PPppi.',
  '.PzzZi.',
  '.PPppi.',
  '.PzzPi.',
  'qOooooq',
  '...o...',
])
export const download: Prop = both(
  c => c.art(23, 0, [
    '..TTt..',
    '..Ttd..',
    '..Ttd..',
    'TTtttdd',
    '.Tttdd.',
    '..Ttd..',
    '...d...',
  ], { cls: 'hop' }),
  c => c.art(23, 7, ['S.....z', 'SsssszZ']),
)
export const testTube = raised(24, 1, [
  'SSsz',
  'w..s',
  'w..s',
  'wRrs',
  'wRrs',
  'wrrs',
  'wrxs',
  '.sz.',
  '....',
])
export const voteToken = raised(23, 2, [
  '..EEe..',
  '.Eeeee.',
  'Eeeeewf',
  'Eweewef',
  'eewweef',
  '.eeeef.',
  '..fff..',
])
export const cutlass = raised(22, 0, [
  '......S.',
  '.....SSz',
  '.....Ssz',
  '....SSz.',
  '....Ssz.',
  '...SSz..',
  '...Ssz..',
  '.GGgsy..',
  '..gOqyy.',
  '...oq...',
])
export const pickaxe = raised(22, 0, [
  '..SSss..',
  '.SSsssz.',
  'Ss.Oo.sz',
  'S..Oo..z',
  '...Oq...',
  '...Oq...',
  '...oq...',
  '...oq...',
  '...oq...',
  '...oq...',
])
export const rocket: Prop = both(
  c => c.art(23, 0, [
    '..Rr..',
    '.RRrx.',
    '.SSsz.',
    '.SCcz.',
    '.Sccz.',
    '.SSsz.',
    'RSssZx',
    'RrszZx',
  ], { cls: 'hop' }),
  c => c.art(24, 8, ['.Gg.', '.Aa.'], { cls: 'flick' }),
)
export const delta = raised(22, 1, [
  '...TT...',
  '...Tt...',
  '..TTtd..',
  '..T..d..',
  '.TT..td.',
  '.T....d.',
  'TT....td',
  'Tttttttd',
  'ddddddDD',
])
export const key = raised(24, 0, [
  '.GGg.',
  'Gg.gy',
  'G...y',
  'Gg.gy',
  '.gyy.',
  '..g..',
  '..gy.',
  '..g..',
  '..gyY',
  '..g..',
])
export const bugNet = raised(22, 0, [
  '..oOOo..',
  '.OPpPpo.',
  'OpPxPpPo',
  'OPxRxPpq',
  'OpPxPpPq',
  '.OPpPpq.',
  '..oqqq..',
  '...Oq...',
  '...oq...',
  '...oq...',
])
export const scissors = raised(22, 0, [
  'S......z',
  'SS....sz',
  '.SS..sz.',
  '..SSsz..',
  '...sz...',
  '..TtTd..',
  '.T..T.d.',
  'T..tT..d',
  'T..dt..d',
  '.td..dd.',
])
export const dividers = raised(23, 0, [
  '..GGy..',
  '..GgY..',
  '...S...',
  '..SsZ..',
  '..S.z..',
  '.SGgyz.',
  '.S...z.',
  'S.....z',
  'S.....z',
  'K.....z',
])
export const lantern: Prop = both(
  raised(23, 1, [
    '..kkk..',
    '.k...k.',
    '.jkkkK.',
    '.jGGGk.',
    '.jGgGk.',
    '.jgGgk.',
    '.jgggk.',
    '.kkkkK.',
    'kkkkkKK',
  ]),
  c => c.box(25, 5, 2, 2, 'w', 'blink'),
)
export const funnel: Prop = both(
  raised(22, 0, [
    'SSsssszZ',
    'STttttdZ',
    'SsttttzZ',
    '.SsttdZ.',
    '..SsdZ..',
    '...sz...',
    '...sz...',
    '........',
    '........',
    '........',
  ]),
  c => c.box(25, 8, 2, 2, 't', 'drip'),
)
export const chalk = raised(25, 3, [
  'Ppi',
  'Ppi',
  'Ppi',
  'Ppi',
  'Ppi',
  'iii',
  '...',
])
export const bulb: Prop = both(
  raised(23, 0, [
    '..GGg..',
    '.GwGGg.',
    'GwGGggy',
    'GGGgggy',
    '.GGggy.',
    '..Ggy..',
    '..Ssz..',
    '..zsZ..',
    '..Ssz..',
    '...Z...',
  ]),
  c => [[22, 0], [29, 1], [22, 6], [29, 6]].forEach(([x = 0, y = 0]) => c.box(x, y, 1, 1, 'G', 'blink')),
)
export const bigCheck = raised(22, 1, [
  '......Ee',
  '.....Eef',
  'Ee..Eef.',
  'Eee.eef.',
  '.EeEef..',
  '..eeef..',
  '...ef...',
  '....f...',
])
export const scoreCard = raised(22, 0, [
  'TTTTTTtd',
  'TKPKKKPd',
  'TKPKPKPd',
  'TKPKPKPd',
  'TKPKKKPd',
  'tdddddDD',
  '...Oq...',
  '...oq...',
  '...oq...',
  '...oq...',
])
export const snake = raised(23, 0, [
  '..BBb..',
  '.BIbbb.',
  'RxbbGg.',
  '..BbGgg',
  '....ggy',
  '...GGg.',
  '..BGg..',
  '.BBb...',
  '.BbbBb.',
  '..nnbb.',
])
export const rod: Prop = raised(24, 0, [
  '.....o',
  '....oz',
  '....oz',
  '...o.z',
  '...o.z',
  '..o..z',
  'So...z',
  'zo...z',
  '.o.S.z',
  '.o.SSz',
])
export const torch: Prop = both(
  c => c.art(24, 0, [
    '..G..',
    '.GaG.',
    '.aRa.',
    'GaRra',
    '.rxr.',
  ], { cls: 'flick' }),
  raised(24, 5, [
    '.oOq.',
    '..oq.',
    '..oq.',
    '..oq.',
    '..oq.',
  ]),
)
export const club = raised(24, 0, [
  '.OOo.',
  'OOooq',
  'OPooq',
  'OooPq',
  'Oooqq',
  '.Ooq.',
  '.Ooq.',
  '..oq.',
  '..oq.',
  '..oq.',
])
export const boneChisel = raised(25, 1, [
  'P.p',
  'Ppi',
  '.p.',
  '.p.',
  '.p.',
  '.p.',
  '.p.',
  'Ppi',
  'P.i',
])
export const globe = raised(23, 1, [
  '..BBb..',
  '.BEebb.',
  'BEEebbn',
  'BeeebEn',
  'bbeebee',
  '.bbebn.',
  '..nnn..',
  '...sz..',
  '...sz..',
])
export const roller = raised(22, 0, [
  'TTtttttd',
  'TtttttdD',
  'tttttddD',
  '......z.',
  '...zzzz.',
  '...z....',
  '...jk...',
  '...jk...',
  '...jk...',
  '...jK...',
])
export const sceptre = raised(23, 0, [
  '...G...',
  '.G.G.G.',
  '..GGg..',
  'GGGgggg',
  '..ggy..',
  '.g.y.g.',
  '...y...',
  '...Gy..',
  '...Gy..',
  '...gY..',
])
export const baton = raised(24, 0, [
  '....O',
  '....O',
  '...O.',
  '...o.',
  '..O..',
  '..o..',
  '.O...',
  '.oq..',
  'Kkk..',
  '.KK..',
])
export const quill = raised(23, 0, [
  '.....TT',
  '....TTt',
  '...TTtd',
  '...Ttd.',
  '..TTtd.',
  '..Ttd..',
  '..td...',
  '.z.....',
  '.Z.....',
  '.K.....',
])
export const stopwatch = raised(23, 0, [
  '..kkk..',
  '...k..k',
  '.ssszz.',
  'sppppiz',
  'sppKpiz',
  'sppKKiz',
  'sppppiz',
  '.szzzZ.',
  '..zzz..',
  '.......',
])
export const walkie = raised(24, 0, [
  'k....',
  'k....',
  'k....',
  'kkkk.',
  'jkkK.',
  'jEeK.',
  'jkkK.',
  'jzzK.',
  'jzzK.',
  'KKKK.',
])
export const flashlight: Prop = both(
  c => c.art(22, 0, [
    'bbbbbbbb',
    '.bbbbbb.',
    '..bbbb..',
  ], { cls: 'glow', map: { b: 'rgba(251,227,154,.6)' } }),
  raised(22, 3, [
    '.SGGGGz.',
    '.sssszZ.',
    '..jkkK..',
    '..jrkK..',
    '..jkkK..',
    '..jkkK..',
    '..KKKK..',
  ]),
)
export const bubbleSlashes = raised(22, 0, [
  '.TTtttt.',
  'Tttttttd',
  'Tttwttwd',
  'Ttwttwtd',
  'twttwttd',
  'tttttttd',
  '.dddddd.',
  '..dd....',
  '..d.....',
])
export const setSquare = raised(22, 1, [
  'Gg......',
  'Ggg.....',
  'GgGg....',
  'Gg.Gg...',
  'Gg..Gg..',
  'Gg...Gg.',
  'GggggggY',
  'yyyyyyyY',
])
export const heartBubble = raised(22, 0, [
  '.PPPPPp.',
  'PPPPPPPi',
  'PPrPrPPi',
  'PrRrrrPi',
  'PPrrrPPi',
  'PPPrPPPi',
  '.iiiiii.',
  '..ii....',
  '..i.....',
])
export const questionSign = raised(22, 0, [
  '.TTtttt.',
  'TttwwttD',
  'TtwttwtD',
  'TttttwtD',
  'TtttwttD',
  'TtttttdD',
  'TtttwtdD',
  '.dddddD.',
  '...oq...',
  '...oq...',
])
export const relayBaton = raised(25, 1, [
  'TTd',
  'Ttd',
  'Ttd',
  'wwv',
  'Ttd',
  'Ttd',
  'wwv',
  'Ttd',
  'ddD',
])
export const dinnerFork = raised(23, 0, [
  'S.S.S..',
  'S.S.S..',
  'S.S.s..',
  'SSSsz..',
  '.SSz...',
  '..Sz...',
  '..Sz...',
  '..Sz...',
  '..sz...',
  '..sz...',
])
export const pennant: Prop = both(raised(24, 0, [
  'O',
  'o',
  'o',
  'o',
  'o',
  'o',
  'o',
  'o',
  'o',
  'q',
]), c => c.art(25, 0, [
  'TTt..',
  'TtttD',
  'Ttwtt',
  'tttd.',
  'td...',
], { cls: 'wave' }))
export const spool = raised(23, 1, [
  'OOoooqq',
  '.TTttd.',
  '.tTttd.',
  '.TTtdd.',
  '.Tttdd.',
  '.TTttd.',
  'OOoooqq',
  '...t...',
  '..t....',
])
export const scales: Prop = raised(21, 0, [
  '....G....',
  '.GGGgyyy.',
  '.G..g..y.',
  'G.G.g.y.y',
  'GGG.g.yyy',
  '.y..g..Y.',
  '....g....',
  '....g....',
  '...Ggy...',
  '...gyY...',
])
export const spyglass = raised(22, 2, [
  '......GG',
  '....GGgy',
  '..kkkgyy',
  'SSkkkK..',
  'SskK....',
  '.zz.....',
  '........',
  '........',
])
export const trophy = raised(23, 0, [
  'GGGgggy',
  'gGGgggy',
  'g.Ggg.y',
  '.gGggy.',
  '..Ggy..',
  '...g...',
  '..Ggy..',
  '.OOooq.',
  '.ooooq.',
  '.......',
])
export const balloon: Prop = c => c.art(23, 0, [
  '..TTt..',
  '.Twttt.',
  'TTttttd',
  'Ttttttd',
  'Ttttttd',
  '.tttdd.',
  '..tdd..',
  '...d...',
  '...z...',
  '...z...',
], { cls: 'it' })
export const umbrella = raised(21, 0, [
  '....z....',
  '..TTttd..',
  '.TTttttd.',
  'TTtttttdd',
  'T.T.o.d.d',
  '....o....',
  '....o....',
  '....o....',
  '....o....',
  '...oo....',
])
export const iceCream = raised(24, 0, [
  '..rr.',
  '.FFMM',
  'FFMMW',
  'FMMMW',
  'PPPpi',
  'OoOoq',
  '.Ooq.',
  '.oOq.',
  '..o..',
  '.....',
])
export const flower = raised(23, 0, [
  '..TT...',
  'TT.Ttt.',
  'TTGgttt',
  '..ggy..',
  '.Tt.td.',
  '.tt.dd.',
  '...e...',
  '..Ee...',
  '...eE..',
  '...f...',
])
export const pointer = raised(24, 0, [
  '....r',
  '....q',
  '...o.',
  '...o.',
  '..o..',
  '..o..',
  '.o...',
  '.o...',
  'k....',
  'k....',
])
export const bubbleA = raised(22, 0, [
  '.TTtttt.',
  'TttwwttD',
  'TtwttwtD',
  'TtwwwwtD',
  'TtwttwtD',
  'TtwttwtD',
  '.dddddD.',
  '..dd....',
  '..d.....',
])
export const filmReel = raised(22, 1, [
  '..zsss..',
  '.zKsKss.',
  'zssssKsz',
  'sKsKsssz',
  'sssssKsz',
  '.sKsKsz.',
  '..sssz..',
  '........',
])

// --- low, beside the body on the right ------------------------------------

export const broom: Prop = c => {
  for (let y = 1; y < 16; y++) c.art(26, y, ['Oq'])
  c.art(23, 16, [
    '..TTtd.',
    '.GGggy.',
    '.GgggyY',
    'GGgggyY',
    'GggygyY',
    'GgygyyY',
    'Gy.g.yY',
  ])
}
export const ladder: Prop = c => {
  for (let y = 2; y < 26; y++) c.art(25, y, [y % 4 === 1 ? 'SsssZ' : 'S...z'])
  c.art(24, 4, ['TTttdd', 'ddddDD'])
  c.art(24, 12, ['TTttdd', 'ddddDD'])
}
export const signpost: Prop = c => {
  for (let y = 1; y < 26; y++) c.art(25, y, ['Oq'])
  c.art(22, 2, [
    'TTttttt.',
    'Ttwwwwtd',
    'ddddddd.',
  ])
  c.art(22, 6, [
    '.PPppppp',
    'PpzzzzZi',
    '.iiiiiii',
  ])
}
export const column: Prop = c => {
  c.art(24, 12, ['000112', '111122'], { ramp: SILVER })
  for (let y = 14; y < 24; y++) c.art(25, y, ['0212'], { ramp: SILVER })
  c.art(24, 24, ['000112', '111122'], { ramp: SILVER })
  c.art(26, 15, [
    'x..',
    'xx.',
    '.x.',
    '.xx',
    '..x',
  ])
}
export const shovel: Prop = c => {
  c.art(25, 1, ['OOoq', 'O..q'])
  for (let y = 3; y < 18; y++) c.art(26, y, ['Oq'])
  c.art(25, 18, [
    'SSsz',
    'Sssz',
    'Sssz',
    'Sszz',
    '.sz.',
  ])
}
export const hikingStaff: Prop = c => {
  c.art(26, 0, ['Gg', 'gy'])
  for (let y = 2; y < 26; y++) c.art(26, y, ['Oq'])
  c.art(25, 8, ['TTtd', '.ttd'], { cls: 'wave' })
}

// --- left claw ------------------------------------------------------------

export const palette = left(0, 13, [
  '.OPPPp..',
  'OPRrPPp.',
  'PPrxPBbp',
  'PGgPPbnp',
  'pgyPPPip',
  '.pPEeppi',
  '..iiii..',
])
export const openBook = left(0, 16, [
  '.PPp.PPp.',
  'TPPpiPPpd',
  'TPzziPzpd',
  'TPPpiPPpd',
  'TPzziPzpd',
  'tddddddDD',
])
export const clipboard = left(0, 14, [
  '..SSz..',
  'OOSszoq',
  'OPPPppq',
  'OPePzpq',
  'OPPPppq',
  'OPePzpq',
  'OPPPppq',
  'OPrPzpq',
  'OPPpppq',
  'oqqqqqq',
])
export const shield = left(0, 12, [
  'GGGggggy',
  'G111122y',
  'G11111wy',
  'G1111w2y',
  'G1w1w22y',
  'G11w122y',
  '.G1122y.',
  '..G12y..',
  '...gy...',
], { ramp: NAVY })
export const keyRing = left(0, 17, [
  '.GGg..',
  'G...y.',
  'G...y.',
  '.gyy..',
  '.g.g..',
  'gg.gy.',
  '.g.g..',
  'gy.gy.',
])
export const noticeCard = left(0, 14, [
  'PPPPPpi',
  'PPRrPpi',
  'PPrrPpi',
  'PPrrPpi',
  'PPPPPpi',
  'PPrxPpi',
  'PPPPPpi',
  'iiiiiii',
])
export const redactedSheet = left(0, 13, [
  'PPPPPpi',
  'PKKKKpi',
  'PPPPPpi',
  'PKKPPpi',
  'PPPPPpi',
  'PKKKKpi',
  'PPPPPpi',
  'PPKKKpi',
  'PPPPPpi',
  'iiiiiii',
])
export const steps = left(0, 19, [
  '....SSs',
  '....ssz',
  '..SSssz',
  '..ssszz',
  'SSssszz',
  'ssssszZ',
  'zzzzzZZ',
])
export const buckler = left(0, 13, [
  '..SSs..',
  '.STttz.',
  'STTttdz',
  'STGgtdz',
  'SttytdZ',
  '.sdddZ.',
  '..zzZ..',
])
export const patch = left(0, 16, [
  'PtPtPdP',
  'tTTtttP',
  'PTtwttd',
  'ttwwwtP',
  'Pttwttd',
  'tttttdP',
  'PdPdPdP',
])
export const threeChecks = left(0, 14, [
  'PPPPPpi',
  'PEePzzi',
  'PefPPpi',
  'PPPPPpi',
  'PEePzzi',
  'PefPPpi',
  'PPPPPpi',
  'PEePzzi',
  'PefPPpi',
  'iiiiiii',
])
export const cubeDown = left(0, 15, [
  '...00...',
  '.000000.',
  '10000002',
  '11100222',
  '11112222',
  '11112222',
  '.111222.',
  '...12...',
], { ramp: RED })
export const bookStack = left(0, 19, [
  '.RRrrx.',
  '.xxxxP.',
  'BBbbbbn',
  'nnnnnPn',
  'EEeeeef',
  'fffffPf',
])
export const crates = left(0, 17, [
  '.OOOOq.',
  '.OqOOq.',
  '.OOqOq.',
  '.qqqqq.',
  'OOOOOOq',
  'OqOOOqq',
  'OOqOqOq',
  'OOOqOOq',
  'qqqqqqq',
])
export const jsonTile = left(0, 14, [
  'jjkkkkKK',
  'jkCkkCkK',
  'jkCkkCkK',
  'jCkkkkCK',
  'jkCkkCkK',
  'jkCkkCkK',
  'KKKKKKKK',
])
export const microscope = left(0, 12, [
  '.jk....',
  '.jkk...',
  '..jkk..',
  '..zskk.',
  '...zsk.',
  '....zs.',
  '....jkk',
  '.CCc.kk',
  'zzzzzkk',
  '...jkk.',
  '.jkkkK.',
  'jkkkkkK',
])
export const spreadsheet = left(0, 14, [
  'TTttttd',
  'zPPzPPz',
  'zzzzzzz',
  'zPPzrrz',
  'zzzzzzz',
  'zPPzPPz',
  'zzzzzzz',
  'zeezPPz',
  'zzzzzzz',
])
export const ballot: Prop = both(left(1, 13, [
  'PPPpi',
  'PPePi',
  'PefPi',
  'PfPPi',
], { cls: 'hop' }), left(0, 18, [
  'jjkkkKK',
  'jkIIIkK',
  'TTttttd',
  'Tttwttd',
  'Twtwttd',
  'ttwtttD',
  'dddddDD',
]))
export const floppy = left(0, 15, [
  'BBSSSzbn',
  'BbSSKzbn',
  'BbSSKzbn',
  'Bbbbbbbn',
  'BPPPPPpn',
  'BPzzzPpn',
  'BPPPPPpn',
  'nnnnnnnN',
])
export const gem = left(0, 17, [
  '.CCCcc.',
  'CwCcccm',
  'CCCccmm',
  '.Cccmm.',
  '..cmm..',
  '...m...',
], { cls: 'glow' })
export const crossCard = left(0, 15, [
  'PPPPPPi',
  'PRPPPri',
  'PPrPrPi',
  'PPPrPPi',
  'PPrPxPi',
  'PrPPPxi',
  'iiiiiii',
])
export const hammer = left(0, 9, [
  'SSsssz.',
  'SssszzZ',
  'zz.Oq..',
  '...Oq..',
  '...Oq..',
  '...oq..',
  '...oq..',
  '...oq..',
  '...oq..',
  '...oq..',
  '...oq..',
])
export const padlock = left(0, 13, [
  '..SSs..',
  '.Ss.sz.',
  '.S...z.',
  '.S...z.',
  'GGgggyy',
  'GggggyY',
  'GggIgyY',
  'GggIgyY',
  'ggggyyY',
  'yyyyYYY',
])
export const testRack = left(0, 15, [
  'SsSsSsSz',
  'Rr.Ee.Bb',
  'Rr.Ee.Bb',
  'OOOooooq',
  'rx.ef.bn',
  'rx.ef.bn',
  'OOoooqqq',
  'oq....oq',
])
export const suitcase = left(0, 16, [
  '..ooo..',
  '..o.q..',
  'OOoooqq',
  'OGoooGq',
  'OoTtooq',
  'OottooQ',
  'ooooqqq',
  'qqqqqqq',
])
export const versionTiles = left(0, 13, [
  '...TTttd',
  '...Ttttd',
  '...TtwtD',
  '...twwtD',
  'SSsttwtD',
  'SszzwwwD',
  'SszzdddD',
  'szzz....',
  'zzzZ....',
])
export const diffSheet = left(0, 14, [
  'PPPPPpi',
  'PEeeepi',
  'PPPPPpi',
  'PRrrppi',
  'PPPPPpi',
  'PEeeppi',
  'PEeeepi',
  'PPPPPpi',
  'PRrrrpi',
  'iiiiiii',
])
export const paperStrip = left(0, 12, [
  '....Pp.',
  '...PPi.',
  '..PPi..',
  '.PPi...',
  '.Ppi...',
  '..PPi..',
  '...PPi.',
  '..PPi..',
  '.PPi...',
  '.Pi....',
])
export const notepad = left(0, 14, [
  'zTTtttd',
  'sTwwwtd',
  'zTttttd',
  'sTwwttd',
  'zTttttd',
  'sTwwwtd',
  'zTttttd',
  'dDDDDDD',
])
export const mutedBell = left(0, 14, [
  '...g..r',
  '..GGgr.',
  '.GGgry.',
  '.GGrgy.',
  '.Grggy.',
  'Grgggyy',
  'ryyyyyY',
  '...y...',
])
export const letterTile = left(0, 15, [
  'TTttttd',
  'TwwwwwD',
  'TwtwtwD',
  'TttwttD',
  'TttwttD',
  'TtwwwtD',
  'dDDDDDD',
])
export const blueprintRoll = left(1, 11, [
  'PBBn',
  'BBbn',
  'BBbn',
  'BBbn',
  'RRrx',
  'BBbn',
  'BBbn',
  'BBbn',
  'BBbn',
  'BBbn',
  'nnnN',
])
export const blueprint = left(0, 14, [
  'BBbbbbbn',
  'BbwwwwbN',
  'BbwbbwbN',
  'BbwbbwbN',
  'BbwwwwbN',
  'BbbwbbbN',
  'BbwwwbbN',
  'nnnnnnNN',
])
export const treasureMap = left(0, 14, [
  'PPpPPpPi',
  'PeepPPpi',
  'PeeePPpi',
  'PpKpPPpi',
  'PPpKPrPx',
  'PPppKPrx',
  'PPpPPrPx',
  'iiiiiiii',
])
export const ledger = left(0, 14, [
  'TTttttd',
  'TtGGgtd',
  'TtGggtd',
  'TttttGy',
  'TttttGy',
  'Ttttttd',
  'dPPppid',
  'DDDDDDD',
])
export const slatePi = left(0, 13, [
  'OOooooqq',
  'oKKKKKKq',
  'owwwwwKq',
  'oKwKwKKq',
  'oKwKwKKq',
  'oKwKwwKq',
  'oKKKKKKq',
  'qqqqqqqq',
])
export const slateSigma = left(0, 12, [
  'OOooooqq',
  'oKKKKKKq',
  'oKwwwwKq',
  'oKKwKKKq',
  'oKKKwKKq',
  'oKKwKKKq',
  'oKwwwwKq',
  'oKKKKKKq',
  'qqqqqqqq',
])
export const tinyCrab: Prop = left(0, 17, [
  '.HHHHH.',
  '.HIHIH.',
  'HHHHHHH',
  '.HHHHH.',
  '.H.H.H.',
], { cls: 'hop' })
export const cordPlug = left(0, 14, [
  'S..S...',
  'S..S...',
  'kkkkk..',
  'jkkkK..',
  '.jkK...',
  '..k....',
  '..kk...',
  '...kkk.',
  '.....kk',
])
export const checkBadge = left(0, 14, [
  '..EEe..',
  '.Eeeee.',
  'Eeeeewf',
  'Eweewef',
  'eewweef',
  '.eeeef.',
  '..fff..',
])
export const tsTile = left(0, 14, [
  'BBbbbbbbn',
  'BwwwbwwwN',
  'BbwbbwbbN',
  'BbwbbwwwN',
  'BbwbbbbwN',
  'BbwbbwwwN',
  'nnnnnnnnN',
])
export const folder = left(0, 15, [
  'GGGg....',
  'GgggggyY',
  'GGGGggyY',
  'GggggyyY',
  'GggggyyY',
  'ggggyyYY',
  'yyyyyYYY',
])
export const bucket: Prop = both(left(0, 15, ['.wC..C.', '..C.wC.'], { cls: 'blink' }), left(0, 17, [
  'SSssszZ',
  'BBbbbbn',
  'BbbbbnN',
  '.Bbbbn.',
  '.BbbnN.',
  '.nnnNN.',
]))
export const bubbleDots = left(0, 10, [
  '.PPPPPp.',
  'PPPPPPPi',
  'PKPKPKPi',
  'PPPPPPPi',
  '.iiiiii.',
  '.....ii.',
])
export const barChart = left(0, 14, [
  'z.....Ee',
  'z.....ee',
  'z..Bb.ee',
  'z..bb.ef',
  'zRrbb.ef',
  'zrxbn.ef',
  'zzzzzzzz',
])
export const shipWheel: Prop = c => c.art(0, 12, [
  '....O....',
  '.O.OoO.O.',
  '..Oq.qO..',
  '.Oq.g.qO.',
  'OooGgyooq',
  '.Oq.y.qO.',
  '..Oq.qo..',
  '.o.oqo.q.',
  '....q....',
], { cls: 'spin' })
export const coins = left(0, 17, [
  '....GGg',
  '....gyy',
  '.GGgGGg',
  '.gyygyy',
  '.GGgGGg',
  '.gyygyy',
  'GGggggy',
  'yyyyyYY',
])
export const phone = left(0, 13, [
  'jkkkkK',
  'jBBbbK',
  'jBbTbK',
  'jbbttK',
  'jbTbbK',
  'jbbbnK',
  'jkkkkK',
  'jkSskK',
  'KKKKKK',
])
export const chip = left(0, 14, [
  '..g.g.g.',
  '.jkkkkK.',
  'gkCcccKg',
  '.kcTtcK.',
  'gkctdcKg',
  '.kcccmK.',
  '.KKKKKK.',
  '..y.y.y.',
])
export const apple = left(1, 17, [
  '...eE',
  '..q..',
  'RRrrr',
  'Rwrrx',
  'Rrrrx',
  '.rxx.',
])
export const clapper = left(0, 13, [
  'wKwKwKwK',
  'KwKwKwKw',
  'jjkkkkKK',
  'jkwwwkkK',
  'jkkkkkkK',
  'jkwwkwkK',
  'jkkkkkkK',
  'KKKKKKKK',
])
export const toolbox = left(0, 17, [
  '..kkkk..',
  '..k..k..',
  'RRrrrrxx',
  'RrrGyrrx',
  'xxxGyxxx',
  'Rrrrrrrx',
  'xxxxxxxx',
])
export const bugJar = left(0, 14, [
  '.ooooq.',
  'wsssssz',
  'w.r.r.s',
  'wrIrIrs',
  'w.rxr.s',
  'w.r.r.s',
  'wszzzzz',
])
export const lightning = left(0, 11, [
  '...gg.',
  '..ggy.',
  '.ggy..',
  'ggggyy',
  '..gyY.',
  '.gyY..',
  '.yY...',
  'gY....',
], { cls: 'glow' })
export const gear: Prop = c => c.art(0, 11, [
  '..S.s..',
  '.SSsss.',
  'SSzzzss',
  '.sz.zs.',
  'sszzzsz',
  '.sssss.',
  '..s.z..',
], { cls: 'spin' })
export const statusTile = left(0, 15, [
  'jjkkkkkK',
  'jEekGgkK',
  'jefkgykK',
  'jkkkkkkK',
  'jTttdkkK',
  'jkkkkkkK',
  'KKKKKKKK',
])
export const webPage = left(0, 17, [
  'jjjkkkkK',
  'jrgekkkK',
  'PPPPPPpi',
  'PBBbbPpi',
  'PPPPPPpi',
  'PzzzzPpi',
  'PzzzPPpi',
  'iiiiiiii',
])
export const tablet = left(0, 14, [
  'SSssszz.',
  'SssssszZ',
  'SzKszKzZ',
  'SssssszZ',
  'SzzKszzZ',
  'SssssszZ',
  'SzKzzszZ',
  '.zzzzzZ.',
])
export const stoneWheel: Prop = c => c.art(0, 14, [
  '..SSss..',
  '.Ssssssz',
  'SsszzssZ',
  'SszKKzsZ',
  'SszKKzsZ',
  'ssszzszZ',
  '.sssszZ.',
  '..zzZZ..',
], { cls: 'spin' })
export const pawPrint = left(0, 15, [
  'PPPPPpi',
  'PqPqPpi',
  'PqPqPqi',
  'PPPPPqi',
  'PPqqPpi',
  'PqqqqPi',
  'PPqqPpi',
  'iiiiiii',
])
export const football = left(0, 16, [
  '..wwv..',
  '.wKKwv.',
  'wwKKwvQ',
  'wKwwKKQ',
  'vKwwKKQ',
  '.vwwvQ.',
  '..QQQ..',
])
export const mug: Prop = both(left(0, 16, [
  'TTtttd.',
  'TtwttdD',
  'TtwttdD',
  'Tttttd.',
  '.dddD..',
]), left(1, 12, [
  '.w.v',
  'w.v.',
  '.w.v',
], { cls: 'steam' }))
export const closedBook = left(0, 15, [
  'TTttttd',
  'TtwwwtD',
  'TttttTD',
  'TtttttD',
  'TtttttD',
  'dPPppiD',
  'DDDDDDD',
])
export const kanban = left(0, 14, [
  'zzzzzzzz',
  'PRrPBbPi',
  'PrxPbnPi',
  'PPPPPPPi',
  'PEePPPPi',
  'PefPGgPi',
  'PPPPgyPi',
  'iiiiiiii',
])
export const letterBubble = left(0, 10, [
  '.PPPPPp.',
  'PPPKPPPi',
  'PKKKKKPi',
  'PPKPKPPi',
  'PPPKPPPi',
  'PKKPKKPi',
  '.iiiiii.',
  '.....ii.',
])
export const musicNote = left(0, 12, [
  '..TTttt',
  '..Tt..d',
  '..Tt..d',
  '..Tt..d',
  'TTttTtd',
  'Tttdttd',
  '.dd..dD',
])
export const lockShield = left(0, 12, [
  'SSSssssz',
  'STTtttdz',
  'STtGGtdz',
  'STG..gdz',
  'STGggydz',
  '.SGgyyz.',
  '..Sddz..',
  '...sz...',
])
export const giftBox = left(0, 16, [
  '..GG.gg.',
  '...Ggg..',
  'TTtGgtdd',
  'TttGytdd',
  'GGGGgyyy',
  'TttGytdD',
  'dddGYdDD',
])

// --- in front or behind ---------------------------------------------------

/** A laptop on the lap, the inner legs typing on it. */
export const laptop: Prop = c => {
  c.art(9, 16, [
    'SSSSSSSSSSSS',
    'Ssssssssssss',
    'SssssTtsssss',
    'SssssTtsssss',
    'Sssssssssssz',
    'szzzzzzzzzzz',
    'zzzzzzzzzzZZ',
  ])
  c.box(11, 20, 2, 3, 'l', 'tapa')
  c.box(17, 20, 2, 3, 'l', 'tapb')
}
export const gamepad: Prop = c =>
  c.art(8, 15, [
    '.jjjkkkkkkkKK.',
    'jjkjkkkkkkrkKK',
    'jkjjjkkkkGkBkK',
    'jkkjkkkkkkekKK',
    'jkkkkKKKKkkkkK',
    'jkkK......KkkK',
    '.KK........KK.',
  ])
/** A bar of redaction held across the body. */
export const censorBar: Prop = c =>
  c.art(3, 15, [
    'TtkkkkkkkkkkkkkkkkkkkkdD',
    'TtkwkwkkwkwkkwkwkkwkwkdD',
    'TtkkwkkkkwkkkkwkkkkwkkdD',
    'TtkwkwkkwkwkkwkwkkwkwkdD',
    'TtKKKKKKKKKKKKKKKKKKKKdD',
  ])
export const spectacles: Prop = c => c.art(8, 11, [
  'KKKK......KKKK',
  'KwIKKKKKKKKwIK',
  'KwIK......KwIK',
  'KKKK......KKKK',
])
export const roundGlasses: Prop = c => c.art(8, 11, [
  '.gg........gg.',
  'g..gggggggg..g',
  'g..g......g..g',
  '.gg........gg.',
])
export const eyePatch: Prop = c => {
  c.art(7, 10, [
    'KKKKKKK.........',
    '......KKKKKKKKK.',
    '...........KKKK.',
    '...........KKKK.',
    '............KK..',
  ])
}
export const monocle: Prop = c => {
  c.art(17, 11, [
    '.gggg.',
    'g....g',
    'g....g',
    '.gggg.',
  ])
  c.box(22, 15, 1, 5, 'y')
}
/** Binoculars up to the eyes. */
export const binoculars: Prop = c =>
  c.art(7, 10, [
    '.jjkkk....jjkkk.',
    'jkkkkkK..jkkkkkK',
    'jCCccmKkkjCCccmK',
    'jCwccmKkkjCwccmK',
    'jCccmmKkkjCccmmK',
    'jkkkkkK..jkkkkkK',
    '.KKKKK....KKKKK.',
  ])
/** The boom of a headset's microphone. */
export const microphone: Prop = c => c.art(4, 15, [
  'k.....',
  'kkkkj.',
  '...jrr',
])
export const bowTie: Prop = c => c.art(11, 18, [
  'Tt....td',
  'ttTttdtd',
  'td....dD',
])
export const necktie: Prop = c => c.art(13, 16, [
  'Tttd',
  '.td.',
  '.Td.',
  '.td.',
  'Tttd',
  '.dd.',
])
export const bandAid: Prop = c => c.art(11, 17, [
  '.PPppppi',
  'PPpiipii',
  '.ppppii.',
])
export const starBadge: Prop = c => c.art(9, 17, [
  '.G.',
  'Ggy',
  '.y.',
])
export const chestStar: Prop = c => c.art(12, 16, [
  '..Gg..',
  'GGGggy',
  '.Gggy.',
  '.g..y.',
])
export const hiVis: Prop = c => {
  c.art(7, 16, [
    'AAa..........aXX',
    'AAaa........aaXX',
    'SSSSsssssssszzzz',
    'AAaaaaaaaaaaaaXX',
    'SSSSsssssssszzzz',
    'aaaaaaaaaaaaaXXX',
  ], { map: { A: '#EDF58A', a: '#CBDD45', X: '#98A92E' } })
}
export const jersey: Prop = c => c.art(7, 16, [
  'TTt..........tdd',
  'TTttttwwttttttdd',
  'TttttwwwttttttdD',
  'TttttttwttttttdD',
  'TtttttwwwtttttdD',
  'dddddddddddddddD',
])
export const apron: Prop = c => c.art(9, 16, [
  '.w........v.',
  '.wwwwwwwwvv.',
  'wwwwwwwwwwvv',
  'wwwTttdwwwvv',
  'wwwttddwwwvQ',
  'vvvvvvvvvvQQ',
])
export const labCoat: Prop = c => c.art(7, 16, [
  'ww............vv',
  'wwww........vvvQ',
  'wwwwwvTtdvwwvvvQ',
  'wwwwwwvtvwwwwvvQ',
  'wwwwwwwvwwwwwvvQ',
  'vvvvvvvvvvvvvvQQ',
])
export const scarf: Prop = both(c => c.art(7, 17, ['TtttttttttttttdD', '.dtttttttttttdD.']), c => c.art(19, 19, [
  'Ttd.',
  'ttd.',
  '.ttd',
], { cls: 'wave' }))
export const sash: Prop = c => c.art(7, 15, [
  'TTt.............',
  'TtttT...........',
  '.TttttTt........',
  '...dtttttTt.....',
  '......dttttttT..',
  '.........ddttttd',
  '.............ddD',
])
/** A copy of the crab stepping out from behind it. */
export const twin: Prop = c => {
  c.box(3, 6, 16, 12, 't')
  c.box(3, 6, 16, 1, 'T')
  c.box(3, 6, 1, 12, 'T')
  c.box(5, 8, 2, 2, 'I')
  c.box(0, 10, 3, 3, 't')
  c.box(3, 18, 2, 5, 'd')
}
export const capeIn = (ramp: Ramp): Prop => c =>
  c.art(4, 9, [
    '.01................23.',
    '011................223',
    '0111..............2223',
    '0111..............2223',
    '0111..............2223',
    '0111..............2223',
    '00111............22233',
    '00111............22233',
    '001111..........222233',
    '001111..........222233',
    '0011111........2222233',
    '0011111........2222233',
    '001111..........222233',
    '.0111............2233.',
  ], { ramp })
/** A speckle of freckles, a belt, a heart: what tells two of one role apart. */
export const freckles: Prop = c => c.art(8, 16, ['L.L........L.L', '.L..........L.'])
export const belt: Prop = c => c.art(7, 19, ['TTttttGGggttttdd', 'ddddddgyyyddddDD'])
export const heart: Prop = c => c.art(9, 17, [
  'r.r',
  'rrr',
  '.x.',
])
export const pocket: Prop = c => c.art(17, 17, [
  'TTtd',
  'Tttd',
  'dddD',
])

export const stampedSeal = raised(23, 0, [
  '..GGg..',
  '.GGggy.',
  'GGeggfy',
  'GeEgefy',
  'GgeEefy',
  '.ggefy.',
  '..ggy..',
  '..Rrx..',
  '.RR.xx.',
  '.R...x.',
])
export const tsFlag: Prop = both(raised(24, 0, [
  'S',
  's',
  's',
  's',
  's',
  's',
  's',
  's',
  's',
  'z',
]), c => c.art(25, 0, [
  'EEeee',
  'Eweee',
  'Eewew',
  'eeewf',
  'eefff',
], { cls: 'wave' }))
export const lightningUp = raised(24, 0, [
  '...GG.',
  '..GGg.',
  '.GGg..',
  'GGgggg',
  '..Ggy.',
  '.Ggy..',
  '.gy...',
  'Gy....',
  '......',
])

export const brassMagnifier = magnifier(GOLD)
export const steelMagnifier = magnifier(STEEL)
export const tanMagnifier = magnifier(TAN)

// --- savvy-flow: the marching band's instruments ---------------------------

/** The band's coat: two rows of gold buttons and a collar in the tier's colour. */
export const bandCoat: Prop = c => {
  c.art(9, 15, [
    'TTttttttttdd',
    '..G......g..',
    '............',
    '..g......y..',
  ])
}

/** heavy: a sousaphone, its bell rising behind the head. Worn at the back, so it stays still. */
export const sousaphone: Prop = c => {
  c.art(16, 0, [
    '...GGGGgg...',
    '.GGGgggggyy.',
    'GGgYYYYYYgyy',
    'GgYKKKKKKYgy',
    'GgYKKKKKKYgy',
    'GgYKKKKKKYgy',
    '.gyYYYYYYyy.',
    '..gyyyyyyy..',
    '....Ggy.....',
    '....Ggy.....',
  ])
}

/** The sousaphone's coil, worn across the body, and its valves. */
export const sousaphoneCoil: Prop = c => {
  c.art(7, 11, [
    '...............Gg',
    '.............GGgy',
    '...........GGgy..',
    '.........GGgy....',
    '.......GGgy......',
    '.....GGgy........',
    '...GGgy..........',
    '.GGgy............',
    'Ggy..............',
  ])
  c.art(17, 15, [
    'S.S.S',
    'z.z.z',
    'GgGgy',
  ], { cls: 'tapa' })
}

/** light: a piccolo across the claws, and the notes it sends up. */
export const piccolo: Prop = c => {
  c.art(12, 15, [
    'kSSSSSSSSSSSSSSSSz',
    'kszKzzKzzKzzKzzzzZ',
  ])
  c.art(23, 1, [
    '.tT',
    '.t.',
    'tt.',
    'td.',
  ], { cls: 'hop' })
  c.art(26, 5, [
    '.Td',
    '.t.',
    'tt.',
    'td.',
  ], { cls: 'blink' })
}

/** medium: a fanfare trumpet held high, its banner in the tier's colour. */
export const fanfare: Prop = both(
  raised(21, 0, [
    '......GGG',
    '......GgY',
    '.....Ggy.',
    '....Ggy..',
    '...Ggy...',
    '..Ggy....',
    '.Ggy.....',
    'Sgy......',
  ]),
  c => c.art(22, 4, [
    'gTTttg',
    '.TTttd',
    '.TtGtd',
    '.Tttdd',
    '.tdddd',
    '.g.g.g',
  ], { cls: 'wave' }),
)

/** careful: a snare drum at the front, a stick raised in each claw. */
export const snareDrum: Prop = c => {
  c.art(8, 16, [
    'SSSSSSSSSSSSSz',
    'swwwwwwwwwwwvz',
    'SSSSSSSSSSSSSz',
    'TtgttgttgttgtD',
    'TgttgttgttgttD',
    'zzzzzzzzzzzzzZ',
  ])
  c.art(0, 8, [
    'PP...',
    'POo..',
    '.Ooq.',
    '..Ooq',
    '...oq',
  ], { cls: 'tapa' })
  c.art(25, 8, [
    '...PP',
    '..oOP',
    '.qoO.',
    'qoO..',
    'qo...',
  ], { cls: 'tapb' })
}

/** fable: the drum major's mace, a gold orb on a staff wound with the tier's cord. */
export const mace: Prop = c => {
  c.art(25, 0, [
    '.Gg.',
    'GGgy',
    'Ggyy',
    '.yY.',
  ], { cls: 'it' })
  c.art(26, 4, [
    'St',
    'Sz',
    'tz',
    'Sz',
    'St',
    'Sz',
    'tz',
    'Sz',
    'St',
    'Sz',
    'tz',
    'Sz',
    'St',
    'Sz',
    'tz',
    'Sz',
    'gy',
  ], { cls: 'it' })
}
