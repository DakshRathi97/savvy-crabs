import { expect, mock, test } from 'claude-code/testing'
import type { Engine } from 'claude-code/testing'
import type { On } from 'claude-code'

const PLUGIN = 'savvy-progress'
const PROGRESS = 'mcp__savvy-progress__progress'
const STEP = 'mcp__savvy-progress__step'
const PLAN = 'mcp__ccd_turn__update_plan'
const MODEL = 'claude-opus-5-5'
const band = { hasSurvey: false, isCollapsed: false, isWorking: false, maxRows: 4, bodyColumns: 100, scroll: { offset: 0, bodyRows: 4 }, view: {} }
const pane = { title: '', isFocused: false, bodyColumns: 60, placement: 'dock', scroll: { offset: 0, bodyRows: 30 }, view: {} } as const

type Use = { name: string; input: unknown }
type Spawned = { prompt: string; subagentType: string; resume?: { agentId: string } }

/** A session whose engine answers each request with the tool calls put in `next`. */
const session = async ($: Engine, on: On) => {
  const clock = mock.clock(on, { now: 1_000_000 })
  mock.env(on, { LANG: 'en_US.UTF-8' })
  on('settings.read', async () => ({ value: {} }) as never)
  on('session.start', async () => ({ cwd: '/repo' }) as never)
  on('tool.register', (() => ({ value: {} })) as never)
  on('command.register', (() => ({ value: {} })) as never)
  const opened: string[] = []
  const closed: string[] = []
  const panes: { id: string; isPlaced: boolean }[] = []
  on('ui.open', (_$, e) => {
    opened.push(e.id)
    return { value: { isPlaced: true } }
  })
  on('ui.close', ((_$: unknown, e: { id: string }) => {
    closed.push(e.id)
    return { value: {} }
  }) as never)
  on('ui.panes', (() => ({ value: panes })) as never)
  const spawned: Spawned[] = []
  let n = 0
  on('agent.spawn', ((_$: unknown, e: Spawned) => {
    spawned.push({ prompt: e.prompt, subagentType: e.subagentType })
    return { model: MODEL, agentId: e.resume?.agentId ?? `a${++n}` }
  }) as never)
  on('turn.complete', (() => ({ text: '' })) as never)
  on('tool.call', { tool: 'TaskCreate' }, ((_$: unknown, e: { subject: string }) => ({ result: { task: { id: String(40 + e.subject.length), subject: e.subject } } })) as never)
  let reply: Use[] = []
  let answer = ''
  on('turn.step', async function* () {
    return { turnId: 'turn', index: 0, answer, toolUses: reply, stopReason: 'tool_use', usage: { model: MODEL, input_tokens: 1000, output_tokens: 500, cache_read_input_tokens: 20_000, cache_creation_input_tokens: 0 } } as never
  })
  await $.session.start({ source: 'startup', cwd: '/repo', surface: 'desktop', isInteractive: true } as never)

  const step = async (uses: Use[] = [], agentId?: string, text = '') => {
    reply = uses
    answer = text
    const stream = ($.turn.step as (e: unknown) => AsyncIterable<unknown>)({ turnId: 'turn', index: 0, model: MODEL, effort: 'high', messageCount: 1, ...(agentId ? { agentId } : {}) })
    for await (const _ of stream) void _
  }
  const spawn = async (description: string, subagentType = 'general-purpose', more: object = {}) => {
    await $.agent.spawn({ tool_use_id: `t-${description}`, prompt: 'Do it.', description, subagentType, provider: 'engine', parentModel: MODEL, background: false, fork: false, ...more } as never)
    return `a${n}`
  }
  const end = (agentId?: string, reason = 'answer') => ($.turn.complete as (e: unknown) => Promise<unknown>)({ turnId: 'turn', reason, answer: 'ok', usage: null, ...(agentId ? { agentId } : {}) })
  const bar = async () => {
    const ui = await $.ui.mount({ plugin: PLUGIN, surface: 'terminal', component: 'AbovePrompt', props: band })
    const texts = (await ui.findAll({ type: 'Text' })).map(t => t.text ?? '')
    const crew = (await ui.find({ key: 'savvy-agents' }))?.props.label
    await ui.unmount()
    return texts.length ? { texts, crew } : null
  }
  const says = async () => {
    const b = await bar()
    return b && [b.texts.find(t => /^(Tasks|Done|Plan|Review|Design)/.test(t)), b.texts.find(t => /^\d+%$/.test(t))].join(' ')
  }
  const rows = async () => {
    const ui = await $.ui.mount({ plugin: PLUGIN, surface: 'desktop', component: 'Pane', requestId: 'savvy-agents', props: pane })
    const found = (await ui.findAll({ type: 'Svg' })).map(el => String(el.props.source)).filter(r => r.includes('class="c-'))
    await ui.unmount()
    return found
  }
  return { clock, opened, closed, panes, spawned, step, spawn, end, bar, says, rows }
}

