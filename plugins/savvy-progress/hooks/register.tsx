import { atom, read, update } from 'claude-code'
import type { EngineInterface, Register } from 'claude-code'

import type { AgentRun, Flow, MainRun, Panel, Phase, PlannedTask, TaskItem } from '../types'
import { CRAB_BOX, CRAB_SCALE, SMALL_SCALE, accentOf, capOf, costumeOf, crab, glyphOf, motion, tierCostume } from './crabs/draw'
import { CLAY, INK } from './crabs/pixels'
import { CRAB_COLUMNS, crabRows } from './crabs/terminal'
import { TIER_COLOR, colorOf, tierOf } from './crabs/tiers'
import { costOf, modelName, windowOf } from './pricing'
import { STRINGS } from './strings'
import { applyCall, currentOf, doingOf, doneOf, isNewList, isReporting, named, stepLine, toolName } from './tasks'
import type { Usage } from './pricing'
import type { Lang } from './strings'

const flow = atom({ plugin: 'savvy-progress', key: 'flow' } as const, null)
const agents = atom({ plugin: 'savvy-progress', key: 'agents' } as const, [])
const panel = atom({ plugin: 'savvy-progress', key: 'panel' } as const, {
  isCompact: false,
  isDoneCollapsed: false,
  autoOpenedFor: '',
})
const now = atom({ plugin: 'savvy-progress', key: 'now' } as const, 0)
const main = atom({ plugin: 'savvy-progress', key: 'main' } as const, null)
const tasks = atom({ plugin: 'savvy-progress', key: 'list' } as const, { items: [], touchedAt: 0, isHidden: false })

const TOOL = 'mcp__savvy-progress__progress'
const STEP_TOOL = 'mcp__savvy-progress__step'
// Added to the end of each savvy worker's brief. Their system prompt words step
// reporting as a condition ("if the step tool appears among your tools") and they
// skip it even with the tool listed; the same request in the brief is followed.
const STEP_BRIEF = `

Progress reporting: before any other work, call \`${STEP_TOOL}\` with \`total\` (your plan in 3-8 steps) and \`done: 0\`; call it again with \`done\` and a few-word \`note\` as each step finishes. It only draws a progress bar.`
// The same request for any other subagent. It takes no turn of its own, and one whose
// tools are a fixed few says its steps in the text it writes between them instead.
const STEP_LINE = 'open the text you write before a tool call with a line such as \`[1/4] Reading the parser\` (which step of how many, and what it is) as each step begins'
const STEP_END = 'Never mention any of it in your final answer, and skip it if you can answer at once.'
const STEP_BRIEF_ANY = `

Progress reporting, for a bar the user watches: split the task into 2-8 steps. If the tool \`${STEP_TOOL}\` is among your tools, call it beside your first other tool call with \`total\`, \`done: 0\` and a few-word \`note\`, again with \`done\` and \`note\` as each step finishes, always beside another tool call, and once more when all are done. If it is not, ${STEP_LINE}. ${STEP_END}`
const STEP_BRIEF_TEXT = `

Progress reporting, for a bar the user watches: split the task into 2-8 steps and ${STEP_LINE}. ${STEP_END}`
// Built-in agents whose tools are a fixed few, the step tool not among them.
const TEXT_STEP_TYPES: readonly string[] = ['web-fetch', 'claude-code-guide']
const NO_STEP_TYPES: readonly string[] = ['statusline-setup', 'comment-thread-analyst']
const briefOf = (type: string): string => (NO_STEP_TYPES.includes(type) ? '' : TEXT_STEP_TYPES.includes(type) ? STEP_BRIEF_TEXT : STEP_BRIEF_ANY)
// How long a finished flow the mod followed by itself stays on the band.
const LINGER_MS = 30_000
const PANE = 'savvy-agents'
const PHASES: readonly Phase[] = ['plan', 'design', 'delegate', 'review', 'close']
const TIERS: readonly string[] = ['fable', 'heavy', 'careful', 'medium', 'light']
// The tools' schemas are advice to the model, not a check: what a call may ask
// the band and the panel to draw is bounded here.
const MAX_TASKS = 200
const MAX_AFTER = 20
const MAX_TITLE = 120
const ACCENT = '#8f8cf4'
const DONE = '#5fbf8f'
const FAILED = '#D0453F'

type ProgressInput = {
  title?: string
  total?: number
  done?: number
  phase?: Phase
  finished?: boolean
  tasks?: { title?: string; tier?: string; after?: number[] }[]
}

// ---------------------------------------------------------------------------
// Language: the `language` option, else Claude Code's `language` setting, else the
// process locale; English when nothing says Hebrew or Russian.

// Module scope is fine here: session.start sets it again on every (re)load.
let lang: Lang = 'en'
// The `band` option: whether the band follows work nobody reports.
let isFollowing = true
const tr = () => STRINGS[lang]

// Hebrew draws every row mirrored: crab and title on the right, numbers on the left.
const isRtl = () => lang === 'he'

// Tier and effort words as shown; anything unknown shows as it came.
const tierWord = (tier: string): string => (tr().tier as Record<string, string>)[tier] ?? tier
const effortWord = (effort: string): string => (tr().effort as Record<string, string>)[effort] ?? effort

const isRussian = (v: unknown): boolean => typeof v === 'string' && /^(ru|russian|рус)/i.test(v.trim())
const isHebrew = (v: unknown): boolean => typeof v === 'string' && /^(he|iw|hebrew|עברית)/i.test(v.trim())
const langOf = (v: unknown): Lang => (isHebrew(v) ? 'he' : isRussian(v) ? 'ru' : 'en')

async function detectLang($: EngineInterface, option: unknown): Promise<Lang> {
  if (option === 'en' || option === 'ru' || option === 'he') return option
  try {
    const settings = (await $.settings.read()) as Record<string, unknown>
    if (typeof settings.language === 'string' && settings.language.trim()) return langOf(settings.language)
  } catch {
    // No settings: fall through to the locale.
  }
  const locale = (await $.env.get('LC_ALL')) || (await $.env.get('LC_MESSAGES')) || (await $.env.get('LANG'))
  return langOf(locale)
}

const blank = (): Flow => ({
  title: 'savvy-flow',
  total: 0,
  done: 0,
  running: 0,
  phase: 'plan',
  isFinished: false,
  tasks: [],
})

// A report never carries on a flow the band only followed.
const isNewFlow = (prev: Flow | null, input: ProgressInput): boolean =>
  !prev || prev.source !== undefined || prev.isFinished || (input.title !== undefined && clip(input.title.trim(), MAX_TITLE) !== prev.title)

// Only a known tier is kept: the name is later a key into the tier tables.
const tierName = (v: string): string => {
  const t = v.replace(/^savvy-/, '').trim().toLowerCase()
  return TIERS.includes(t) ? t : ''
}

const cleanTasks = (tasks: ProgressInput['tasks']): PlannedTask[] | undefined =>
  tasks
    ?.filter(t => t.title?.trim())
    .slice(0, MAX_TASKS)
    .map(t => ({
      title: (t.title ?? '').trim(),
      tier: tierName(t.tier ?? ''),
      after: (t.after ?? []).filter(n => Number.isInteger(n) && n > 0).slice(0, MAX_AFTER),
    }))

const merge = (prev: Flow | null, input: ProgressInput, at: number): Flow => {
  // A new title means a new flow: never carry counters over from an earlier one.
  const base: Flow = isNewFlow(prev, input) || !prev ? { ...blank(), since: at } : { ...blank(), ...prev }
  const tasks = cleanTasks(input.tasks) ?? base.tasks
  const total = Math.min(MAX_TASKS, Math.max(0, Math.round(input.total ?? (input.tasks ? tasks.length : base.total))))
  const done = Math.min(total || Infinity, Math.max(0, Math.round(input.done ?? base.done)))
  const phase = input.phase && PHASES.includes(input.phase) ? input.phase : base.phase
  return {
    ...base,
    title: clip(input.title?.trim() || base.title, MAX_TITLE),
    total,
    done,
    phase: input.finished ? 'close' : phase,
    isFinished: input.finished === true,
    tasks,
  }
}

// Over with nothing failed. Followed agents that ended without an answer are over, not done.
const isDone = (f: Flow): boolean => f.isFinished && !f.failed
const barColor = (f: Flow): string => (isDone(f) ? DONE : f.isFinished ? FAILED : ACCENT)

const label = (f: Flow): string => {
  const s = tr()
  if (isDone(f)) return s.done
  if (f.phase === 'plan') return s.plan
  if (f.phase === 'design') return s.design
  const count = f.total ? `${f.done}/${f.total}` : `${f.running} ${s.busy}`
  return `${f.phase === 'review' ? s.review : s.tasks} ${count}${f.failed ? ` · ✗${f.failed}` : ''}`
}

