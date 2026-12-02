export type Phase = 'plan' | 'design' | 'delegate' | 'review' | 'close'

export type PlannedTask = {
  title: string
  tier: string
  after: number[]
}

export type Flow = {
  title: string
  total: number
  done: number
  running: number
  phase: Phase
  isFinished: boolean
  tasks: PlannedTask[]
  /**
   * What the band follows when nobody reports: Claude's own task list, or the
   * subagents at work. Absent on a flow reported through the `progress` tool.
   */
  source?: 'tasks' | 'agents'
  /**
   * When the flow began. A followed flow's subagents started no earlier; a reported
   * flow that names no tasks is moved only by runs since.
   */
  since?: number
  /** Followed subagents that ended without an answer: the flow is over, not done. */
  failed?: number
  /** When a followed flow ended; it leaves the band a little later. */
  endedAt?: number
}

/** `idle` is the main session's alone, between its turns. */
export type AgentStatus = 'running' | 'done' | 'failed' | 'idle'

export type AgentRun = {
  id: string
  agentId?: string
  type: string
  description: string
  model: string
  effort?: string
  status: AgentStatus
  startedAt: number
  endedAt?: number
  contextTokens: number
  contextMax: number
  tokens: number
  costUsd: number
  steps: number
  round: number
  /** Self-reported by the worker through the `step` tool. */
  stepDone?: number
  stepTotal?: number
  stepNote?: string
  /** Asked to say its steps in its text, where it has no tool to report them by. */
  isAsked?: boolean
  /** The tool it last called, and how many calls it has made. */
  activity?: string
  calls?: number
}

/** The session's own loop, which the panel shows above its subagents. */
export type MainRun = {
  model: string
  effort?: string
  status: 'running' | 'idle'
  /** When the turn in progress, or the last one, began. */
  turnAt: number
  /** How long its finished turns took, together. */
  busyMs: number
  contextTokens: number
  contextMax: number
  tokens: number
  costUsd: number
  activity?: string
  calls: number
}

export type TaskItem = {
  id?: string
  title: string
  status: 'pending' | 'in_progress' | 'completed'
}

/** Claude's own task list, as its calls left it. */
export type TaskList = {
  items: TaskItem[]
  touchedAt: number
  /** Dismissed from the band until the next new list. */
  isHidden: boolean
}

export type Panel = {
  isCompact: boolean
  isDoneCollapsed: boolean
  autoOpenedFor: string
}

declare module 'claude-code' {
  interface PluginState {
    'savvy-progress': {
      flow: Flow | null
      agents: AgentRun[]
      panel: Panel
      now: number
      main: MainRun | null
      list: TaskList
    }
  }
}
