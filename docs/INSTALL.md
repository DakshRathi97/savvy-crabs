# Installing

- [What you need](#what-you-need)
- [Terminal](#terminal)
- [Desktop app](#desktop-app)
- [VS Code](#vs-code)
- [By hand](#by-hand)
- [Check that it works](#check-that-it-works)
- [Update](#update)
- [Remove](#remove)
- [When something does not show up](#when-something-does-not-show-up)

## What you need

| Where | Version |
| --- | --- |
| Terminal | Claude Code 2.1.287 or newer (`claude --version`, then `claude update`) |
| Desktop app | any up-to-date one; it brings its own Claude Code. Use a **Code** session |
| VS Code | extension 2.1.299 or newer. The panel is drawn as text there |

The normal Claude chat, on the web, the desktop or a phone, does not run mods.

This edition has the same plugin name as the original savvy-progress, because savvy-flow looks for that name. If you have the original, remove it first:

```bash
claude plugin uninstall savvy-progress
```

## Terminal

From a shell:

```bash
claude plugin install savvy-progress --marketplace DakshRathi97/savvy-crabs
```

Or inside a Claude Code session:

```
/plugin install savvy-progress --marketplace DakshRathi97/savvy-crabs
```

Claude Code asks whether to add the marketplace (`y`), shows what the plugin is, and asks for a scope: **user** is every project on your computer, **project** shares it with everyone who uses the repository, **local** is you in this project.

To get savvy-flow as well, do the same with `savvy-flow` in place of `savvy-progress`.

## Desktop app

1. Open a **Code** session.
2. Click **+** next to the prompt box, then **Plugins**.
3. **Add marketplace**: `DakshRathi97/savvy-crabs`.
4. Add **savvy-progress** (and **savvy-flow** if you want it).
5. Start a new session.

What you install in a terminal at the user scope is there in the desktop app too, and the other way round.

## VS Code

Type `/plugins` in the Claude Code panel, add the marketplace `DakshRathi97/savvy-crabs` and install **savvy-progress** from the **Plugins** tab.

## By hand

Without a marketplace, from a copy of this repository:

```bash
git clone https://github.com/DakshRathi97/savvy-crabs.git ~/savvy-crabs
```

```bash
claude --plugin-dir ~/savvy-crabs/plugins/savvy-progress
```

That loads it for one session. To keep it, add the copy as a marketplace; Claude Code then reads the mod from that folder, so keep the folder where it is:

```bash
claude plugin marketplace add ~/savvy-crabs
```

```bash
claude plugin install savvy-progress@savvy-crabs
```

## Check that it works

```bash
claude plugin list
```

should show `savvy-progress@savvy-crabs`, enabled. Then start a new session, type `/agents-info`, and ask:

> Use a subagent to list the files here.

The panel gets a row with a crab, and the bar appears above the prompt.

## Update

```bash
claude plugin marketplace update savvy-crabs
```

```bash
claude plugin update savvy-progress@savvy-crabs
```

Then start a new session. [CHANGELOG.md](../CHANGELOG.md) says what changed.

## Remove

```bash
claude plugin uninstall savvy-progress@savvy-crabs
```

```bash
claude plugin marketplace remove savvy-crabs
```

It leaves nothing behind: what it remembers goes with each session.

## When something does not show up

| What you see | What to do |
| --- | --- |
| No `/agents-info` command | Start a new session. If it is still missing, check the version and `claude plugin list` |
| The panel does not open by itself | It only does in a wide window (a terminal of 144 columns, or 110 once you have opened it yourself). Type `/agents-info` |
| No progress bar | It appears with the first task list or subagent of a session. If you pressed `✕`, it is back with the next one |
| An agent shows `Reading · 2 calls` and no steps | It did not report any. Some have no way to, and small tasks are not worth it |
| Two panels, or a tool "already registered" | The original savvy-progress is installed as well. Remove it |
| Nothing after an update of Claude Code | Mods are early-access and can break. [Update](#update) first, then start `claude --debug` and look for `savvy-progress` in its log |
| `/plugin` is not available | That is the desktop app's Code tab: use **+ → Plugins** there |
