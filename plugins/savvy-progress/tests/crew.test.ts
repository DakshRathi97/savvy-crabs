import { expect, mock, test } from 'claude-code/testing'
import type { Engine } from 'claude-code/testing'
import type { On } from 'claude-code'

import { ACCENTS, ANY_HATS, CREW, ROLES } from '../hooks/crabs/crew'
import { CLAY, GRID_H, GRID_W, strict } from '../hooks/crabs/pixels'
import { drawRole, roleOf } from '../hooks/crabs/roles'
import { CAP_NAMES, CRAB_COLUMNS, crabRows } from '../hooks/crabs/terminal'

const PLUGIN = 'savvy-progress'
const INK = '#1F1E1D'
const LIGHT = ['#FFFFFF', '#FAF9F5']
const DARK = ['#1F1E1D', '#262624']

// The names Claude Code 2.1.333 itself registers: built in, then the official marketplace's.
const BUILT_IN = ['general-purpose', 'claude', 'Explore', 'Plan', 'claude-code-guide', 'statusline-setup', 'web-fetch', 'fork', 'teammate', 'workflow-subagent', 'worker', 'comment-thread-analyst']
const CAVE = ['cavecrew-investigator', 'cavecrew-builder', 'cavecrew-reviewer']
const MARKETPLACE: Readonly<Record<string, readonly string[]>> = {
  'agent-sdk-dev': ['agent-sdk-verifier-py', 'agent-sdk-verifier-ts'],
  'champion-kit': ['repo-scout'],
  'claude-security': [
    'attack-surface-redactor', 'attack-surface-stage', 'attack-surface-verifier', 'claude-security', 'explore', 'finding-explainer', 'patch-generator', 'patch-verifier',
    'scan-component-researcher', 'scan-context', 'scan-inventory', 'scan-loader', 'scan-path-checker', 'scan-redactor', 'scan-researcher', 'scan-sheet-researcher', 'scan-verifier',
  ],
  'code-modernization': ['architecture-critic', 'business-rules-extractor', 'legacy-analyst', 'scaffolder', 'security-auditor', 'test-engineer', 'uplift-migrator', 'version-delta-analyst'],
  'code-simplifier': ['code-simplifier'],
  'feature-dev': ['code-architect', 'code-explorer', 'code-reviewer'],
  hookify: ['conversation-analyzer'],
  'math-proof': ['math-proof-judge', 'math-proof-worker', 'math-proof-worker-deep'],
  'plugin-dev': ['agent-creator', 'plugin-validator', 'skill-reviewer'],
  'pr-review-toolkit': ['code-reviewer', 'code-simplifier', 'comment-analyzer', 'pr-test-analyzer', 'silent-failure-hunter', 'type-design-analyzer'],
}
const PLUGINS = Object.entries(MARKETPLACE).flatMap(([p, names]) => names.map(n => `${p}:${n}`))
const CUSTOM = ['my-agent', 'acme:helper-bot', 'zebra', 'constructor', '__proto__', '', 'ñandú 42']
const ROLE_SAMPLES = ROLES.map(r => r.words[0] ?? '')
const SAVVY = ['savvy-fable', 'savvy-heavy', 'savvy-careful', 'savvy-medium', 'savvy-light']
const DRAWN = [...BUILT_IN, ...CAVE, ...SAVVY, ...PLUGINS, 'main']