const PLAN3 = [
  { content: 'Read the code', status: 'in_progress' },
  { content: 'Fix the bug', status: 'pending' },
  { content: 'Run the tests', status: 'pending' },
]

test('band: follows the desktop task list, with nobody reporting', async ($, on) => {
  const s = await session($, on)
  expect(await s.bar()).toBe(null)
  await s.step([{ name: PLAN, input: { items: PLAN3 } }])
  expect(await s.says()).toBe('Tasks 0/3 0%')
  expect((await s.bar())?.texts).toContain('Read the code')
  await s.step([{ name: PLAN, input: { advance: true } }])
  expect(await s.says()).toBe('Tasks 1/3 33%')
  expect((await s.bar())?.texts).toContain('Fix the bug')
  // Out of order: the third is done, the second goes on until it is too.
  await s.step([{ name: PLAN, input: { done: [3] } }])
  expect(await s.says()).toBe('Tasks 2/3 67%')
  await s.step([{ name: PLAN, input: { items: PLAN3 } }])
  await s.step([{ name: PLAN, input: { advance: true } }])
  await s.step([{ name: PLAN, input: { advance: true } }])
  expect(await s.says()).toBe('Tasks 2/3 67%')
  expect((await s.bar())?.texts).toContain('Run the tests')
  await s.step([{ name: PLAN, input: { items: PLAN3, scope: 'continuation' } }])
  await s.step([{ name: PLAN, input: { done: [1], start: 3 } }])
  expect((await s.bar())?.texts).toContain('Run the tests')
  await s.step([{ name: 'mcp__ccd_turn__wrap_up', input: { recap: 'Fixed.' } }])
  expect(await s.says()).toBe('Done 100%')
})

test('band: a finished list it followed leaves by itself, a reported one stays', async ($, on) => {
  const s = await session($, on)
  await s.step([{ name: PLAN, input: { items: PLAN3 } }])
  await s.step([{ name: 'mcp__ccd_turn__wrap_up', input: {} }])
  await s.clock.advance(20_000)
  expect(await s.says()).toBe('Done 100%')
  await s.clock.advance(15_000)
  expect(await s.bar()).toBe(null)

  await $.tool.call({ tool: PROGRESS, title: 'Harbour cafe', total: 2, done: 2, finished: true } as never)
  await s.clock.advance(60_000)
  expect(await s.says()).toBe('Done 100%')
})

test("band: follows Claude Code's own lists", async ($, on) => {
  const s = await session($, on)
  await s.step([{ name: 'TodoWrite', input: { todos: [{ content: 'One', status: 'completed', activeForm: '' }, { content: 'Two', status: 'in_progress', activeForm: '' }] } }])
  expect(await s.says()).toBe('Tasks 1/2 50%')

  await s.step([{ name: 'TodoWrite', input: { todos: [{ content: 'One', status: 'completed', activeForm: '' }, { content: 'Two', status: 'completed', activeForm: '' }] } }])
  // The first task after a finished list starts a new one; ids come with the answers.
  for (const subject of ['Alpha', 'Be']) {
    await s.step([{ name: 'TaskCreate', input: { subject, description: 'x' } }])
    await $.tool.call({ tool: 'TaskCreate', subject, description: 'x' } as never)
  }
  expect(await s.says()).toBe('Tasks 0/2 0%')
  await s.step([{ name: 'TaskUpdate', input: { taskId: '45', status: 'completed' } }])
  expect(await s.says()).toBe('Tasks 1/2 50%')
  // An id it never saw changes nothing.
  await s.step([{ name: 'TaskUpdate', input: { taskId: '999', status: 'completed' } }])
  expect(await s.says()).toBe('Tasks 1/2 50%')
  await s.step([{ name: 'TaskUpdate', input: { taskId: '42', status: 'deleted' } }])
  expect(await s.says()).toBe('Done 100%')
})