// What the agents have done of tasks not counted yet: a running one by its own steps, one
// that finished but is not accepted almost whole. The bar moves as they work, and only
// an accepted task is full.
const UNCOUNTED = 0.9
const underway = (f: Flow, list: readonly AgentRun[]): number => {
  if (f.source === 'tasks') return 0
  // A reported flow that names its tasks is moved by those alone, not by helpers or
  // runs left from before; one that names none, by the runs since it began.
  const planned = new Set(f.source ? [] : (f.tasks ?? []).map(t => norm(t.title)))
  const mine = list.filter(a => (planned.size ? planned.has(norm(a.description)) : a.startedAt >= (f.since ?? 0)))
  const running = mine.filter(a => a.status === 'running')
  const ended = new Set(mine.filter(a => a.status === 'done' && !running.some(b => norm(b.description) === norm(a.description))).map(a => norm(a.description)))
  const waiting = f.source ? 0 : Math.max(0, ended.size - f.done)
  const steps = running.reduce((sum, a) => sum + (progressOf(a) ?? 0), 0)
  return Math.min(Math.max(0, f.total - f.done), waiting + steps) * UNCOUNTED
}

const ratio = (f: Flow, list: readonly AgentRun[] = []): number =>
  isDone(f) ? 1 : f.total ? Math.min(1, (f.done + underway(f, list)) / f.total) : 0

// Deterministic noise so the dither does not shimmer between redraws.
const noise = (x: number, y: number): number => {
  const s = Math.sin(x * 12.9898 + y * 78.233) * 43758.5453
  return s - Math.floor(s)
}

// The whole row is one SVG: the desktop wraps sibling elements onto new lines,
// so title, bar, percent and the crab live in one drawing; only the count and
// the dismiss are Buttons beside it.
const H = 22
const BAR_H = 16
const CRAB_W = 26
const CELL = 3
const FONT = "-apple-system,BlinkMacSystemFont,'SF Pro Text','Segoe UI',sans-serif"

const xml = (s: string): string =>
  s.replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c] ?? c)

const clip = (s: string, max: number): string => (s.length > max ? s.slice(0, Math.max(1, max - 1)) + '…' : s)

// CJK, fullwidth forms and emoji advance about 1em; at 0.56em a Chinese title was sized at half its width and the bar drew over it.
// 中日韩文字、全角标点和 emoji 约占 1em；按 0.56em 算时中文标题宽度被低估近一半，进度条会压到标题上。
const WIDE =
  /[\u1100-\u115F\u2E80-\u303E\u3041-\u33FF\u3400-\u4DBF\u4E00-\u9FFF\uA960-\uA97F\uAC00-\uD7A3\uF900-\uFAFF\uFE30-\uFE4F\uFF01-\uFF60\uFFE0-\uFFE6\u{1F300}-\u{1FAFF}\u{20000}-\u{3FFFD}]/u

