# Draw your own crab

A crab is a hat and what the claws hold, drawn as text. You need no drawing program, and the tests tell you when something is off.

## Set up

```bash
git clone https://github.com/DakshRathi97/savvy-crabs.git
```

```bash
cd savvy-crabs
```

Try your copy in a session, and see changes with a new one:

```bash
claude --plugin-dir plugins/savvy-progress
```

Check it:

```bash
claude plugin validate plugins/savvy-progress
```

```bash
claude plugin test plugins/savvy-progress
```

Draw the crab pictures in `assets/` again, the SVGs (Node 22.18 or newer, nothing to install; the PNG screenshots are not made by it):

```bash
node scripts/draw.mjs
```

## The grid

30 units wide and 28 high. The crab itself is always there and always clay (▪ are its eyes):

```
            0    5    10   15   20   25  29
    y  0   ┌──────────────────────────────┐
           │                              │
           │         hats: y 0-9          │  a raised prop: x 22-29, y 0-9
           │                              │
      10   │       ████████████████       │
           │       ██▪▪████████▪▪██▒▒▒▒   │  ▒ a raised claw
      14   │   ████████████████████████   │
           │ left  ████████████████       │
           │ prop  ████████████████       │
      22   │ x 0-8 ██  ██    ██  ██       │  legs
      27   └──────────────────────────────┘
```

A hat ends on row 9, the row above the head. A prop for the left claw goes at x 0-8, y 10-25. A prop for the right claw is either **raised** (above the claw, and swings with it) or **low** (beside the body, like a broom).

## Colours are letters

One letter is one pixel; `.` is nothing. Light falls from the top left, so a material goes from its highlight on that side to its shade on the other.

| Letters | Highlight → shade |
| --- | --- |
| `S s z Z` | steel |
| `j k K` | dark plastic |
| `G g y Y` | gold |
| `O o q` | wood |
| `P p i` | paper |
| `w v Q` | white cloth |
| `R r x` | red |
| `E e f` | green |
| `B b n N` | blue |
| `V u U` | violet |
| `C c m` | teal |
| `A a X` | orange |
| `F M W` | pink |
| `T t d D` | **the agent's own colour** |
| `0 1 2 3` | a ramp you name: `NAVY`, `LEATHER`, `SILVER`, `STRAW`… |
| `I` · `l L H` | ink · clay |

Put the agent's colour on every crab somewhere: it ties the crab to its row.

## Add a prop

In [`hands.ts`](plugins/savvy-progress/hooks/crabs/hands.ts):

```ts
export const pencil = raised(25, 1, [
  '.K.',
  '.p.',
  'Ppi',
  'Ggy',
  'Ggy',
  'Ggy',
  'Ggy',
  'Ssz',
  'FMW',
])
```

`raised(x, y, rows)` for the right claw, `left(x, y, rows)` for the left one, or a function that draws with `c.art` and `c.box` for anything else. A class makes a part move: `it` swings with the claw, and there are `blink`, `glow`, `hop`, `spin`, `wave`, `flick`, `swing`, `radar`, `sweep`, `steam`, `drip`, `flutter`, and `tapa` and `tapb` (the same tap, half a beat apart) (see `MOTION` in [`roles.ts`](plugins/savvy-progress/hooks/crabs/roles.ts)).

## Add a hat

In [`hats.ts`](plugins/savvy-progress/hooks/crabs/hats.ts). `c.mid(y, rows)` centres each row by itself, which is what a hat wants; `shadow(c)` lays its shade on the forehead.

```ts
export const boater: Hat = c => {
  shadow(c)
  c.mid(4, [
    '000111111122',
    '001111111122',
    'TTwwttwwttdd',
    'ttvvttvvdddd',
    '0000111111111111112222',
    '22222222222222222233',
  ], { ramp: STRAW })
}
```

## Dress an agent

In [`crew.ts`](plugins/savvy-progress/hooks/crabs/crew.ts), under the name Claude Code starts it by (`plugin:agent` for one from a plugin):

```ts
member('my-plugin:my-agent', '#866BD8', '§', 'scout', {
  hat: hat.boater,
  right: hand.pencil,
  left: hand.keyRing,
}),
```

Its colour (one of `ACCENTS`, which are all equally bright), its symbol in a terminal (one column wide, no emoji), its terminal hat (a name from [`terminal.ts`](plugins/savvy-progress/hooks/crabs/terminal.ts)) and its outfit. Then add its name to the list at the top of [`crew.test.ts`](plugins/savvy-progress/tests/crew.test.ts).

For a whole role, add to `ROLES` in the same file.

## What the tests will say

| Message | Meaning |
| --- | --- |
| `a and b: 12 pixels apart` | too alike: change what one of them carries |
| `… 3 pixels stand out` | it disappears on a light or a dark background: use the middle tones at its edge |
| `ragged rows` | two rows of one drawing differ in length |
| `odd row` | a hat's row cannot be centred: make its length even |
| `symbol …` | the terminal symbol is wide, or an emoji |

## House rules

- The body stays clay and the eyes stay visible, unless a hat is made to cover them.
- A family shares a hat. What tells its members apart is in their claws.
- Nothing from a game, a film or a brand: draw the job.
- Code as it is here: no semicolons, single quotes, two spaces, one row of art to a line.