test('band: a list in any shape draws something or nothing, never fails', async ($, on) => {
  const s = await session($, on)
  const odd: unknown[] = [null, 7, 'x', {}, { items: 'no' }, { items: [null, 3, { content: 5 }, {}] }, { done: ['x', -1, 99], start: 'y' }, { todos: null }, { subject: 12 }, { taskId: {} }]
  for (const name of [PLAN, 'TodoWrite', 'TaskCreate', 'TaskUpdate', 'mcp__ccd_turn__wrap_up', '__proto__', 'constructor']) {
    for (const input of odd) await s.step([{ name, input }])
  }
  expect(await s.bar()).toBe(null)
  await s.step([{ name: PLAN, input: { items: Array.from({ length: 400 }, (_, i) => ({ content: 'T'.repeat(500) + i, status: 'pending' })) } }])
  expect(await s.says()).toBe('Tasks 0/100 0%')
})

test('band: what is reported comes before what is followed', async ($, on) => {
  const s = await session($, on)
  await $.tool.call({ tool: PROGRESS, title: 'Harbour cafe', phase: 'review', total: 4, done: 3 } as never)
  await s.step([{ name: PLAN, input: { items: PLAN3 } }])
  await s.spawn('Something')
  expect(await s.says()).toBe('Review 3/4 75%')
  expect((await s.bar())?.texts).toContain('Harbour cafe')
  await $.tool.call({ tool: PROGRESS, finished: true } as never)
  await s.step([{ name: PLAN, input: { advance: true } }])
  expect(await s.says()).toBe('Tasks 1/3 33%')
})

test('band: follows any subagents when there is no list, by their own steps', async ($, on) => {
  const s = await session($, on)
  const a = await s.spawn('Build the page', 'Explore')
  const b = await s.spawn('Draw the logo', 'acme:designer')
  expect(await s.says()).toBe('Tasks 0/2 0%')
  expect((await s.bar())?.crew).toBe('×2')
  await $.tool.call({ tool: STEP, agentId: a, total: 4, done: 2, note: 'Layout' } as never)
  // Half of one of two tasks, and a step under way is never counted whole.
  expect(await s.says()).toBe('Tasks 0/2 23%')
  await s.end(a)
  expect(await s.says()).toBe('Tasks 1/2 50%')
  await s.end(b)
  expect(await s.says()).toBe('Done 100%')
  // One more later is a new start.
  await s.clock.advance(5000)
  await s.spawn('Check it')
  expect(await s.says()).toBe('Tasks 0/1 0%')
})

test('band: a subagent that fails or is stopped is not done', async ($, on) => {
  const s = await session($, on)
  const a = await s.spawn('Build the page')
  await s.end(a, 'aborted')
  expect(await s.says()).toBe('Tasks 0/1 · ✗1 0%')
  await s.clock.advance(5000)
  const b = await s.spawn('Two')
  const c = await s.spawn('Three')
  await s.end(b)
  await s.end(c, 'error')
  expect(await s.says()).toBe('Tasks 1/2 · ✗1 50%')
})

test('band: a savvy worker with nothing reported leaves no bar behind', async ($, on) => {
  // The engine's side of the call: the worker runs and answers inside it.
  let run = async (_description: string, _type: string): Promise<unknown> => undefined
  on('tool.call', { tool: 'Agent' }, (async (_$: unknown, e: { description: string; subagent_type: string }) => {
    await run(e.description, e.subagent_type)
    return { result: 'ok' }
  }) as never)
  const s = await session($, on)
  run = async (description, type) => s.end(await s.spawn(description, type))
  await $.tool.call({ tool: 'Agent', subagent_type: 'savvy-flow:savvy-light', description: 'Fix the parser', prompt: 'Do it.' } as never)
  expect(await s.says()).toBe('Done 100%')
  await s.clock.advance(31_000)
  expect(await s.bar()).toBe(null)
})

