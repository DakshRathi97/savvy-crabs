#!/usr/bin/env node
// Draws the pictures in assets/ from the mod's own code, so they always show what it draws.
//
//   node scripts/draw.mjs
//
// Needs Node 22.18 or newer, which runs TypeScript as it is, and nothing else.
import { mkdirSync, writeFileSync } from 'node:fs'
import { registerHooks } from 'node:module'

// The mod's files import one another without an extension, as Claude Code reads them.
registerHooks({
  resolve: (specifier, context, next) => {
    try {
      return next(specifier, context)
    } catch (error) {
      if (!specifier.startsWith('.')) throw error
      return next(`${specifier}.ts`, context)
    }
  },
})

const crabs = new URL('../plugins/savvy-progress/hooks/crabs/', import.meta.url)
const { CREW, ROLES } = await import(new URL('crew.ts', crabs))
const { accentOf, costumeOf, crab, motion } = await import(new URL('draw.ts', crabs))

const out = new URL('../assets/', import.meta.url)
mkdirSync(new URL('crew/', out), { recursive: true })

const FONT = "-apple-system,BlinkMacSystemFont,'Segoe UI',Helvetica,Arial,sans-serif"
const xml = s => s.replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c])
const draw = (type, x, y, scale, isWalking = false) => crab(x, y, costumeOf(type), false, isWalking, scale, false, accentOf(type))
const svg = (w, h, label, body) =>
  `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" role="img" aria-label="${xml(label)}">${motion(body)}${body}</svg>\n`
const save = (name, text) => {
  writeFileSync(new URL(name, out), text)
  console.log(`assets/${name}  ${(text.length / 1024).toFixed(1)} kB`)
}

// --- one picture to a family -----------------------------------------------

const CELL_W = 124
const CELL_H = 124
const SCALE = 2.6

// The count of columns that leaves the last row fullest.
const columnsFor = n => (n < 5 ? n : [7, 6, 5, 4].reduce((best, c) => ((c - (n % c)) % c < (best - (n % best)) % best ? c : best)))

// A long name takes two lines, split where it has a hyphen.
const lines = name => {
  if (name.length < 19) return [name]
  const parts = name.split('-')
  const half = Math.ceil(parts.length / 2)
  return [`${parts.slice(0, half).join('-')}-`, parts.slice(half).join('-')]
}

const family = types => {
  const columns = columnsFor(types.length)
  const rows = Math.ceil(types.length / columns)
  const body = types
    .map(({ type, name }, i) => {
      const x = (i % columns) * CELL_W
      const y = Math.floor(i / columns) * CELL_H
      const text = lines(name)
        .map((line, n) => `<text x="${x + CELL_W / 2}" y="${y + 92 + n * 14}" text-anchor="middle" font-family="${FONT}" font-size="12" fill="${accentOf(type)}">${xml(line)}</text>`)
        .join('')
      return draw(type, x + (CELL_W - 30 * SCALE) / 2, y + 4, SCALE) + text
    })
    .join('')
  return svg(columns * CELL_W, rows * CELL_H, types.map(t => t.name).join(', '), body)
}

const bare = type => type.replace(/^[^:]+:/, '')
const named = types => types.map(type => ({ type, name: bare(type) }))
const of = plugin => named(CREW.map(m => m.type).filter(t => t.startsWith(`${plugin}:`)))
const builtIn = CREW.map(m => m.type).filter(t => !t.includes(':') && !/^(cavecrew|savvy)-/.test(t))
const tiers = ['fable', 'heavy', 'careful', 'medium', 'light']

const FAMILIES = {
  'built-in': named(builtIn),
  'savvy-flow': tiers.map(t => ({ type: `savvy-${t}`, name: t })),
  cavecrew: CREW.map(m => m.type).filter(t => t.startsWith('cavecrew')).map(type => ({ type, name: type })),
  'claude-security': of('claude-security'),
  'code-modernization': of('code-modernization'),
  'pr-review-toolkit': of('pr-review-toolkit'),
  'feature-dev': of('feature-dev'),
  'math-proof': of('math-proof'),
  'plugin-dev': of('plugin-dev'),
  'agent-sdk-dev': of('agent-sdk-dev'),
  singles: [...of('champion-kit'), ...of('code-simplifier'), ...of('hookify')],
  roles: ROLES.map(r => ({ type: r.name, name: r.name })),
  'any-name': named(['zebra', 'kowalski', 'orion', 'nimbus', 'pickle', 'juno']),
}
for (const [name, types] of Object.entries(FAMILIES)) save(`crew/${name}.svg`, family(types))

// --- the parade at the top of the README, walking --------------------------

const PARADE = [
  'designer', 'Explore', 'claude-security:claude-security', 'developer', 'claude-security:scan-researcher', 'math-proof:math-proof-worker-deep',
  'claude', 'code-modernization:legacy-analyst', 'pr-review-toolkit:code-reviewer', 'feature-dev:code-architect', 'plugin-dev:agent-creator',
]
const STEP = 78
save('parade.svg', svg(PARADE.length * STEP, 78, 'A row of pixel crabs, each dressed for its job', PARADE.map((t, i) => draw(t, i * STEP + 3, 4, 2.4, true)).join('')))

// --- the plugin's icon; plugins/savvy-progress/.claude-plugin/icon.png is this, at 512 px ---

save('icon.svg', svg(512, 512, 'A pixel crab in a beret, with a palette and a brush', `<rect width="512" height="512" rx="104" fill="#262624"/>${draw('designer', 61, 78, 13)}`))