// Rough advance of system UI text, in em; good enough to size the title's slot.
const charEm = (ch: string): number =>
  WIDE.test(ch) ? 1 : /[\s.,:;'|!il1()[\]]/.test(ch) ? 0.3 : /[A-ZА-ЯЁmwшщжюМШЩЖЮ@%]/.test(ch) ? 0.72 : 0.56

const textWidth = (s: string, size: number): number => [...s].reduce((w, ch) => w + charEm(ch) * size, 0)

// Cuts `s` to fit `maxW` pixels, with an ellipsis when it had to cut.
const fitText = (s: string, size: number, maxW: number): string => {
  if (textWidth(s, size) <= maxW) return s
  let out = ''
  for (const ch of s) {
    if (textWidth(out + ch + '…', size) > maxW) break
    out += ch
  }
  return out + '…'
}

const rowSvg = (f: Flow, W: number, isWorking: boolean, list: readonly AgentRun[]): string => {
  // The title takes what it needs, up to 40% of the row; the bar takes the rest.
  const title = fitText(f.title, 13, Math.max(60, W * 0.4))
  const BAR_X = Math.round(16 + textWidth(title, 13) + 12)
  const BAR_W = Math.max(60, W - BAR_X - 46 - CRAB_W)
  const color = barColor(f)
  const y0 = (H - BAR_H) / 2
  const fillW = Math.round(BAR_W * ratio(f, list))
  const runW = f.total ? Math.round((BAR_W * Math.min(f.total, f.done + f.running)) / f.total) : 0
  const dots: string[] = []
  // Positions are worked out left to right; right to left mirrors each box
  // inside the bar (`bx`) and across the row (`rx`). Text is never mirrored.
  const rtl = isRtl()
  const bx = (x: number, w: number): number => (rtl ? BAR_W - x - w : x)
  const rx = (x: number, w: number): number => (rtl ? W - x - w : x)

  // Dithered fill: sparse at the start, dense toward the head.
  const cols = Math.floor(fillW / CELL)
  const rows = Math.floor(BAR_H / CELL)
  for (let c = 0; c < cols; c++) {
    const density = 0.35 + 0.6 * Math.pow(c / Math.max(1, cols), 1.2)
    for (let r = 0; r < rows; r++) {
      if (noise(c, r) < density) dots.push(`<rect class="t${Math.floor(noise(r, c) * 4)}" x="${bx(c * CELL + 1, 2)}" y="${r * CELL + 1}" width="2" height="2"/>`)
    }
  }
  // Handed to workers, not yet accepted: a faint second layer.
  const faint: string[] = []
  for (let c = cols; c < Math.floor(runW / CELL); c++) {
    for (let r = 0; r < rows; r++) {
      if (noise(c + 7, r + 3) < 0.2) faint.push(`<rect class="t${Math.floor(noise(r + 5, c) * 4)}" x="${bx(c * CELL + 1, 1.7)}" y="${r * CELL + 1}" width="1.7" height="1.7"/>`)
    }
  }

  const ticks: string[] = []
  for (let i = 1; i < f.total; i++) {
    const x = Math.round((BAR_W * i) / f.total)
    if (x > fillW + 4) ticks.push(`<rect x="${bx(x, 1.5)}" y="${BAR_H / 2 - 4}" width="1.5" height="8" rx="0.75"/>`)
  }

  const text = label(f)
  const pillW = Math.round(18 + text.length * 6.6)
  const pillX = bx(Math.max(0, Math.min(BAR_W - pillW, fillW - pillW)), pillW)
  const percent = `${Math.round(ratio(f, list) * 100)}%`
  // `direction="rtl"` puts Hebrew words and numbers in reading order; `start` is then the right edge.
  const titleAt = rtl ? `x="${W - 16}" direction="rtl" text-anchor="start"` : 'x="16"'
  const percentAt = rtl ? `x="${CRAB_W + 6}" y="${H / 2 + 4.5}"` : `x="${W - CRAB_W - 6}" y="${H / 2 + 4.5}" text-anchor="end"`
  const crabW = CRAB_BOX * 0.8
  // The session's own crab walks the bar while Claude works.
  const walker = crab(rx(W - CRAB_W + 1, crabW), 0, costumeOf(MAIN), false, isWorking, 0.8, rtl, accentOf(MAIN))

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">
<style>
.t{fill:#1f1f1f}.m{fill:#8a8a8a}.k{fill:#e4e4e2}.tk{fill:#b4b4b0}
@media (prefers-color-scheme: dark){.t{fill:#ececec}.m{fill:#9a9a9a}.k{fill:#2c2c2c}.tk{fill:#5a5a5a}}
/* Pixels twinkle in four out-of-phase groups; a finished bar settles to a slow glow. */
.t0,.t1,.t2,.t3{animation:tw ${f.isFinished ? 3.2 : 2.2}s ease-in-out infinite}
.t1{animation-duration:${f.isFinished ? 3.8 : 2.8}s;animation-delay:-.7s}.t2{animation-duration:${f.isFinished ? 4.4 : 1.9}s;animation-delay:-1.3s}.t3{animation-duration:${f.isFinished ? 3.5 : 3.3}s;animation-delay:-.4s}
@keyframes tw{0%,100%{opacity:1}50%{opacity:${f.isFinished ? 0.8 : 0.3}}}
@media (prefers-reduced-motion: reduce){.t0,.t1,.t2,.t3{animation:none}}
</style>
<defs><clipPath id="c"><rect x="0" y="0" width="${BAR_W}" height="${BAR_H}" rx="${BAR_H / 2}"/></clipPath></defs>
<circle cx="${rtl ? W - 5 : 5}" cy="${H / 2}" r="4" fill="${color}"/>
<text class="t" ${titleAt} y="${H / 2 + 4.5}" font-family="${FONT}" font-size="13" font-weight="500">${xml(title)}</text>
<g transform="translate(${rx(BAR_X, BAR_W)},${y0})">
<rect class="k" width="${BAR_W}" height="${BAR_H}" rx="${BAR_H / 2}"/>
<g clip-path="url(#c)">
<g fill="${color}">${dots.join('')}</g>
<g fill="${color}" opacity="0.45">${faint.join('')}</g>
<g class="tk">${ticks.join('')}</g>
</g>
<rect x="${pillX}" width="${pillW}" height="${BAR_H}" rx="${BAR_H / 2}" fill="${color}"/>
<text x="${pillX + pillW / 2}" y="${BAR_H / 2 + 4}" text-anchor="middle"${rtl ? ' direction="rtl"' : ''} font-family="${FONT}" font-size="11" font-weight="600" fill="#ffffff">${xml(text)}</text>
</g>
<text class="m" ${percentAt} font-family="${FONT}" font-size="12.5" font-variant-numeric="tabular-nums">${percent}</text>
${motion(walker)}${walker}
</svg>`
}

const barText = (f: Flow, width: number, list: readonly AgentRun[]): string => {
  const filled = Math.round(width * ratio(f, list))
  return '█'.repeat(filled) + '░'.repeat(Math.max(0, width - filled))
}

// ---------------------------------------------------------------------------
// Agents panel: every subagent of the session, plus the tasks the flow planned.

const TIER_MODEL: Record<string, [model: string, effort: string]> = {
  fable: ['Fable', 'high'],
  heavy: ['Opus', 'xhigh'],
  careful: ['Opus', 'high'],
  medium: ['Opus', 'medium'],
  light: ['Opus', 'low'],
}

// "Opus · xhigh", with the effort word in the panel's language; '' for an unknown tier.
const tierModel = (tier: string): string => {
  const m = TIER_MODEL[tier]
  return m ? `${m[0]} · ${effortWord(m[1])}` : ''
}

// "Opus 5.5 · low" for a run, or just the model when no effort was seen.
const runModel = (a: AgentRun): string => (a.effort ? `${modelName(a.model)} · ${effortWord(a.effort)}` : modelName(a.model))

const norm = (s: string): string => s.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, ' ').trim()

const fmtTokens = (n: number): string =>
  n >= 1e6 ? `${(n / 1e6).toFixed(1)}M` : n >= 1e3 ? `${Math.round(n / 1e3)}k` : `${Math.round(n)}`

const fmtCost = (usd: number): string => `$${usd < 10 ? usd.toFixed(2) : usd.toFixed(1)}`

const fmtTime = (ms: number): string => {
  const s = Math.max(0, Math.round(ms / 1000))
  const h = Math.floor(s / 3600)
  const m = Math.floor((s % 3600) / 60)
  const ss = String(s % 60).padStart(2, '0')
  return h ? `${h}:${String(m).padStart(2, '0')}:${ss}` : `${m}:${ss}`
}

const elapsed = (a: AgentRun, at: number): number => (a.endedAt ?? Math.max(at, a.startedAt)) - a.startedAt

type Planned = PlannedTask & { n: number }

const plannedOf = (f: Flow | null, list: AgentRun[]): Planned[] => {
  if (!f || f.isFinished) return []
  const started = new Set(list.map(a => norm(a.description)))
  return (f.tasks ?? []).map((t, i) => ({ ...t, n: i + 1 })).filter(t => !started.has(norm(t.title)))
}

const totals = (list: AgentRun[], at: number) => {
  const cost = list.reduce((s, a) => s + a.costUsd, 0)
  const tokens = list.reduce((s, a) => s + a.tokens, 0)
  const start = Math.min(...list.map(a => a.startedAt))
  const end = Math.max(...list.map(a => a.endedAt ?? Math.max(at, a.startedAt)))
  return { cost, tokens, time: list.length ? end - start : 0 }
}

// --- desktop drawings: each row is one SVG, as the band above the prompt is.

// The pane's backdrop: a dotted grid as tall as the content laid over it; the
// row SVGs are transparent, so it shows through between their marks.
const GRID_STEP = 16
// A Text or Button row on the desktop is about 20px; the grid errs taller.
const LINE_H = 24
// The engine refuses an Svg taller than 4096px, so a long grid is stacked from
// tiles of at most this height; a multiple of GRID_STEP keeps the dots aligned.
const GRID_TILE = 4096
const gridTiles = (H: number) => Array.from({ length: Math.ceil(H / GRID_TILE) }, (_, i) => Math.min(GRID_TILE, H - i * GRID_TILE))
const gridSvg = (W: number, H: number) => `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">
<style>.d{fill:#d9d8d4}@media (prefers-color-scheme: dark){.d{fill:#3a3a38}}</style>
<defs><pattern id="g" width="${GRID_STEP}" height="${GRID_STEP}" patternUnits="userSpaceOnUse"><circle class="d" cx="${GRID_STEP / 2}" cy="${GRID_STEP / 2}" r="1"/></pattern></defs>
<rect width="${W}" height="${H}" fill="url(#g)"/>
</svg>`

const PANE_CSS = `<style>
.t{fill:#1f1f1f}.s{fill:#6b6b68}.m{fill:#9a9a96}.k{fill:#ecebe8}.ln{stroke:#e4e4e1}.tile{fill:#f4f3f0}
@media (prefers-color-scheme: dark){.t{fill:#ececec}.s{fill:#a8a8a4}.m{fill:#7d7d79}.k{fill:#2c2c2b}.ln{stroke:#333331}.tile{fill:#262625}}
.live{animation:p 1.6s ease-in-out infinite}@keyframes p{50%{opacity:.3}}
@media (prefers-reduced-motion: reduce){.live{animation:none}}
</style>`

// Where a row's words begin, clear of the crab.
const TEXT_X = 56

// A plugin's agent goes by its own name: the costume says which plugin it is of.
const typeName = (type: string): string => {
  const tier = tierOf(type)
  return tier === 'other' ? type.replace(/^.*:/, '') || type : tierWord(tier)
}

const statusMark = (x: number, y: number, status: string, color: string): string => {
  if (status === 'running') return `<circle class="live" cx="${x}" cy="${y}" r="3.5" fill="${color}"/>`
  if (status === 'done') return `<path d="M${x - 5} ${y}l3.5 3.5 6.5-7" fill="none" stroke="#3B9C5F" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>`
  if (status === 'idle') return `<circle cx="${x}" cy="${y}" r="3.5" fill="none" stroke="${color}" stroke-width="1.4"/>`
  if (status === 'failed') return `<path d="M${x - 4} ${y - 4}l8 8M${x + 4} ${y - 4}l-8 8" stroke="#D0453F" stroke-width="1.8" stroke-linecap="round"/>`
  return `<circle cx="${x}" cy="${y}" r="5" fill="none" stroke="#9a9a96" stroke-width="1.4"/><path d="M${x} ${y - 2.5}v2.8l1.8 1.2" fill="none" stroke="#9a9a96" stroke-width="1.4" stroke-linecap="round"/>`
}

// Panel rows are laid out left to right; in Hebrew each box mirrors across the
// row (`mx`) and text hugs the mirrored side. `words` text may hold Hebrew and
// takes `direction="rtl"` (whose `start` is the right edge); numbers stay
// left to right so "≈$0.25" keeps its order.
const mx = (W: number, x: number, w = 0): number => (isRtl() ? W - x - w : x)

// Text that starts at x: left-aligned, or right-aligned at the mirrored x.
const startText = (W: number, x: number, y: number, words = true): string =>
  !isRtl()
    ? `x="${x}" y="${y}"`
    : `x="${W - x}" y="${y}"${words ? ' direction="rtl" text-anchor="start"' : ' text-anchor="end"'}`

// Text that ends at x: right-aligned, or left-aligned at the mirrored x.
const endText = (W: number, x: number, y: number, words = false): string =>
  !isRtl() ? `x="${x}" y="${y}" text-anchor="end"` : `x="${W - x}" y="${y}"${words ? ' direction="rtl" text-anchor="end"' : ''}`

const crabWidth = (scale: number): number => Math.round(CRAB_BOX * scale * 100) / 100

// A panel crab at x in a row of width W: on the mirrored side and facing left in Hebrew.
const rowCrab = (W: number, x: number, y: number, costume: string, dim = false, isWalking = false, accent?: string, scale = CRAB_SCALE): string =>
  crab(mx(W, x, crabWidth(scale)), y, costume, dim, isWalking, scale, isRtl(), accent)

// A row whose crab stands still carries none of the motion.
const svg = (W: number, H: number, body: string): string =>
  `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">${PANE_CSS}${motion(body)}${body}</svg>`

// The pane's own title already says "Agents": the header names the flow, if any.
const headerSvg = (W: number, title: string, t: ReturnType<typeof totals>): string => {
  const s = tr()
  const gap = 6
  const tw = (W - gap * 2) / 3
  const top = title ? 28 : 0
  const tile = (i: number, k: string, v: string) =>
    `<rect class="tile" x="${mx(W, i * (tw + gap), tw)}" y="${top}" width="${tw}" height="40" rx="8"/>
<text class="s" ${startText(W, i * (tw + gap) + 9, top + 16)} font-family="${FONT}" font-size="11">${k}</text>
<text class="t" ${startText(W, i * (tw + gap) + 9, top + 33, false)} font-family="${FONT}" font-size="15" font-weight="600" font-variant-numeric="tabular-nums">${v}</text>`
  return svg(
    W,
    headerHeight(title),
    `${title ? `<text class="t" ${startText(W, 0, 15)} font-family="${FONT}" font-size="14" font-weight="600">${xml(fitText(title, 14, W))}</text>` : ''}
${tile(0, s.cost, '≈' + fmtCost(t.cost))}${tile(1, s.tokens, fmtTokens(t.tokens))}${tile(2, s.time, fmtTime(t.time))}`,
  )
}

const headerHeight = (title: string): number => (title ? 72 : 44)

// The task's own progress when the worker reports steps; a finished run is full.
const progressOf = (a: AgentRun): number | null => {
  if (a.status === 'done' && a.type !== MAIN) return 1
  if (a.stepTotal) return Math.min(1, (a.stepDone ?? 0) / a.stepTotal)
  return null
}

const callsWord = (n: number): string => {
  const [one, few, many] = tr().calls
  if (lang !== 'ru') return n === 1 ? one : many
  const tens = n % 100
  if (tens > 10 && tens < 20) return many
  return n % 10 === 1 ? one : n % 10 > 1 && n % 10 < 5 ? few : many
}

// What it is doing, for an agent that reports no steps: its last kind of call.
const activityOf = (a: AgentRun): string => {
  if (!a.activity || !a.calls) return ''
  const doing = doingOf(a.activity)
  const said = doing ? tr().doing[doing] : toolName(a.activity)
  const calls = `${a.calls} ${callsWord(a.calls)}`
  return a.status === 'running' ? `${said} · ${calls}` : calls
}

// A run that has answered is through all of its steps, whichever it last spoke of.
const stepsOf = (a: AgentRun): string => {
  if (!a.stepTotal) return activityOf(a)
  if (a.status === 'done') return `${a.stepTotal}/${a.stepTotal}`
  return `${a.stepDone ?? 0}/${a.stepTotal}${a.stepNote ? ' · ' + a.stepNote : ''}`
}

// The session's steps: the flow it reports, else its own task list.
const mainSteps = (items: readonly TaskItem[], f: Flow | null): Pick<AgentRun, 'stepDone' | 'stepTotal' | 'stepNote'> => {
  const s = tr()
  if (f && !f.source && !f.isFinished && f.total) {
    return { stepDone: f.done, stepTotal: f.total, stepNote: f.phase === 'review' ? s.review : f.phase === 'design' ? s.design : f.phase === 'plan' ? s.plan : s.tasks }
  }
  return items.length ? { stepDone: doneOf(items), stepTotal: items.length, stepNote: currentOf(items) || undefined } : {}
}

// The session itself as a row.
const MAIN = 'main'
const mainRow = (m: MainRun, items: readonly TaskItem[], f: Flow | null, at: number): AgentRun => {
  const isRunning = m.status === 'running'
  const took = m.busyMs + (isRunning ? Math.max(0, at - m.turnAt) : 0)
  return {
    id: MAIN,
    type: MAIN,
    description: tr().mainSession,
    model: m.model,
    effort: m.effort,
    status: m.status,
    startedAt: at - took,
    endedAt: at,
    contextTokens: m.contextTokens,
    contextMax: m.contextMax,
    tokens: m.tokens,
    costUsd: m.costUsd,
    steps: 0,
    round: 1,
    activity: m.activity,
    calls: m.calls,
    ...mainSteps(items, f),
  }
}

const ctxOf = (a: AgentRun): number => (a.contextMax ? Math.min(100, Math.round((a.contextTokens / a.contextMax) * 100)) : 0)

const agentSvg = (W: number, a: AgentRun, at: number): string => {
  const s = tr()
  const color = accentOf(a.type)
  const ctx = ctxOf(a)
  const textW = W - TEXT_X - 22
  const meta = [runModel(a)]
  if (a.round > 1) meta.push(`${s.round} ${a.round}`)
  if (a.status === 'failed') meta.push(s.failed)
  const used = a.tokens ? `${fmtTokens(a.tokens)} ${s.tokensWord}` : ''
  // The name gives way first, then the model: both stay clear of the tokens.
  const metaW = textW - (used ? textWidth(used, 11) + 12 : 0)
  const metaText = fitText(meta.join('  ·  '), 11, Math.max(60, metaW - 70))
  const nameText = fitText(typeName(a.type), 11, Math.max(40, metaW - textWidth(metaText, 11) - 8))
  const barW = textW
  const progress = progressOf(a)
  const stats = `${s.ctx} ${ctx}% · ${fmtTokens(a.contextTokens)}  ≈${fmtCost(a.costUsd)}  ${fmtTime(elapsed(a, at))}`
  const steps = stepsOf(a)
  const stepsW = Math.max(0, barW - textWidth(stats, 11) - 12)
  // Without reported steps the bar falls back to the context, drawn grey.
  const fillW = Math.round(barW * (progress ?? ctx / 100))
  return svg(
    W,
    66,
    `${rowCrab(W, 2, 10, costumeOf(a.type), false, a.status === 'running', accentOf(a.type))}
<text class="t" ${startText(W, TEXT_X, 18)} font-family="${FONT}" font-size="13" font-weight="600">${xml(fitText(a.description || a.type, 13, textW))}</text>
<text ${startText(W, TEXT_X, 34)} font-family="${FONT}" font-size="11"><tspan fill="${color}">${xml(nameText)}</tspan><tspan class="s">  ${xml(metaText)}</tspan></text>
${used ? `<text class="s" ${endText(W, TEXT_X + barW, 34, true)} font-family="${FONT}" font-size="11" font-variant-numeric="tabular-nums">${xml(used)}</text>` : ''}
${steps && stepsW > 30 ? `<text class="t" ${startText(W, TEXT_X, 49)} font-family="${FONT}" font-size="11" font-variant-numeric="tabular-nums">${xml(fitText(steps, 11, stepsW))}</text>` : ''}
<text class="s" ${endText(W, TEXT_X + barW, 49, true)} font-family="${FONT}" font-size="11" font-variant-numeric="tabular-nums">${stats}</text>
<rect class="k" x="${mx(W, TEXT_X, barW)}" y="55" width="${barW}" height="4" rx="2"/><rect${progress === null ? ' class="m"' : ''} x="${mx(W, TEXT_X, fillW)}" y="55" width="${fillW}" height="4" rx="2"${progress === null ? '' : ` fill="${color}"`}/>
${statusMark(mx(W, W - 8), 16, a.status, color)}
<line class="ln" x1="0" y1="65.5" x2="${W}" y2="65.5"/>`,
  )
}

const plannedSvg = (W: number, p: Planned): string => {
  const tier = p.tier in TIER_COLOR ? p.tier : 'other'
  const color = colorOf(tier)
  const textW = W - TEXT_X - 22
  const meta = [tierModel(tier)]
  if (p.after.length) meta.push(`${tr().after} ${p.after.join(', ')}`)
  return svg(
    W,
    46,
    `${rowCrab(W, 2, 2, tierCostume(tier), true, false, color)}
<text class="s" ${startText(W, TEXT_X, 18)} font-family="${FONT}" font-size="13" font-weight="600">${xml(fitText(`${p.n}. ${p.title}`, 13, textW))}</text>
<text ${startText(W, TEXT_X, 34)} font-family="${FONT}" font-size="11"><tspan fill="${color}">${xml(tierWord(tier))}</tspan><tspan class="m">  ${xml(meta.filter(Boolean).join('  ·  '))}</tspan></text>
${statusMark(mx(W, W - 8), 16, 'planned', color)}
<line class="ln" x1="0" y1="45.5" x2="${W}" y2="45.5"/>`,
  )
}

const compactSvg = (W: number, list: AgentRun[], planned: Planned[], t: ReturnType<typeof totals>): string => {
  const icons = [
    ...list.filter(a => a.status === 'running').map(a => ({ k: costumeOf(a.type), c: accentOf(a.type), s: 'running', dim: false })),
    ...list.filter(a => a.status !== 'running').map(a => ({ k: costumeOf(a.type), c: accentOf(a.type), s: a.status, dim: false })),
    ...planned.map(p => ({ k: tierCostume(p.tier), c: colorOf(p.tier), s: 'planned', dim: true })),
  ]
  const fit = Math.max(1, Math.floor((W - 150) / 36))
  // As many as fit the line, and the image: the surface refuses one past its limit.
  const drawn: string[] = []
  for (const [i, ic] of icons.slice(0, fit).entries()) {
    const one = rowCrab(W, i * 36, 0, ic.k, ic.dim, ic.s === 'running', ic.c, SMALL_SCALE) + (ic.s === 'running' ? `<circle class="live" cx="${mx(W, i * 36 + 32)}" cy="4" r="3" fill="${ic.c}"/>` : '')
    if (drawn.length && drawn.join('').length + one.length > 100_000) break
    drawn.push(one)
  }
  const shown = drawn
  const more = icons.length - shown.length
  const body = drawn.join('')
  const x = shown.length * 36 + (more ? 4 : 0)
  return svg(
    W,
    32,
    `${body}${more ? `<text class="s" ${startText(W, x, 21, false)} font-family="${FONT}" font-size="12">+${more}</text>` : ''}
<text class="s" ${endText(W, W, 21)} font-family="${FONT}" font-size="12" font-variant-numeric="tabular-nums">≈${fmtCost(t.cost)} · ${fmtTokens(t.tokens)} · ${fmtTime(t.time)}</text>`,
  )
}

// --- terminal drawing: the same rows in text.

const ctxBar = (pct: number, width: number): string => {
  const filled = Math.round((width * pct) / 100)
  return '█'.repeat(filled) + '░'.repeat(Math.max(0, width - filled))
}

const STATUS_GLYPH: Record<string, string> = { running: '●', done: '✓', failed: '✗', planned: '◷', idle: '○' }

// Opens the agents pane, or closes it when it is up; true when it ends up open.
async function togglePane($: EngineInterface): Promise<boolean> {
  // One that opened by itself in a narrow window waits undrawn: asking for it shows it.
  const isOpen = (await $.ui.panes()).some(p => p.id === PANE && p.isPlaced)
  if (isOpen) {
    await $.ui.close({ id: PANE })
    return false
  }
  const at = await $.clock.now()
  await update($, now, () => at)
  await $.ui.open({ id: PANE, title: tr().pane })
  return true
}

// The panel opens by itself once for each savvy-flow job, and once in all for any other
// subagent: never again for one after it has opened for anything.
const ANY_AGENT = 'any-agent'
const SAVVY_FLOW = 'savvy-flow'
async function autoOpen($: EngineInterface, key: string): Promise<void> {
  const p = await read($, panel)
  if (p.autoOpenedFor === key || (key === ANY_AGENT && p.autoOpenedFor !== '')) return
  await update($, panel, prev => ({ ...prev, autoOpenedFor: key }))
  void $.ui.open({ id: PANE, title: tr().pane })
}

const flowOfTasks = (items: readonly TaskItem[], prev: Flow | null, at: number): Flow => {
  const done = doneOf(items)
  const isFinished = done === items.length
  return {
    ...blank(),
    title: clip(currentOf(items) || prev?.title || items[items.length - 1]?.title || tr().session, MAX_TITLE),
    total: items.length,
    done,
    phase: 'delegate',
    isFinished,
    source: 'tasks',
    ...(isFinished ? { endedAt: at } : {}),
  }
}

const flowOfAgents = (list: readonly AgentRun[], since: number, at: number): Flow | null => {
  const mine = list.filter(a => a.startedAt >= since)
  const running = mine.filter(a => a.status === 'running')
  const failed = mine.filter(a => a.status === 'failed').length
  const last = running[running.length - 1] ?? mine[mine.length - 1]
  if (!last) return null
  return {
    ...blank(),
    title: clip(last.description || last.type || tr().agentsTitle, MAX_TITLE),
    total: mine.length,
    done: mine.length - running.length - failed,
    running: running.length,
    phase: 'delegate',
    isFinished: running.length === 0,
    source: 'agents',
    since,
    ...(failed ? { failed } : {}),
    ...(running.length === 0 ? { endedAt: at } : {}),
  }
}

// Keeps the band on the work at hand while nobody reports it: Claude's task list, or the
// subagents when it keeps none. A reported flow has the band until it is finished.
async function follow($: EngineInterface): Promise<void> {
  if (!isFollowing) return
  const at = await $.clock.now()
  const { items, touchedAt, isHidden } = await read($, tasks)
  const list = await read($, agents)
  const m = await read($, main)
  const isOpen = items.some(t => t.status !== 'completed')
  const isFresh = touchedAt >= (m?.turnAt ?? 0)
  const isBusy = list.some(a => a.status === 'running')
  await update($, flow, prev => {
    if (prev && !prev.source && !prev.isFinished) return prev
    // An old list left unfinished gives way to agents at work now.
    if (!isHidden && items.length && (isOpen ? isFresh || !isBusy : prev?.source === 'tasks')) {
      return prev?.source === 'tasks' && prev.isFinished && !isOpen ? prev : flowOfTasks(items, prev, at)
    }
    if (prev?.source === 'agents') {
      if (!prev.isFinished) return flowOfAgents(list, prev.since ?? at, at) ?? prev
      return isBusy ? flowOfAgents(list, Math.min(...list.filter(a => a.status === 'running').map(a => a.startedAt)), at) : prev
    }
    return isBusy ? flowOfAgents(list, Math.min(...list.filter(a => a.status === 'running').map(a => a.startedAt)), at) : prev
  })
}

const freshMain = (model: string, at: number): MainRun => ({
  model,
  status: 'running',
  turnAt: at,
  busyMs: 0,
  contextTokens: 0,
  contextMax: windowOf(model),
  tokens: 0,
  costUsd: 0,
  calls: 0,
})

type Step = { model: string; effort?: unknown }
type StepResult = { usage: (Usage & { model?: string }) | null; toolUses?: readonly { name: string; input: unknown }[] }

const sizeOf = (u: Usage): number =>
  (u.input_tokens || 0) + (u.cache_read_input_tokens || 0) + (u.cache_creation_input_tokens || 0) + (u.output_tokens || 0)

/** The last call that is work, and how many there are. */
const worked = (result: StepResult): { activity?: string; calls: number } => {
  const work = (result.toolUses ?? []).filter(u => !isReporting(u.name))
  return { activity: work[work.length - 1]?.name, calls: work.length }
}

// The main session's own request: its numbers, and the task list its calls keep.
async function followMain($: EngineInterface, e: Step, result: StepResult): Promise<void> {
  const at = await $.clock.now()
  const { activity, calls } = worked(result)
  await update($, main, (prev): MainRun => {
    const m = prev ?? freshMain(e.model, at)
    const u = result.usage
    const model = u?.model || e.model
    return {
      ...m,
      model,
      effort: typeof e.effort === 'string' ? e.effort : m.effort,
      status: 'running',
      activity: activity ?? m.activity,
      calls: m.calls + calls,
      ...(u
        ? { contextTokens: sizeOf(u), contextMax: windowOf(model), tokens: m.tokens + sizeOf(u), costUsd: m.costUsd + costOf(model, u, true) }
        : {}),
    }
  })
  let isChanged = false
  for (const use of result.toolUses ?? []) {
    const { items } = await read($, tasks)
    const next = applyCall(items, use.name, use.input)
    if (!next) continue
    isChanged = true
    const isNew = isNewList(use.name, use.input, items)
    await update($, tasks, prev => ({ items: next, touchedAt: at, isHidden: isNew ? false : prev.isHidden }))
  }
  if (isChanged) await follow($)
}

export const register: Register = (on, options) => {
  on('session.start', async ($, e, next) => {
    const started = await next(e)
    lang = await detectLang($, options.language)
    isFollowing = options.band !== 'savvy'
    // A turn cut off by a restart is over, and so is any subagent it had at work. A
    // compaction is no restart: the turn and its agents go on.
    if ((e as { source?: string }).source !== 'compact') {
      if ((await read($, main))?.status === 'running') await update($, main, (m): MainRun | null => (m ? { ...m, status: 'idle' } : m))
      if ((await read($, agents)).some(a => a.status === 'running')) {
        const at = await $.clock.now()
        await update($, agents, list => list.map((a): AgentRun => (a.status === 'running' ? { ...a, status: 'failed', endedAt: at } : a)))
        await follow($)
      }
    }
    await $.tool.register({
      name: 'progress',
      description:
        'Report /savvy-flow progress to the progress bar above the prompt and the agents panel. ' +
        'Call it after presenting the plan (title, total, tasks, phase "delegate"), each time a task is accepted (done), ' +
        'when switching phase or re-planning (tasks), and once at the end with finished: true. Fields left out keep their previous value; ' +
        'after finished, only a call with a title starts a new flow. ' +
        'For the main session only: a call from a subagent is ignored (workers report with `step`).',
      inputSchema: {
        type: 'object',
        properties: {
          title: { type: 'string', description: 'Short name of the overall task, a few words.' },
          total: { type: 'integer', minimum: 0, description: 'Number of planned worker tasks.' },
          done: { type: 'integer', minimum: 0, description: 'Number of tasks accepted after review.' },
          phase: { type: 'string', enum: [...PHASES] },
          finished: { type: 'boolean', description: 'True once the flow is closed.' },
          tasks: {
            type: 'array',
            description:
              'The planned worker tasks in order, numbered from 1. Each title must equal the Agent tool `description` the task will be delegated with, so the panel can match runs to tasks.',
            items: {
              type: 'object',
              properties: {
                title: { type: 'string', description: 'A few words; reused verbatim as the Agent description.' },
                tier: { type: 'string', enum: [...TIERS] },
                after: { type: 'array', items: { type: 'integer' }, description: 'Numbers of the tasks this one waits for.' },
              },
              required: ['title', 'tier'],
            },
          },
        },
      },
    })
    await $.tool.register({
      name: 'step',
      description:
        'For subagents: report progress on your own task to the agents panel. ' +
        'Call it with `total` (your plan in 2-8 steps) and `done: 0` beside your first other tool call; ' +
        'call it again with `done` and `note` as each step finishes. Cheap and silent: it only draws a bar.',
      inputSchema: {
        type: 'object',
        properties: {
          done: { type: 'integer', minimum: 0, description: 'Steps finished so far.' },
          total: { type: 'integer', minimum: 1, description: 'Steps planned; may change if the plan changes.' },
          note: { type: 'string', description: 'The step in progress, a few words.' },
        },
        required: ['done'],
      },
      // In every agent's tool list, not behind ToolSearch: workers do not go looking for it.
      isDeferred: false,
    })
    await $.command.register({
      name: 'agents-info',
      description: 'Show or hide the panel of subagents: running, finished and planned, with model, context, cost and time',
    })

    // Ticks the running agents' clocks; quiet when nothing runs.
    $.clock.every(1000, () => {
      void (async () => {
        const list = await read($, agents)
        const f = await read($, flow)
        const m = await read($, main)
        const at = await $.clock.now()
        // A finished flow that nobody reported leaves the band by itself.
        if (f?.source && f.isFinished && at - (f.endedAt ?? at) > LINGER_MS) await update($, flow, p => (p?.source && p.isFinished ? null : p))
        if (m?.status !== 'running' && !list.some(a => a.status === 'running')) return
        await update($, now, () => at)
      })()
    })
    return started
  })

  on('command.run', { command: 'agents-info' }, async ($, e) => {
    // `/agents-info open` opens the panel, or brings it forward from behind another tab, without toggling it.
    if ((e.args ?? '').trim() === 'open') {
      const at = await $.clock.now()
      await update($, now, () => at)
      await $.ui.open({ id: PANE, title: tr().pane })
      return { text: tr().opened }
    }
    const isOpen = await togglePane($)
    return { text: isOpen ? tr().opened : tr().closed }
  })

  on('tool.call', { tool: TOOL }, async ($, e) => {
    // The flow is the main session's: a call from a worker's loop carries its agentId
    // and changes nothing, or any subagent could rename, finish or reset the flow.
    if (e.agentId) return { result: 'ignored: only the main session reports the flow' }
    const input = e as unknown as ProgressInput
    const prev = await read($, flow)
    // Once a reported flow is over, a call with no title is a stray: a new flow is named.
    if (prev && !prev.source && prev.isFinished && input.title === undefined) {
      return { result: 'ignored: the flow is finished; start a new one with a title' }
    }
    if (isNewFlow(prev, input) && input.title !== undefined) {
      // A new flow starts with a clean list; agents still running stay.
      await update($, agents, list => list.filter(a => a.status === 'running'))
      // The panel adds up this flow: the session's own numbers start over with it.
      if (await read($, main)) {
        const at = await $.clock.now()
        await update($, main, m => (m ? { ...m, turnAt: m.status === 'running' ? at : m.turnAt, busyMs: 0, tokens: 0, costUsd: 0, calls: 0 } : m))
      }
    }
    const at = await $.clock.now()
    const next = await update($, flow, p => merge(p, input, at))
    if (next && input.tasks?.length) await autoOpen($, next.title)
    return { result: `ok: ${label(next ?? blank())}` }
  })

  // A worker's own progress: the call runs in the worker's loop, so agentId names it.
  on('tool.call', { tool: STEP_TOOL }, async ($, e) => {
    const input = e as unknown as { done?: number; total?: number; note?: string }
    const agentId = e.agentId
    if (!agentId) return { result: 'ignored: only subagents report steps' }
    let matched = false
    await update($, agents, list =>
      list.map(a => {
        if (a.agentId !== agentId) return a
        matched = true
        const total = Math.max(0, Math.round(input.total ?? a.stepTotal ?? 0))
        const done = Math.max(0, Math.round(input.done ?? a.stepDone ?? 0))
        return { ...a, stepTotal: total, stepDone: total ? Math.min(total, done) : done, stepNote: input.note?.trim() || undefined }
      }),
    )
    return { result: matched ? 'ok' : `ignored: no panel row for agent ${agentId}` }
  })

  // A savvy worker's launch moves a reported flow on from its plan, and counts as running there.
  // With nothing reported it makes no flow of its own: one nobody finishes would stay on the
  // band, and the band follows the agents by itself.
  on('tool.call', { tool: 'Agent' }, async ($, e, next) => {
    const type = String(e.subagent_type ?? '')
    // `savvy-light`, or `savvy-flow:savvy-light` from the plugin.
    if (tierOf(type) === 'other') return next(e)

    let isCounted = false
    await update($, flow, prev => {
      if (!prev || prev.source || prev.isFinished) return prev
      isCounted = true
      return { ...prev, running: prev.running + 1, phase: prev.phase === 'plan' ? 'delegate' : prev.phase }
    })
    try {
      return await next(e)
    } finally {
      if (isCounted) await update($, flow, prev => (prev && !prev.source ? { ...prev, running: Math.max(0, prev.running - 1) } : prev))
    }
  })

  on('agent.spawn', async ($, e, next) => {
    const isSavvy = tierOf(e.subagentType) !== 'other'
    // A resumed run's prompt is its own; a workflow's script and a teammate's lead own theirs.
    const isOurs = e.resume === undefined && e.workflow === undefined && e.isTeammate === undefined && e.tool_use_id !== ''
    const brief = isSavvy ? STEP_BRIEF : options.steps === 'savvy' ? '' : briefOf(e.subagentType)
    const isAsked = isOurs && brief !== '' && !e.prompt.includes(STEP_TOOL)
    const started = await next(isAsked ? { ...e, prompt: e.prompt + brief } : e)
    if (started.deny !== undefined) return started

    const at = await $.clock.now()
    await update($, agents, list => {
      const round = 1 + list.filter(a => norm(a.description) === norm(e.description) && e.description).length
      const old = e.resume ? list.find(a => a.agentId === started.agentId) : undefined
      // Woken again, an agent keeps its row and its sums, as its next round: its steps
      // and its clock start over.
      if (old) {
        return list.map((a): AgentRun =>
          a === old ? { ...a, status: 'running', startedAt: at, endedAt: undefined, round: a.round + 1, stepDone: undefined, stepTotal: undefined, stepNote: undefined } : a,
        )
      }
      const run: AgentRun = {
        id: started.agentId ?? e.tool_use_id,
        agentId: started.agentId,
        type: e.subagentType,
        description: e.description,
        model: started.model,
        status: 'running',
        startedAt: at,
        contextTokens: 0,
        contextMax: windowOf(started.model),
        tokens: 0,
        costUsd: 0,
        steps: 0,
        round,
        ...(isAsked && !isSavvy ? { isAsked } : {}),
      }
      return [...list.filter(a => a.id !== run.id), run].slice(-200)
    })
    await update($, now, () => at)
    await follow($)
    if (isSavvy) {
      // The job is the flow its orchestrator reports; a flow the band follows has a name that changes.
      const f = await read($, flow)
      await autoOpen($, f && !f.source && !f.isFinished ? f.title : SAVVY_FLOW)
    } else if (options.autoOpen === 'any') {
      await autoOpen($, ANY_AGENT)
    }
    return started
  })

  // Each model request of a subagent: live context, tokens and cost.
  on('turn.step', async function* ($, e, next) {
    const agentId = e.agentId
    // Nothing here may cost the turn anything: a drawing that fails is only not drawn.
    if (!agentId) {
      try {
        const at = await $.clock.now()
        await update($, main, (m): MainRun => (m ? (m.status === 'running' ? m : { ...m, status: 'running', turnAt: at }) : freshMain(e.model, at)))
        await update($, now, () => at)
      } catch {
        // The row catches up with the next request.
      }
    }
    const result = yield* next(e)
    if (!agentId) {
      try {
        await followMain($, e, result)
      } catch {
        // As above.
      }
      return result
    }
    const usage = result.usage
    const { activity, calls } = worked(result)
    const todos = (result.toolUses ?? []).filter(u => u.name === 'TodoWrite').pop()
    const own = todos ? applyCall([], todos.name, todos.input) : undefined
    const said = stepLine(result.answer)
    if (calls || own?.length || said) {
      await update($, agents, list =>
        list.map((a): AgentRun =>
          a.agentId !== agentId
            ? a
            : {
                ...a,
                activity: activity ?? a.activity,
                calls: (a.calls ?? 0) + calls,
                // An agent that keeps a list of its own has its steps there.
                ...(own?.length ? { stepDone: doneOf(own), stepTotal: own.length, stepNote: currentOf(own) || undefined } : {}),
                // Nor is a line in its text anything but its own words, unless it was asked for one.
                ...(said && a.isAsked ? said : {}),
              },
        ),
      )
    }
    if (!usage) return result

    const model = usage.model || e.model
    const isBack = (await read($, agents)).some(a => a.agentId === agentId && a.status !== 'running')
    await update($, agents, list =>
      list.map((a): AgentRun =>
        a.agentId !== agentId
          ? a
          : {
              ...a,
              model,
              effort: typeof e.effort === 'string' ? e.effort : a.effort,
              status: 'running',
              endedAt: undefined,
              contextTokens:
                (usage.input_tokens || 0) +
                (usage.cache_read_input_tokens || 0) +
                (usage.cache_creation_input_tokens || 0) +
                (usage.output_tokens || 0),
              contextMax: windowOf(model),
              tokens:
                a.tokens +
                (usage.input_tokens || 0) +
                (usage.output_tokens || 0) +
                (usage.cache_read_input_tokens || 0) +
                (usage.cache_creation_input_tokens || 0),
              costUsd: a.costUsd + costOf(model, usage, true),
              steps: a.steps + 1,
            },
      ),
    )
    if (isBack) await follow($)
    return result
  })

  // A task's id is in the answer to its creation; later calls name it by that.
  on('tool.call', { tool: 'TaskCreate' }, async ($, e, next) => {
    const answer = await next(e)
    try {
      const id = (answer.result as { task?: { id?: unknown } } | undefined)?.task?.id
      if (e.agentId === undefined && id !== undefined) {
        await update($, tasks, prev => ({ ...prev, items: named(prev.items, e.subject, id) }))
      }
    } catch {
      // The list is only drawn.
    }
    return answer
  })

  on('turn.complete', async ($, e, next) => {
    const agentId = e.agentId
    if (agentId) {
      const at = await $.clock.now()
      await update($, agents, list =>
        list.map((a): AgentRun => {
          if (a.agentId !== agentId) return a
          // A run whose steps went unseen still gets the turn's own sum.
          const fallback = a.steps === 0 && e.usage
          return {
            ...a,
            status: e.reason === 'answer' ? 'done' : 'failed',
            endedAt: at,
            ...(fallback && e.usage
              ? {
                  model: e.usage.model || a.model,
                  tokens:
                    e.usage.input_tokens +
                    e.usage.output_tokens +
                    e.usage.cache_read_input_tokens +
                    e.usage.cache_creation_input_tokens,
                  costUsd: costOf(e.usage.model || a.model, e.usage, false),
                }
              : {}),
          }
        }),
      )
      await update($, now, () => at)
      await follow($)
    } else {
      try {
        const at = await $.clock.now()
        await update($, main, (m): MainRun | null =>
          m && m.status === 'running' ? { ...m, status: 'idle', busyMs: m.busyMs + Math.max(0, at - m.turnAt), activity: undefined } : m,
        )
        await update($, now, () => at)
      } catch {
        // The row catches up with the next turn.
      }
    }
    return next(e)
  })

  on('ui.render', { component: 'Pane', requestId: PANE }, async ($, e) => {
    const s = tr()
    const ui = $.ui.resolve(e)
    const { Box, Text, Button } = ui
    const list = await read($, agents)
    const f = await read($, flow)
    const p: Panel = await read($, panel)
    const m = options.mainRow === 'off' ? null : await read($, main)
    const { items } = await read($, tasks)
    const at = Math.max(await read($, now), ...list.map(a => a.startedAt), m?.turnAt ?? 0, 0)
    const own = m ? mainRow(m, items, f, at) : null

    const running = list.filter(a => a.status === 'running').reverse()
    const finished = list.filter(a => a.status !== 'running').reverse()
    const planned = plannedOf(f, list)
    const t = totals(own ? [...list, own] : list, at)
    // Background agents may work on after the session's own turn: the longer of the two.
    if (own) t.time = Math.max(elapsed(own, at), totals(list, at).time)
    // The pane's title says "Agents"; inside, only the flow's own name.
    // A flow the mod follows by itself is named by its own rows.
    const title = f && !f.isFinished && !f.source ? f.title : ''

    const toggleCompact = (
      <Button
        key="compact"
        label={p.isCompact ? s.expand : s.collapse}
        plain
        onPress={() => update($, panel, prev => ({ ...prev, isCompact: !prev.isCompact }))}
      />
    )
    const toggleDone = (
      <Button
        key="done"
        label={`${p.isDoneCollapsed ? (isRtl() ? '◂' : '▸') : '▾'} ${s.finished} · ${finished.length}`}
        plain
        onPress={() => update($, panel, prev => ({ ...prev, isDoneCollapsed: !prev.isDoneCollapsed }))}
      />
    )
    const isEmpty = list.length === 0 && planned.length === 0 && !own
    const summary = `≈${fmtCost(t.cost)}, ${fmtTokens(t.tokens)} ${s.tokensWord}, ${fmtTime(t.time)}`

    if (e.surface === 'desktop' && 'Svg' in ui) {
      const { Svg } = ui
      const W = Math.max(240, Math.min(900, (e.props.bodyColumns || 40) * 8 - 8))
      const section = (key: string, text: string) => (
        <Text key={key} dimColor>
          {text}
        </Text>
      )

      // In Hebrew the column hugs the right edge: section heads and buttons right-aligned.
      const align = isRtl() ? 'flex-end' : undefined
      // Minimized to the app's corner, the pane is its one-line self, with nothing to press.
      const isWidget = e.props.placement === 'widget'
      if (p.isCompact || isWidget) {
        return (
          <Box flexDirection="column" gap={1} alignItems={align}>
            <Svg source={compactSvg(W, own ? [own, ...list] : list, planned, t)} alt={`${list.length} ${s.agentsCount}, ${summary}`} width={W} height={32} />
            {!isWidget && toggleCompact}
          </Box>
        )
      }
      const shownDone = p.isDoneCollapsed ? 0 : finished.length
      const lines = 1 + (isEmpty ? 1 : 0) + (own ? 1 : 0) + (running.length > 0 ? 1 : 0) + (finished.length > 0 ? 1 : 0) + (planned.length > 0 ? 1 : 0)
      const gridH = headerHeight(title) + lines * LINE_H + ((own ? 1 : 0) + running.length + shownDone) * 66 + planned.length * 46
      const body = (
        <Box flexDirection="column" alignItems={align}>
          <Svg source={headerSvg(W, title, t)} alt={title ? `${title}: ${summary}` : summary} width={W} height={headerHeight(title)} />
          {toggleCompact}
          {isEmpty && <Text dimColor>{s.empty}</Text>}
          {own && section('h-main', s.session)}
          {own && <Svg key={MAIN} source={agentSvg(W, own, at)} alt={`${own.description}: ${modelName(own.model)}, ${own.status === 'running' ? s.isRunning : s.isIdle}`} width={W} height={66} />}
          {running.length > 0 && section('h-run', `${s.running} · ${running.length}`)}
          {running.map(a => (
            <Svg key={a.id} source={agentSvg(W, a, at)} alt={`${a.description}: ${modelName(a.model)}, ${s.isRunning}`} width={W} height={66} />
          ))}
          {finished.length > 0 && toggleDone}
          {!p.isDoneCollapsed &&
            finished.map(a => (
              <Svg key={a.id} source={agentSvg(W, a, at)} alt={`${a.description}: ${modelName(a.model)}, ${s.isFinished}`} width={W} height={66} />
            ))}
          {planned.length > 0 && section('h-plan', `${s.planned} · ${planned.length}`)}
          {planned.map(pl => (
            <Svg key={`plan-${pl.n}`} source={plannedSvg(W, pl)} alt={`${pl.n}. ${pl.title}: ${s.isPlanned}`} width={W} height={46} />
          ))}
        </Box>
      )
      if (options.backdrop !== 'dots') return body
      return (
        <Box flexDirection="column">
          {/* The grid sizes the pane; the content is placed over it, as an
              absolute Box paints over the siblings before it. */}
          {gridTiles(gridH).map((tileH, i) => (
            <Svg key={`grid-${i}`} source={gridSvg(W, tileH)} alt="dotted grid" width={W} height={tileH} />
          ))}
          <Box flexDirection="column" position="absolute" top={0} left={0} right={0}>
            {body}
          </Box>
        </Box>
      )
    }

    // Terminal: the same content in text rows.
    const cols = Math.max(24, e.props.bodyColumns || 40)
    const barW = Math.max(6, Math.min(20, cols - 34))
    // A crab of block characters where a row has room for one beside its words; another
    // surface's letters are not of one width, so its rows keep to the symbol.
    const hasCrabs = e.surface === 'terminal' && cols >= CRAB_COLUMNS + 3 + 27
    const figure = (a: AgentRun) => {
      const color = accentOf(a.type)
      const isDown = a.status === 'running' && Math.floor(at / 1000) % 2 === 1
      return (
        <Box flexDirection="column" width={CRAB_COLUMNS + 2} flexShrink={0} marginLeft={1}>
          {crabRows(capOf(a.type), color, isDown ? 1 : 0).map((runs, i) => (
            <Text key={`r${i}`} wrap="clip">
              {runs.map(([text, c, backdrop], n) => (
                <Text key={`c${n}`} color={c} backgroundColor={backdrop}>
                  {text}
                </Text>
              ))}
              {i === 1 ? <Text color={color}> {glyphOf(a.type)}</Text> : ''}
            </Text>
          ))}
        </Box>
      )
    }
    const row = (a: AgentRun) => {
      const color = accentOf(a.type)
      const ctx = ctxOf(a)
      const progress = progressOf(a)
      const model = runModel(a)
      const steps = stepsOf(a)
      const bar = progress === null ? <Text dimColor>{ctxBar(ctx, barW)}</Text> : <Text color={color}>{ctxBar(progress * 100, barW)}</Text>
      const stats = `${s.ctx} ${ctx}% · ${fmtTokens(a.contextTokens)} ≈${fmtCost(a.costUsd)} ${fmtTime(elapsed(a, at))}`
      const head = (
        <Box flexDirection="row" gap={1}>
          {hasCrabs ? null : <Text color={color}>{glyphOf(a.type)}</Text>}
          <Text bold wrap="truncate-end">
            {a.description || a.type}
          </Text>
          <Text color={a.status === 'failed' ? 'red' : a.status === 'done' ? 'green' : color}>{STATUS_GLYPH[a.status]}</Text>
        </Box>
      )
      const meta = `${model}${a.round > 1 ? ` · ${s.round} ${a.round}` : ''}${a.status === 'failed' ? ` · ${s.failed}` : ''}${a.tokens ? ` · ${fmtTokens(a.tokens)} ${s.tokensWord}` : ''}`
      if (hasCrabs) {
        return (
          <Box key={a.id} flexDirection="row" gap={1} marginBottom={1}>
            {figure(a)}
            <Box flexDirection="column" flexGrow={1}>
              {head}
              <Text wrap="truncate-end">
                <Text color={color}>{typeName(a.type)}</Text>
                <Text dimColor> · {meta}</Text>
              </Text>
              <Text wrap="truncate-end">
                {bar}
                <Text dimColor> {steps}</Text>
              </Text>
              <Text dimColor wrap="truncate-end">
                {stats}
              </Text>
            </Box>
          </Box>
        )
      }
      return (
        <Box key={a.id} flexDirection="column" marginBottom={1}>
          {head}
          <Text dimColor wrap="truncate-end">
            {'  '}
            {typeName(a.type)} · {meta}
          </Text>
          <Text wrap="truncate-end">
            {'  '}
            {bar}
            <Text dimColor>
              {' '}
              {steps ? `${steps} · ` : ''}
              {stats}
            </Text>
          </Text>
        </Box>
      )
    }

    return (
      <Box flexDirection="column">
        <Box flexDirection="row" justifyContent="space-between">
          <Text bold wrap="truncate-end">
            {title}
          </Text>
          {toggleCompact}
        </Box>
        <Text dimColor>
          ≈{fmtCost(t.cost)} · {fmtTokens(t.tokens)} {s.tokensWord} · {fmtTime(t.time)}
        </Text>
        {p.isCompact ? (
          <Text wrap="truncate-end">
            {[...(own ? [own] : []), ...running, ...finished].map(a => (
              <Text key={a.id} color={accentOf(a.type)}>
                {STATUS_GLYPH[a.status]}{' '}
              </Text>
            ))}
            {planned.map(pl => (
              <Text key={`plan-${pl.n}`} dimColor>
                ◷{' '}
              </Text>
            ))}
          </Text>
        ) : (
          <Box flexDirection="column" marginTop={1}>
            {isEmpty && <Text dimColor>{s.empty}</Text>}
            {own && <Text dimColor>{s.session}</Text>}
            {own && row(own)}
            {running.length > 0 && <Text dimColor>{s.running} · {running.length}</Text>}
            {running.map(row)}
            {finished.length > 0 && toggleDone}
            {!p.isDoneCollapsed && finished.map(row)}
            {planned.length > 0 && <Text dimColor>{s.planned} · {planned.length}</Text>}
            {planned.map(pl => {
              const tier = pl.tier in TIER_COLOR ? pl.tier : 'other'
              return (
                <Box key={`plan-${pl.n}`} flexDirection="column" marginBottom={1}>
                  <Text dimColor wrap="truncate-end">
                    <Text color={colorOf(tier)}>▢</Text> {pl.n}. {pl.title} ◷
                  </Text>
                  <Text dimColor wrap="truncate-end">
                    {'  '}
                    {tierWord(tier)} · {tierModel(tier)}
                    {pl.after.length ? ` · ${s.after} ${pl.after.join(', ')}` : ''}
                  </Text>
                </Box>
              )
            })}
          </Box>
        )}
      </Box>
    )
  })

  on('ui.render', { component: 'AbovePrompt' }, async ($, e, next) => {
    const f = await read($, flow)
    if (f === null || e.props.hasSurvey) return next(e)
    // Draw this row with the other mods' bands beneath it. Claude Code's own placeholder ({ type: 'engine' }) is
    // never nested: the desktop drops a band that nests it.
    const drawn = await Promise.resolve(next(e)).catch(() => null)
    const below = drawn && typeof drawn === 'object' && (drawn as { type?: string }).type !== 'engine' ? drawn : null

    const ui = $.ui.resolve(e)
    const { Box, Text, Button } = ui
    const list = await read($, agents)
    const crew = list.length + plannedOf(f, list).length
    const isWorking = e.props.isWorking || list.some(a => a.status === 'running')
    const crewButton = (
      <Button key="savvy-agents" label={`×${Math.max(1, crew)}`} plain onPress={() => void togglePane($)} />
    )
    const percent = `${Math.round(ratio(f, list) * 100)}%`
    const dismiss = (
      <Button
        key="savvy-dismiss"
        label="✕"
        plain
        role="dismiss"
        onPress={async () => {
          // Dismissed, the task list stays off the band until there is a new one.
          await update($, tasks, prev => ({ ...prev, isHidden: true }))
          await update($, flow, () => null)
        }}
      />
    )

    // The terminal's element table is completed with an `Svg` that draws nothing: test the surface too.
    if (e.surface !== 'terminal' && 'Svg' in ui) {
      const { Svg } = ui
      // About 8 CSS px per reported column; the rest is the count, the dismiss
      // and their gaps. No floor above the slot: a row wider than it would wrap.
      const width = Math.max(180, Math.min(1600, (e.props.bodyColumns || 100) * 8 - 96))
      return (
        <Box flexDirection="column">
          <Box flexDirection={isRtl() ? 'row-reverse' : 'row'} alignItems="center" gap={1}>
            <Svg source={rowSvg(f, width, isWorking, list)} alt={`${f.title}: ${label(f)}, ${percent}`} width={width} height={H} />
            {crewButton}
            {dismiss}
          </Box>
          {below}
        </Box>
      )
    }

    const cols = e.props.bodyColumns
    const titleW = Math.max(8, Math.min(30, f.title.length + 2, Math.floor(cols / 3)))
    const width = Math.max(6, Math.min(40, cols - titleW - 32))
    return (
      <Box flexDirection="column">
        <Box flexDirection="row" gap={2}>
          <Box width={titleW} flexShrink={0}>
            <Text color={barColor(f)}>● </Text>
            <Text wrap="truncate-end">{f.title}</Text>
          </Box>
          <Text color={barColor(f)}>{barText(f, width, list)}</Text>
          <Text bold>{label(f)}</Text>
          <Text dimColor>{percent}</Text>
          <Text>
            <Text color={CLAY}>▐</Text>
            <Text color={CLAY} backgroundColor={INK}>
              ▛
            </Text>
            <Text color={CLAY}>█</Text>
            <Text color={CLAY} backgroundColor={INK}>
              ▜
            </Text>
            <Text color={CLAY}>▌</Text>
          </Text>
          {crewButton}
          {dismiss}
        </Box>
        {below}
      </Box>
    )
  })
}