test('band: a restart ends the subagents that were at work; a compaction does not', async ($, on) => {
  const s = await session($, on)
  await s.spawn('Long job')
  await s.clock.advance(5000)
  await $.session.start({ source: 'compact', cwd: '/repo', surface: 'desktop', isInteractive: true } as never)
  expect((await s.rows()).find(r => r.includes('Long job'))).toContain(' run"')
  await $.session.start({ source: 'resume', cwd: '/repo', surface: 'desktop', isInteractive: true } as never)
  expect(await s.says()).toBe('Tasks 0/1 · ✗1 0%')
  await s.clock.advance(60_000)
  const [row = ''] = (await s.rows()).filter(r => r.includes('Long job'))
  expect(row).toContain('0:05')
  expect(row).toContain('error')
  expect(row).not.toContain(' run"')
  // Over, the flow it followed leaves the band as any other.
  expect(await s.bar()).toBe(null)
})

test('band: a reported flow is moved by its own tasks, not by helpers or earlier runs', async ($, on) => {
  const s = await session($, on)
  const old = await s.spawn('Earlier job')
  await $.tool.call({ tool: STEP, agentId: old, total: 2, done: 1 } as never)
  await s.clock.advance(1000)
  await $.tool.call({ tool: PROGRESS, title: 'Quick fix', phase: 'delegate', total: 2 } as never)
  // With no tasks named, only the runs since it began.
  expect(await s.says()).toBe('Tasks 0/2 0%')
  await $.tool.call({ tool: PROGRESS, title: 'Harbour cafe', phase: 'delegate', tasks: [{ title: 'Build the page', tier: 'light' }, { title: 'Draw the logo', tier: 'light' }] } as never)
  await s.end(await s.spawn('Look around', 'Explore'))
  expect(await s.says()).toBe('Tasks 0/2 0%')
  const a = await s.spawn('Build the page', 'savvy-flow:savvy-light')
  await $.tool.call({ tool: STEP, agentId: a, total: 4, done: 1 } as never)
  expect(await s.says()).toBe('Tasks 0/2 11%')
})

test('band: a report takes over from a followed flow, and a stray one after the end changes nothing', async ($, on) => {
  const s = await session($, on)
  const a = await s.spawn('Look around')
  await $.tool.call({ tool: PROGRESS, total: 3, done: 1, phase: 'delegate' } as never)
  await s.end(a)
  expect(await s.says()).toBe('Tasks 1/3 33%')
  await $.tool.call({ tool: PROGRESS, finished: true } as never)
  const stray = (await $.tool.call({ tool: PROGRESS, done: 2 } as never)) as { result?: unknown }
  expect(String(stray.result)).toMatch(/^ignored/)
  expect(await s.says()).toBe('Done 100%')
  expect((await s.bar())?.texts).toContain('savvy-flow')
})

test("band: a list left over from an earlier turn gives way to this turn's agents", async ($, on) => {
  const s = await session($, on)
  await s.step([{ name: PLAN, input: { items: PLAN3 } }])
  await s.end()
  await s.clock.advance(10_000)
  await s.step()
  await s.spawn('Look around')
  expect((await s.bar())?.texts).toContain('Look around')
  // Touched again, the list is back.
  await s.step([{ name: PLAN, input: { advance: true } }])
  expect(await s.says()).toBe('Tasks 1/3 33%')
})

test('band: dismissed, the list stays away until the next one', async ($, on) => {
  const s = await session($, on)
  await s.step([{ name: PLAN, input: { items: PLAN3 } }])
  const ui = await $.ui.mount({ plugin: PLUGIN, surface: 'desktop', component: 'AbovePrompt', props: band })
  await ui.press({ key: 'savvy-dismiss' })
  await ui.unmount()
  expect(await s.bar()).toBe(null)
  await s.step([{ name: PLAN, input: { advance: true } }])
  expect(await s.bar()).toBe(null)
  await s.step([{ name: PLAN, input: { items: PLAN3.slice(0, 2) } }])
  expect(await s.says()).toBe('Tasks 0/2 0%')
})

