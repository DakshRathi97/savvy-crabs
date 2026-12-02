# Changelog

## 2.1.0

- savvy-flow's five workers are a marching band of this fork's own: a drum major for fable, and the sousaphone, snare drum, fanfare trumpet and piccolo for heavy, careful, medium and light. They replace the costumes the original drew.
- The crab in the progress bar is the session's own, in its red cape.
- 66 drawn costumes in all.

## 2.0.0

The first release of this fork, from [savvy-progress 1.2.1](https://github.com/johnnyvizz/claude-kit/tree/main/plugins/savvy-progress).

### The bar

- Follows Claude's own task list, or any subagents at work, when nothing reports a job to it.
- Moves with the steps of the agents at work, not only when a task is done.
- Leaves by itself half a minute after what it followed is finished.

### The panel

- A row for the session itself, with its tasks, model, tokens, context, cost and time.
- What each agent is doing, and the tokens it used.
- Any subagent reports its steps: by the `step` tool, by a task list of its own or, where it has neither, by a line in its text.
- Opens for any subagent by default, not only savvy-flow's (`autoOpen`).
- Plain background; the dotted one is a setting (`backdrop`).
- A pane minimized to the corner of the desktop app shows its one-line self.

### The crabs

- 61 drawn costumes, 25 roles and an outfit for any other name, a third larger in the panel.
- Crabs in the terminal.
- Drawn in a fraction of the markup, so a crowded panel stays light.

### Fixed

- `/agents-info` closed a panel that was open but waiting for a wider window; it shows it now.
- savvy-flow's workers were not recognised when installed as a plugin (`savvy-flow:savvy-light`).
- A subagent woken again lost the numbers it had.
- A long agent name ran into the rest of its row.

### Other

- New settings: `band`, `steps`, `mainRow` and `backdrop`.
- The code is in modules, and 34 tests joined the 24 there were.
- session-band, the kit's third plugin, is not in this fork.

savvy-flow is 1.2.0, as published.