type Box = { x: number; y: number; w: number; h: number; c: string }
const clay = (f: (x: number, y: number, w: number, h: number, c: string, cls?: string) => void, arm = 0, cls?: string): void => {
  f(7, 10, 16, 12, CLAY)
  f(3, 14, 4, 4, CLAY)
  f(23, 14 + arm, 4, 4, CLAY, cls)
  f(9, 12, 2, 2, INK)
  f(19, 12, 2, 2, INK)
}
const boxes = (type: string): Box[] => {
  const out: Box[] = []
  const look = roleOf(type)
  strict.rowLengths = true
  expect(drawRole(look.key, (x, y, w, h, c) => out.push({ x, y, w, h, c }), look.color, clay)).toBe(true)
  return out
}
// What is on the grid in the end, later boxes over earlier ones.
const grid = (list: readonly Box[]): string[] => {
  const g = Array.from({ length: GRID_W * GRID_H }, () => '')
  for (const b of list) for (let y = b.y; y < b.y + b.h; y++) for (let x = b.x; x < b.x + b.w; x++) g[y * GRID_W + x] = b.c
  return g
}
const bare = grid([]).map((_, i) => {
  const x = i % GRID_W
  const y = Math.floor(i / GRID_W)
  return x >= 7 && x < 23 && y >= 10 && y < 26
})
const luminance = (hex: string): number => {
  const [r = 0, g = 0, b = 0] = [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16) / 255).map(c => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4))
  return 0.2126 * r + 0.7152 * g + 0.0722 * b
}
const contrast = (a: string, b: string): number => {
  const [hi = 0, lo = 0] = [luminance(a), luminance(b)].sort((p, q) => q - p)
  return (hi + 0.05) / (lo + 0.05)
}

test('crew: every built-in and official plugin agent has a costume of its own', async () => {
  expect(PLUGINS).toHaveLength(45)
  for (const type of DRAWN) expect([type, roleOf(type).key]).toEqual([type, `own-${type}`])
  // The cave crew and savvy-flow's band also when a plugin brings them.
  expect(roleOf('caveman:cavecrew-builder').key).toBe('own-cavecrew-builder')
  expect(roleOf('savvy-flow:savvy-light').key).toBe('own-savvy-light')
  // Two plugins ship a code-reviewer and a code-simplifier: each has its own.
  expect(roleOf('feature-dev:code-reviewer').key).not.toBe(roleOf('pr-review-toolkit:code-reviewer').key)
  expect(roleOf('code-simplifier:code-simplifier').key).not.toBe(roleOf('pr-review-toolkit:code-simplifier').key)
  expect(CREW).toHaveLength(DRAWN.length)
})

test('crew: every drawing is whole and stays on the grid', async () => {
  for (const type of [...DRAWN, ...ROLE_SAMPLES, ...CUSTOM]) {
    const out = boxes(type).filter(b => b.x < 0 || b.y < 0 || b.x + b.w > GRID_W || b.y + b.h > GRID_H)
    expect([type, out]).toEqual([type, []])
  }
})

test('crew: no two drawn crabs look alike, in colour or in outline', async () => {
  const types = [...DRAWN, ...ROLE_SAMPLES]
  const grids = types.map(t => grid(boxes(t)))
  for (let a = 0; a < types.length; a++) {
    for (let b = a + 1; b < types.length; b++) {
      const p = grids[a] ?? []
      const q = grids[b] ?? []
      const differ = p.filter((c, i) => c !== q[i]).length
      const outline = p.filter((c, i) => (c === '') !== (q[i] === '')).length
      // A few dozen pixels apart, some of them in the silhouette itself.
      if (differ < 24 || outline < 6) throw new Error(`${types[a]} and ${types[b]}: ${differ} pixels apart, ${outline} in outline`)
    }
  }
})

test('crew: no one wears only the bare crab, and each stands out on light and dark', async () => {
  for (const type of [...DRAWN, ...ROLE_SAMPLES, ...CUSTOM]) {
    const g = grid(boxes(type))
    const worn = g.map((c, i) => ({ c, i })).filter(({ c, i }) => c.startsWith('#') && c !== CLAY && !bare[i])
    for (const backs of [LIGHT, DARK]) {
      const seen = worn.filter(({ c }) => backs.every(b => contrast(c, b) >= 1.5)).length
      if (seen < 14 || seen / worn.length < 0.6) throw new Error(`${type} on ${backs[0]}: ${seen} of ${worn.length} pixels stand out`)
    }
  }
})