test('band: set to savvy, it shows only what is reported', { options: { band: 'savvy' } }, async ($, on) => {
  const s = await session($, on)
  await s.step([{ name: PLAN, input: { items: PLAN3 } }])
  await s.spawn('Something')
  expect(await s.bar()).toBe(null)
  await $.tool.call({ tool: PROGRESS, title: 'Harbour cafe', total: 2, done: 1, phase: 'delegate' } as never)
  expect(await s.says()).toBe('Tasks 1/2 50%')
})

test('steps: any subagent is asked to report, where it can', async ($, on) => {
  const s = await session($, on)
  await s.spawn('One', 'general-purpose')
  await s.spawn('Two', 'claude-security:explore')
  await s.spawn('Three', 'savvy-flow:savvy-light')
  for (const { prompt } of s.spawned) {
    expect(prompt).toContain('Do it.')
    expect(prompt.split(STEP)).toHaveLength(2)
  }
  expect(s.spawned[2]?.prompt).toContain('before any other work')
  // Not those with a fixed few tools, nor a run whose prompt is not ours to add to.
  s.spawned.length = 0
  await s.spawn('Four', 'statusline-setup')
  await s.spawn('Five', 'general-purpose', { resume: { agentId: 'a1' } })
  await s.spawn('Six', 'workflow-subagent', { workflow: { runId: 'wf_1', agentIndex: 1 } })
  await s.spawn('Seven', 'scout', { isTeammate: true })
  await s.spawn('Eight', 'fork', { tool_use_id: '', fork: true })
  await s.spawn('Nine', 'general-purpose', { prompt: `Already says ${STEP}.` })
  expect(s.spawned.map(x => x.prompt)).toEqual(['Do it.', 'Do it.', 'Do it.', 'Do it.', 'Do it.', `Already says ${STEP}.`])
})

test('steps: one with no tool for it says its steps in its text', async ($, on) => {
  const s = await session($, on)
  const a = await s.spawn('Read the page', 'web-fetch')
  expect(s.spawned[0]?.prompt).toContain('[1/4]')
  expect(s.spawned[0]?.prompt).not.toContain(STEP)
  const row = async (d: string) => (await s.rows()).find(r => r.includes(d)) ?? ''
  await s.step([{ name: 'WebFetch', input: {} }], a, 'Sure.\n[1/3] Opening the docs')
  expect(await row('Read the page')).toContain('0/3 · Opening the docs')
  await s.step([{ name: 'WebFetch', input: {} }], a, '[2/3] Reading limits\n**[3/3]** Checking `prices`\n')
  expect(await row('Read the page')).toContain('2/3 · Checking prices')
  // Anything else in brackets is only text.
  for (const text of ['see [4/9] in the log', '[12/400] files', '[0/0] none', 'a[1/2]', '']) await s.step([{ name: 'WebFetch', input: {} }], a, text)
  expect(await row('Read the page')).toContain('2/3 · Checking prices')
  // And nobody's who was not asked.
  const b = await s.spawn('Set it up', 'statusline-setup')
  await s.step([{ name: 'Read', input: {} }], b, '[1/2] Something')
  expect(await row('Set it up')).toContain('Reading · 1 call<')
})

test('steps: set to savvy, only savvy workers are asked', { options: { steps: 'savvy' } }, async ($, on) => {
  const s = await session($, on)
  await s.spawn('One', 'general-purpose')
  await s.spawn('Two', 'savvy-heavy')
  expect(s.spawned.map(x => x.prompt.includes(STEP))).toEqual([false, true])
})

