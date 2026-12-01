// Claude's own task list, followed from the calls that
// keep it, so the band needs nobody to report. Pure functions; nothing here calls `$`.
import type { TaskItem } from '../types'

const MAX_ITEMS = 100
const MAX_TITLE = 120

type Loose = Record<string, unknown>
const loose = (v: unknown): Loose => (typeof v === 'object' && v !== null ? (v as Loose) : {})

const titleOf = (v: unknown): string => {
  const t = typeof v === 'string' ? v.trim() : ''
  return t.length > MAX_TITLE ? `${t.slice(0, MAX_TITLE - 1)}…` : t
}
const statusOf = (v: unknown): TaskItem['status'] => (v === 'completed' || v === 'in_progress' ? v : 'pending')

const itemsOf = (v: unknown): TaskItem[] =>
  Array.isArray(v)
    ? v
        .map(loose)
        .map(i => ({ title: titleOf(i.content), status: statusOf(i.status) }))
        .filter(i => i.title)
        .slice(0, MAX_ITEMS)
    : []

/** The desktop app's list: a whole plan, or a step forward in it. */
const plan = (items: readonly TaskItem[], input: Loose): TaskItem[] => {
  if (Array.isArray(input.items)) return itemsOf(input.items)
  const next = items.map(t => ({ ...t }))
  if (input.advance === true) {
    for (const t of next) if (t.status === 'in_progress') t.status = 'completed'
    const pending = next.find(t => t.status === 'pending')
    if (pending) pending.status = 'in_progress'
  }
  for (const n of Array.isArray(input.done) ? input.done : []) {
    const t = next[Number(n) - 1]
    if (t) t.status = 'completed'
  }
  const started = next[Number(input.start) - 1]
  if (started) started.status = 'in_progress'
  return next
}

const isOpen = (items: readonly TaskItem[]): boolean => items.some(t => t.status !== 'completed')

/** The list after one of Claude's calls; undefined when the call keeps no list. */
export const applyCall = (items: readonly TaskItem[], tool: string, input: unknown): TaskItem[] | undefined => {
  const i = loose(input)
  switch (tool) {
    case 'TodoWrite':
      return itemsOf(i.todos)
    case 'mcp__ccd_turn__update_plan':
      return plan(items, i)
    case 'mcp__ccd_turn__wrap_up':
      // The app checks its list off as a turn wraps up.
      return items.length ? items.map(t => ({ ...t, status: 'completed' })) : undefined
    case 'TaskCreate': {
      const title = titleOf(i.subject)
      // The first task after a finished list starts a new one.
      return title ? [...(isOpen(items) ? items : []), { title, status: 'pending' as const }].slice(-MAX_ITEMS) : undefined
    }
    case 'TaskUpdate': {
      const id = String(i.taskId ?? '')
      if (!items.some(t => t.id === id)) return undefined
      if (i.status === 'deleted') return items.filter(t => t.id !== id)
      return items.map(t =>
        t.id === id ? { ...t, title: titleOf(i.subject) || t.title, status: i.status === undefined ? t.status : statusOf(i.status) } : t,
      )
    }
    default:
      return undefined
  }
}

/** Gives a task the id its creation answered with. */
export const named = (items: readonly TaskItem[], subject: unknown, id: unknown): TaskItem[] => {
  const title = titleOf(subject)
  const at = items.findIndex(t => t.id === undefined && t.title === title)
  return items.map((t, n) => (n === at ? { ...t, id: String(id) } : t))
}

/** Whether a call starts a list over, rather than moving within it. */
export const isNewList = (tool: string, input: unknown, items: readonly TaskItem[]): boolean =>
  (tool === 'TodoWrite' && !isOpen(items)) ||
  (tool === 'TaskCreate' && !isOpen(items)) ||
  (tool === 'mcp__ccd_turn__update_plan' && Array.isArray(loose(input).items))

export const doneOf = (items: readonly TaskItem[]): number => items.filter(t => t.status === 'completed').length

/** What is being done now: the task in progress, else the next one. */
export const currentOf = (items: readonly TaskItem[]): string =>
  (items.find(t => t.status === 'in_progress') ?? items.find(t => t.status === 'pending'))?.title ?? ''

/** The step an agent says it is on, `[1/4] Reading the parser`: the ones before it are done. */
export const stepLine = (text: unknown): { stepDone: number; stepTotal: number; stepNote?: string } | undefined => {
  if (typeof text !== 'string') return undefined
  const lines = [...text.matchAll(/^[ \t*`>]*\[(\d{1,2})\/(\d{1,2})\][ \t]*(.*)$/gm)]
  const [, step, total, note = ''] = lines[lines.length - 1] ?? []
  const stepTotal = Number(total)
  if (!stepTotal || stepTotal > 20) return undefined
  return { stepDone: Math.max(0, Math.min(stepTotal, Number(step)) - 1), stepTotal, stepNote: titleOf(note.replace(/[*`]+/g, '')) || undefined }
}

// What a tool call is doing, in the panel's words; another tool goes by its own name.
export type Doing = 'reading' | 'searching' | 'commands' | 'editing' | 'web' | 'directing' | 'planning'
const DOING: Readonly<Record<string, Doing>> = {
  Read: 'reading', NotebookRead: 'reading', Grep: 'searching', Glob: 'searching', LS: 'searching', ToolSearch: 'searching',
  Bash: 'commands', BashOutput: 'commands', Monitor: 'commands', Edit: 'editing', MultiEdit: 'editing', Write: 'editing', NotebookEdit: 'editing',
  WebFetch: 'web', WebSearch: 'web', Agent: 'directing', Task: 'directing', SendMessage: 'directing', Workflow: 'directing',
  TodoWrite: 'planning', TaskCreate: 'planning', TaskUpdate: 'planning', ExitPlanMode: 'planning',
}
export const doingOf = (tool: string): Doing | undefined => (Object.hasOwn(DOING, tool) ? DOING[tool] : undefined)

/** `mcp__server__take_shot` is `take shot`. */
export const toolName = (tool: string): string => tool.replace(/^mcp__.*?__/, '').replace(/[_-]+/g, ' ').trim()

// Calls that only draw the bars themselves say nothing about the work.
export const isReporting = (tool: string): boolean => /^mcp__(savvy-progress|ccd_turn)__/.test(tool)
