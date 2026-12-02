# How it works

For the curious, and for anyone who wants to know what a mod can see before installing it.

## What it sees and does

`claude plugin validate plugins/savvy-progress` prints this from the code itself.

| It listens to | For |
| --- | --- |
| the start of a session | its settings; after a restart (not a compaction), it ends the rows of subagents that were cut off |
| each request Claude makes | the token counts, the model, and the **names** of the tools called. From calls that keep a task list it reads the list. It looks for a line like `[1/4] Reading the parser` in a subagent's replies, and uses it only from one it asked |
| a call to start a subagent | its type, to tell a savvy-flow worker, which moves a reported job on from its plan |
| the start of a subagent | its type, its short description and its model; it adds the request for steps to its task |
| the end of a turn | whether it finished |
| its own two tools and one command | what they are called with |
| `TaskCreate` | the number the new task got |

| It calls | For |
| --- | --- |
| the interface | the bar, the panel |
| the clock | elapsed time, once a second while something runs |
| its own memory in the session | what the bar and the panel show. It ends with the session |
| one setting and three variables | the language: `language`, `LC_ALL`, `LC_MESSAGES`, `LANG` |

It makes no network request, starts no process, reads and writes no file, and lets every tool call through as it is.

### What it adds

- **Two tools.** `progress`, with which an orchestrator reports a job to the bar (only the main session can), and `step`, with which a subagent reports its own steps. Both only draw, and neither asks for permission.
- **One command**, `/agents-info`.
- **A few lines at the end of a subagent's task**, asking for its steps. Not for forks, resumed agents, workflow agents, teammates, two built-in agents with a fixed job, or a task that already names the `step` tool. With the `steps` setting at `savvy`, only savvy-flow's workers are asked.

## Where the numbers come from

- **Tasks** are Claude's own list (`TodoWrite`, `TaskCreate` and `TaskUpdate`, or the desktop app's plan), or the job reported by savvy-flow.
- **Steps** are the agent's own words: a call to `step`, a task list of its own, or a line in its text.
- **The bar** counts finished tasks, and adds a running agent's share of its task as it goes, never quite all of it. In a reported job only the workers on its planned tasks move it; a subagent that fails or is stopped counts as `✗`, not done.
- **Tokens** are every request's input, output, cache reads and cache writes together. **ctx** is how full the model's context is after the last one.
- **Cost** is those counts at list prices, from the table in [`pricing.ts`](../plugins/savvy-progress/hooks/pricing.ts). Cache writes count at the one-hour rate. It is an estimate, not a bill.
- **Time** is the session's own working time, or its agents' if they worked on longer.

## The code

```
plugins/savvy-progress/
  hooks/
    register.tsx      the mod itself: what it listens to, the bar, the panel
    tasks.ts          follows task lists and step lines
    pricing.ts        prices, context sizes, model names
    strings.ts        the words, in English, Russian and Hebrew
    crabs/
      pixels.ts       the grid, the colours, how a drawing becomes SVG
      hats.ts         headgear
      hands.ts        what the claws hold
      crew.ts         who wears what
      roles.ts        from an agent's type to its look
      tiers.ts        the crab's body, and savvy-flow's five workers
      draw.ts         a whole crab, standing or walking
      terminal.ts     the crab in block characters
  tests/              run with: claude plugin test plugins/savvy-progress
  types/              what the mod remembers, as a contract
```

## How an agent gets its crab

1. **Its type has a costume** in [`crew.ts`](../plugins/savvy-progress/hooks/crabs/crew.ts): it wears that.
2. **Its name says what it does**: the last telling word decides, so a `test-engineer` is a tester and an `api-documenter` a writer. Words are read whole: `smart` is no artist. The colour and a small mark come from the full name, so two designers seldom look alike.
3. **Its name says nothing**: hat, hands and colour come from the name alone, the same every time. There are 1,200 outfits in 24 colours.

## How it is kept honest

The tests check, among other things, that

- no two drawn crabs are alike, in colour **or** in outline,
- every crab stands out on a light and on a dark background,
- every accent colour reads at 3:1 on both,
- no drawing leaves its grid or has a ragged row,
- in a terminal every symbol is one column wide and no two agents share symbol and colour,
- the bar, the steps and the panel say what they should, whatever a model sends them.