test('panel: a row says what its agent does, its tasks, model, tokens, context, cost and time', async ($, on) => {
  const s = await session($, on)
  const a = await s.spawn('Review the whole kit', 'pr-review-toolkit:code-reviewer')
  await s.step([{ name: 'Grep', input: {} }, { name: 'Read', input: {} }], a)
  await s.clock.advance(44_000)
  let [row = ''] = (await s.rows()).filter(r => r.includes('Review the whole kit'))
  for (const part of ['>code-reviewer<', 'Opus 5.5 · high', '22k tokens', 'Reading · 2 calls', 'ctx 2% · 22k', '0:44']) expect(row).toContain(part)
  await $.tool.call({ tool: STEP, agentId: a, total: 3, done: 1, note: 'Brief' } as never)
  ;[row = ''] = (await s.rows()).filter(r => r.includes('Review the whole kit'))
  expect(row).toContain('1/3 · Brief')
  // A list of its own counts as its steps.
  await s.step([{ name: 'TodoWrite', input: { todos: [{ content: 'A', status: 'completed' }, { content: 'B', status: 'completed' }, { content: 'See C', status: 'in_progress' }] } }], a)
  ;[row = ''] = (await s.rows()).filter(r => r.includes('Review the whole kit'))
  expect(row).toContain('2/3 · See C')
  await s.end(a)
  ;[row = ''] = (await s.rows()).filter(r => r.includes('Review the whole kit'))
  expect(row).toContain('stroke="#3B9C5F"')
  // Answered, it is through all its steps.
  expect(row).toContain('>3/3<')
})

test('panel: a long name never runs into the numbers', async ($, on) => {
  const s = await session($, on)
  const a = await s.spawn('A task', `acme:${'very-long-agent-name-'.repeat(5)}`)
  await s.step([], a)
  const [row = ''] = (await s.rows()).filter(r => r.includes('A task'))
  expect(/<tspan fill="#[0-9A-F]+">([^<]*)<\/tspan>/.exec(row)?.[1]).toMatch(/…$/)
  expect(row).toContain('22k tokens')
})

test("panel: the session's own row has its tasks and numbers, and adds up", async ($, on) => {
  const s = await session($, on)
  await s.step([{ name: PLAN, input: { items: PLAN3 } }, { name: 'Bash', input: {} }])
  await s.clock.advance(5000)
  await s.step([{ name: PLAN, input: { advance: true } }])
  let [row = ''] = await s.rows()
  for (const part of ['Main session', 'Opus 5.5', '43k tokens', '1/3 · Fix the bug', '0:05', 'c-role run']) expect(row).toContain(part)
  const ui = await $.ui.mount({ plugin: PLUGIN, surface: 'desktop', component: 'Pane', requestId: 'savvy-agents', props: pane })
  const alt = (await ui.findAll({ type: 'Svg' })).map(x => String(x.props.alt)).find(x => x.includes('tokens'))
  expect(alt).toBe('≈$0.04, 43k tokens, 0:05')
  await ui.unmount()
  // Between turns it rests, and its clock with it.
  await s.end()
  await s.clock.advance(60_000)
  ;[row = ''] = await s.rows()
  expect(row).toContain('0:05')
  expect(row).not.toContain(' run"')
})

test("panel: the time is the agents' when they work on after the session's turn", async ($, on) => {
  const s = await session($, on)
  await s.step()
  await s.spawn('Long job')
  await s.clock.advance(5000)
  await s.end()
  await s.clock.advance(55_000)
  const ui = await $.ui.mount({ plugin: PLUGIN, surface: 'desktop', component: 'Pane', requestId: 'savvy-agents', props: pane })
  const alt = (await ui.findAll({ type: 'Svg' })).map(x => String(x.props.alt)).find(x => x.includes('tokens'))
  expect(alt).toMatch(/, 1:00$/)
  await ui.unmount()
})

test('panel: a new reported flow adds up from its own start', async ($, on) => {
  const s = await session($, on)
  await s.step()
  expect((await s.rows())[0]).toContain('22k tokens')
  await $.tool.call({ tool: PROGRESS, title: 'Harbour cafe', total: 2, phase: 'delegate' } as never)
  expect((await s.rows())[0]).not.toContain('tokens')
  // The flow's count is the session's own.
  await $.tool.call({ tool: PROGRESS, total: 4, done: 3, phase: 'review' } as never)
  expect((await s.rows())[0]).toContain('3/4 · Review')
})

test("panel: the session's row can be left out", { options: { mainRow: 'off' } }, async ($, on) => {
  const s = await session($, on)
  await s.step()
  expect(await s.rows()).toHaveLength(0)
  await s.spawn('One')
  expect(await s.rows()).toHaveLength(1)
})