test('crew: accents read on light and dark alike', async () => {
  for (const c of [...new Set([...ACCENTS, ...DRAWN.map(t => roleOf(t).color)])]) {
    for (const back of [...LIGHT, ...DARK]) if (contrast(c, back) < 3) throw new Error(`${c} on ${back}: ${contrast(c, back).toFixed(2)}`)
  }
})

test('crew: in the terminal each has its own symbol and colour, one column wide', async () => {
  const marks = DRAWN.map(t => `${roleOf(t).glyph} ${roleOf(t).color}`)
  expect(new Set(marks).size).toBe(marks.length)
  const glyphs = [...DRAWN.map(t => roleOf(t).glyph), ...ROLES.map(r => r.glyph), ...ANY_HATS.map(h => h.glyph)]
  for (const g of glyphs) {
    if ([...g].length !== 1 || /\p{Extended_Pictographic}|\p{Emoji_Presentation}|\p{M}/u.test(g) || (g.codePointAt(0) ?? 0) > 0xffff) throw new Error(`symbol ${g}`)
  }
})

test('crew: a terminal crab is four rows of nine columns, whatever it wears', async () => {
  for (const cap of CAP_NAMES) {
    const rows = crabRows(cap, '#3680CA', 0)
    expect([cap, rows.map(runs => runs.reduce((n, [text]) => n + [...text].length, 0))]).toEqual([cap, Array(4).fill(CRAB_COLUMNS)])
    expect(rows.flat().some(run => run.includes('accent'))).toBe(false)
    // Walking moves the legs and nothing else.
    expect(crabRows(cap, '#3680CA', 1).slice(0, 3)).toEqual(rows.slice(0, 3))
  }
})

const INFERRED: readonly (readonly [name: string, role: string])[] = [
  ['designer', 'designer'], ['ui-designer', 'designer'], ['brand_designer', 'designer'], ['acme:ux-expert', 'designer'],
  ['developer', 'developer'], ['frontend-developer', 'developer'], ['python-pro', 'developer'], ['engineer', 'developer'], ['codeWriter', 'writer'],
  ['test-engineer', 'tester'], ['qa', 'tester'], ['code-reviewer', 'reviewer'], ['security-engineer', 'security'],
  ['technical-writer', 'writer'], ['api-documenter', 'writer'], ['data-engineer', 'data'], ['sql-expert', 'data'],
  ['devops-engineer', 'devops'], ['market-researcher', 'researcher'], ['debugger', 'fixer'], ['performance-engineer', 'performance'],
  ['product-manager', 'planner'], ['task-coordinator', 'conductor'], ['translator', 'translator'], ['seo-specialist', 'marketer'],
  ['customer-support', 'support'], ['legal-advisor', 'legal'], ['finance-bot', 'finance'], ['meeting-notes', 'scribe'],
  ['video-editor', 'writer'], ['game-designer', 'designer'], ['ios-developer', 'mobile'], ['ml-engineer', 'ai'], ['web-scraper', 'web'], ['code-tutor', 'teacher'],
]
test('roles: an agent anyone adds is dressed by what its name says it does', async () => {
  for (const [name, role] of INFERRED) expect([name, roleOf(name).key.replace(/-\d+$/, '')]).toEqual([name, `role-${role}`])
  // Words are read whole: `smart` is no artist, `latest` no tester, `paint` no AI.
  for (const name of ['smart', 'latest', 'paint', 'said', 'mimic']) expect([name, roleOf(name).key.startsWith('any-')]).toEqual([name, true])
})

test('roles: the same name always looks the same, and two of one role differ', async () => {
  for (const type of CUSTOM) expect(boxes(type)).toEqual(boxes(type))
  expect(grid(boxes('ui-designer'))).not.toEqual(grid(boxes('brand-designer')))
  expect([roleOf('designer').color, roleOf('Developer').color]).toEqual(['#D15353', '#866BD8'])
  const many = Array.from({ length: 300 }, (_, i) => `thing-${i}`)
  const looks = new Set(many.map(t => `${roleOf(t).key} ${roleOf(t).color}`))
  expect(looks.size > 250).toBe(true)
})

// --- in the panel itself ---------------------------------------------------

