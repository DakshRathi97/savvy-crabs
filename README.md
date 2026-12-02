<p align="center">
  <img src="assets/parade.svg" alt="A row of pixel crabs, each dressed for its job and walking" width="860">
</p>

<h1 align="center">Savvy Crabs</h1>

<p align="center">
  A progress bar and a live agents panel for <a href="https://claude.com/claude-code">Claude Code</a>,<br>
  where every agent is a little crab dressed for its job.
</p>

<p align="center">
  <a href="#install">Install</a> ·
  <a href="#use-it">Use it</a> ·
  <a href="docs/CRABS.md">Meet the crabs</a> ·
  <a href="#settings">Settings</a> ·
  <a href="CONTRIBUTING.md">Draw your own</a>
</p>

---

This is a fork of [johnnyvizz/claude-kit](https://github.com/johnnyvizz/claude-kit). It takes that kit's **savvy-progress** mod, makes it work with everything Claude does instead of one workflow, and draws a crab for every kind of agent. [What is different](#what-is-different-from-the-original) has the list.

## What you get

**A progress bar above the prompt.** What Claude is on, how many tasks are done, and a bar that moves as the agents work.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="assets/bar-dark.png">
  <img src="assets/bar-light.png" alt="Two progress bars: 'Harbour cafe, Review 3/4, 83%' and 'Design the empty cart, Tasks 2/5, 40%'" width="870">
</picture>

**A panel of agents.** The session and every subagent: what it is doing, steps done, model, tokens, context, cost and time, and the total of it all.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="assets/panel-dark.png">
  <img src="assets/panel-light.png" alt="The agents panel twice: on the left a savvy-flow job with one worker running and three finished, on the right a session with seven subagents running" width="924">
</picture>

**A crab for every agent.** 63 drawn costumes for the agents in Claude Code, its official plugins and savvy-flow, 25 roles for agents you write yourself, and an outfit of its own for any other name. Working crabs walk, and their tools move.

<p align="center"><img src="assets/crew/claude-security.svg" alt="The seventeen crabs of the claude-security plugin" width="744"></p>

It works in the terminal too, where the crabs are drawn in block characters:

<p align="center"><img src="assets/terminal.png" alt="The agents panel in a terminal" width="460"></p>

<sub>The pictures are the mod's own output with example work in it.</sub>

## Install

You need a recent Claude Code: **2.1.287 or newer** in the terminal, or an up-to-date desktop app. Type `claude --version` to see yours.

> [!IMPORTANT]
> If you have the original savvy-progress, remove it first. Both have the same name and add the same tools.
> ```bash
> claude plugin uninstall savvy-progress
> ```

### From a shell

```bash
claude plugin install savvy-progress --marketplace DakshRathi97/savvy-crabs
```

That is the whole mod. To also get the `/savvy-flow` workflow it was made for ([what that is](#savvy-flow-optional)):

```bash
claude plugin install savvy-flow --marketplace DakshRathi97/savvy-crabs
```

### In a Claude Code terminal session

```
/plugin install savvy-progress --marketplace DakshRathi97/savvy-crabs
```

Answer `y` to add the marketplace, then press Enter on the scope you want. **User** is every project on your computer.

### In the desktop app

1. In a **Code** session, click **+** next to the prompt box and choose **Plugins**.
2. Choose **Add marketplace** and enter `DakshRathi97/savvy-crabs`.
3. Choose **savvy-progress** and add it.

Then **start a new session**, and that is it. [docs/INSTALL.md](docs/INSTALL.md) has VS Code, installing by hand, updating, removing and what to do when something does not show up.

> [!NOTE]
> Mods run in Claude Code: the terminal, the desktop app's Code tab and the VS Code extension. The normal Claude chat does not run them.

## Use it

Nothing to set up. Start a new session and ask for something with a few steps.

| To | Do this |
| --- | --- |
| Show or hide the panel | `/agents-info` |
| Bring the panel forward | `/agents-info open` |
| Open it from the bar | Click `×4`, the number of agents |
| Shrink the panel to one line | **Collapse** |
| Put the bar away | Click `✕`; it is back with the next task list, job or subagent |
| Run a whole job with a plan and workers | `/savvy-flow:savvy-flow <task>` (needs [savvy-flow](#savvy-flow-optional)) |

The bar follows whichever of these there is, in this order: a job an orchestrator reports (savvy-flow does), Claude's own task list, the subagents at work. The panel opens by itself, in a window wide enough for it: once when the first subagent of a session starts, and once for each savvy-flow job. Closed, it stays closed until then.

## The crabs

A plugin's agents are a family: they share a hat, and what they carry says what each one does. Nobody looks like anybody else, and a test makes sure of it.

| Family | You can tell them by |
| --- | --- |
| Built into Claude Code | a costume each: Explore is a pirate, Plan a draughtsman, claude wears the crown |
| claude-security | the guard, its castle, its medics and its scanners |
| code-modernization | flying caps, brass goggles, a scarf |
| pr-review-toolkit | a green eyeshade, a pencil behind the ear, a bow tie |
| feature-dev | a hood |
| math-proof | the professor's hair and moustache |
| plugin-dev | a plug for a hat |
| agent-sdk-dev | a terminal for a head |
| savvy-flow | a marching band: the heavy tier plays the sousaphone, the light one the piccolo |
| **Your own agents** | dressed by their name: a `ui-designer` gets a beret and a palette, a `backend-developer` headphones and a laptop |

[**Meet all of them →**](docs/CRABS.md)

## Settings

| Setting | Values (default first) | What it changes |
| --- | --- | --- |
| `band` | `auto`, `savvy` | The bar follows anything, or only what is reported to it |
| `steps` | `all`, `savvy` | Which subagents are asked to report their steps |
| `autoOpen` | `any`, `savvy` | Whose start opens the panel |
| `mainRow` | `on`, `off` | The session's own row in the panel |
| `backdrop` | `plain`, `dots` | The panel's background |
| `language` | `auto`, `en`, `ru`, `he` | The panel's language |

Set them with `/plugin configure savvy-progress@savvy-crabs` in a terminal session, or in `~/.claude/settings.json`:

```json
{
  "pluginConfigs": {
    "savvy-progress@savvy-crabs": { "options": { "mainRow": "off", "steps": "savvy" } }
  }
}
```

## Good to know

- **Subagents get a line added to their task** asking them to report their steps, which takes a few small calls each. Set `steps` to `savvy` to ask only savvy-flow's workers. Agents that do not report show what they are doing instead, like `Reading · 2 calls`.
- **Cost is an estimate** from token counts at list prices, not your bill.
- **It stays on your computer.** The mod makes no network request, starts no process and touches no file. [docs/HOW-IT-WORKS.md](docs/HOW-IT-WORKS.md) lists everything it sees and does.
- **Mods are an early-access part of Claude Code**, so an update can break one. This was built and tested on 2.1.330 and 2.1.333, on macOS.

### savvy-flow (optional)

`savvy-flow` is johnnyvizz's workflow, unchanged: `/savvy-flow:savvy-flow <task>` has Claude plan the job, hand it to five tiers of worker agents and review what comes back. The bar then names the job and counts its accepted tasks. Before you use it, know that it:

- adds about 576 tokens to every session,
- runs `git init` and commits by itself in any folder that is not a git repository yet (it never pushes),
- has one worker, `savvy-fable`, that needs access to the Fable model.

## What is different from the original

| | [savvy-progress 1.2.1](https://github.com/johnnyvizz/claude-kit/tree/main/plugins/savvy-progress) | This edition |
| --- | --- | --- |
| The bar shows | what savvy-flow reports | that, Claude's own task list, or any subagents |
| Steps of | savvy-flow's workers | any subagent, by a tool or, where it has none, by a line in its text |
| The panel lists | subagents | the session too, with what each is doing and the tokens it used |
| Costumes | five tiers and Explore; a plain crab for the rest | 63 drawn, 25 roles, and one for any other name |
| In a terminal | a symbol | a crab |
| `/agents-info` | closed a panel that was open but not shown | shows it |
| savvy-flow's workers, installed as a plugin | not recognised | recognised |

session-band, the kit's third plugin, is not in this fork; get it from [the original](https://github.com/johnnyvizz/claude-kit).

## What is in here

```
plugins/
  savvy-progress/     the mod
    hooks/            its code: register.tsx is the mod, crabs/ draws the crabs
    tests/            what it promises
    types/            the shape of what it remembers
  savvy-flow/         johnnyvizz's workflow, as published
docs/                 installing, the gallery, how it works
assets/               the pictures
scripts/draw.mjs      draws the crab pictures (the SVGs) from the mod's own code
```

## Credits

- **[johnnyvizz](https://github.com/johnnyvizz)** made savvy-progress and savvy-flow: the idea, the panel, the bar and the crab that walks. Every costume here is new.
- johnnyvizz credits **DockCrab** (Clawdy) for the pixel crab's body.
- Clawd, the crab, is Anthropic's. This is a fan-made mod: it is not made, endorsed or supported by Anthropic.

[MIT](LICENSE): do what you like with it, and keep the notice.