test('panel: opens for any subagent, once, and not for savvy alone when so set', async ($, on) => {
  const s = await session($, on)
  await s.spawn('One')
  await s.spawn('Two')
  expect(s.opened).toEqual(['savvy-agents'])
})

test('panel: set to savvy, another subagent does not open it', { options: { autoOpen: 'savvy' } }, async ($, on) => {
  const s = await session($, on)
  await s.spawn('One')
  expect(s.opened).toEqual([])
  await s.spawn('Two', 'savvy-flow:savvy-light')
  expect(s.opened).toEqual(['savvy-agents'])
})

test('panel: one that waits undrawn is shown by the command, not closed', async ($, on) => {
  const s = await session($, on)
  s.panes.push({ id: 'savvy-agents', isPlaced: false })
  expect(await $.command.run({ command: 'agents-info', args: '' } as never)).toMatchObject({ text: 'Agents panel opened.' })
  expect([s.opened, s.closed]).toEqual([['savvy-agents'], []])
  s.panes.splice(0, 1, { id: 'savvy-agents', isPlaced: true })
  expect(await $.command.run({ command: 'agents-info', args: '' } as never)).toMatchObject({ text: 'Agents panel closed.' })
  expect(s.closed).toEqual(['savvy-agents'])
})

test('panel: an agent woken again keeps its row, as its next round', async ($, on) => {
  const s = await session($, on)
  const a = await s.spawn('Long job')
  await $.tool.call({ tool: STEP, agentId: a, total: 3, done: 3 } as never)
  await s.clock.advance(30_000)
  await s.end(a)
  await s.clock.advance(60_000)
  await $.agent.spawn({ tool_use_id: 't9', prompt: 'More.', description: 'Long job', subagentType: 'general-purpose', provider: 'engine', parentModel: MODEL, background: true, fork: false, resume: { agentId: a } } as never)
  await s.clock.advance(5000)
  const rows = (await s.rows()).filter(r => r.includes('Long job'))
  expect(rows).toHaveLength(1)
  expect(rows[0]).toContain(' run"')
  // Its steps and clock start over.
  expect(rows[0]).toContain('round 2')
  expect(rows[0]).toContain('0:05')
  expect(rows[0]).not.toContain('3/3')
})

test('panel: opens once for each savvy-flow job, not again for its workers or other agents', async ($, on) => {
  const s = await session($, on)
  await s.step([{ name: PLAN, input: { items: PLAN3 } }])
  await s.spawn('One', 'savvy-flow:savvy-light')
  await s.step([{ name: PLAN, input: { advance: true } }])
  await s.spawn('Two', 'savvy-flow:savvy-light')
  await s.spawn('Three')
  expect(s.opened).toEqual(['savvy-agents'])
  await $.tool.call({ tool: PROGRESS, title: 'Harbour cafe', phase: 'delegate', tasks: [{ title: 'Four', tier: 'light' }] } as never)
  await s.spawn('Four', 'savvy-flow:savvy-light')
  await s.spawn('Five')
  expect(s.opened).toEqual(['savvy-agents', 'savvy-agents'])
})

test('panel: in the terminal, a failed row says so, and the compact line has the session too', async ($, on) => {
  const s = await session($, on)
  await s.step()
  await s.end(await s.spawn('Build the page'), 'error')
  const texts = async () => {
    const ui = await $.ui.mount({ plugin: PLUGIN, surface: 'terminal', component: 'Pane', requestId: 'savvy-agents', props: pane })
    const found = (await ui.findAll({ type: 'Text' })).map(t => t.text ?? '')
    await ui.unmount()
    return found
  }
  expect((await texts()).some(t => t.includes('· error'))).toBe(true)
  const ui = await $.ui.mount({ plugin: PLUGIN, surface: 'terminal', component: 'Pane', requestId: 'savvy-agents', props: pane })
  await ui.press({ key: 'compact' })
  await ui.unmount()
  const glyphs = (await texts()).filter(t => /^[●✓✗○◷] $/.test(t))
  expect(glyphs).toEqual(['● ', '✗ '])
})