const ALL = [...DRAWN.filter(t => t !== 'main'), 'savvy-flow:savvy-heavy', ...ROLE_SAMPLES, ...CUSTOM]
const pane = (bodyColumns: number) => ({ title: '', isFocused: false, bodyColumns, placement: 'dock', scroll: { offset: 0, bodyRows: 30 }, view: {} }) as const

const crowd = async ($: Engine, on: On) => {
  mock.clock(on, { now: 1_000_000 })
  on('ui.open', () => ({ value: { isPlaced: true } }))
  let n = 0
  on('agent.spawn', () => ({ model: 'claude-opus-5-5', agentId: `a${n++}` }))
  for (const [i, type] of ALL.entries()) {
    await $.agent.spawn({ tool_use_id: `t${i}`, prompt: 'p', description: `Job ${i}.`, subagentType: type, provider: 'engine', parentModel: 'claude-opus-5-5', background: false, fork: type === 'fork' } as never)
  }
}

test('panel: the desktop draws every kind of agent in its costume, walking', async ($, on) => {
  await crowd($, on)
  const ui = await $.ui.mount({ plugin: PLUGIN, surface: 'desktop', component: 'Pane', requestId: 'savvy-agents', props: pane(60) })
  const rows = (await ui.findAll({ type: 'Svg' })).map(el => String(el.props.source)).filter(r => r.includes('class="c-'))
  const drawn = new Map<string, string>()
  for (const [i, type] of ALL.entries()) {
    const row = rows.find(r => r.includes(`>Job ${i}.<`)) ?? ''
    const worn = /<g class="c-([a-z]+) run">/.exec(row)?.[1]
    expect([type, worn]).toEqual([type, 'role'])
    expect(row.length < 131_072).toBe(true)
    drawn.set(type, /<g class="bd">(.*)<\/g><\/g>/.exec(row)?.[1] ?? '')
  }
  // As drawn, no two kinds share a picture (one tier by two names is one kind).
  const kinds = [...drawn].filter(([t]) => t !== 'savvy-flow:savvy-heavy')
  expect(new Set(kinds.map(([, d]) => d)).size).toBe(kinds.length)
  await ui.unmount()
})

test('panel: the one-line view of a crowd is within what an image may hold', async ($, on) => {
  await crowd($, on)
  const ui = await $.ui.mount({ plugin: PLUGIN, surface: 'desktop', component: 'Pane', requestId: 'savvy-agents', props: { ...pane(112), placement: 'widget' } })
  const [line] = await ui.findAll({ type: 'Svg' })
  const size = String(line?.props.source).length
  if (!line || size > 110_000) throw new Error(`${size} characters`)
  expect(await ui.findAll({ type: 'Button' })).toHaveLength(0)
  await ui.unmount()
})

test('panel: a terminal with room draws crabs, a narrow one their symbols', async ($, on) => {
  await crowd($, on)
  const wide = await $.ui.mount({ plugin: PLUGIN, surface: 'terminal', component: 'Pane', requestId: 'savvy-agents', props: pane(60) })
  expect(await wide.findAll({ type: 'Text', text: /^▝▜█████▛▘$/ })).not.toHaveLength(0)
  await wide.unmount()
  const narrow = await $.ui.mount({ plugin: PLUGIN, surface: 'terminal', component: 'Pane', requestId: 'savvy-agents', props: pane(30) })
  expect(await narrow.findAll({ type: 'Text', text: /▝▜█████▛▘/ })).toHaveLength(0)
  expect(await narrow.find({ type: 'Text', text: /^Job 0\.$/ })).toBeDefined()
  await narrow.unmount()
  // Letters are not of one width in the editor: no block characters there.
  const editor = await $.ui.mount({ plugin: PLUGIN, surface: 'vscode', component: 'Pane', requestId: 'savvy-agents', props: pane(60) })
  expect(await editor.findAll({ type: 'Text', text: /▝▜█████▛▘/ })).toHaveLength(0)
  await editor.unmount()
})
